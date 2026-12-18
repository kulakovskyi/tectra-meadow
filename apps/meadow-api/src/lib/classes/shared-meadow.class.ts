import { DurableObject } from 'cloudflare:workers';
import {
  ADDRESS_HEADER,
  BODY_MAX_BYTES,
  CLIENT_HEADER,
  DAILY_FLOWERS,
  DAILY_LANTERNS,
  FLOWER_KEEP,
  TEST_FLOWERS_BEFORE,
  TEST_PLACE,
  LANTERN_GAP_MS,
  PLACE_HEADER,
  PLANT_PER_MINUTE,
  PLANTING_TRACKED,
  SOCKETS_MAX,
  SOCKETS_PER_VISITOR,
} from '../data/meadow-api.data';
import { clientId, fingerprint, fromMeadow, json, worldPoint } from '../functions/meadow-api.function';
import { ClientMessage, DailyKind, MeadowEnv, ServerMessage, SharedFlower, SocketState } from '../types/meadow-api.interface';

/** The one shared meadow: flowers everyone planted (kept in SQLite) and a live socket for lanterns and the visitor count. */
export class SharedMeadow extends DurableObject<MeadowEnv> {
  private readonly planting = new Map<string, number[]>();

  constructor(state: DurableObjectState, env: MeadowEnv) {
    super(state, env);
    this.ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS flowers (id INTEGER PRIMARY KEY AUTOINCREMENT, x REAL NOT NULL, z REAL NOT NULL, place TEXT NOT NULL, at INTEGER NOT NULL)',
    );
    this.ctx.storage.sql.exec(
      'CREATE TABLE IF NOT EXISTS daily (day TEXT NOT NULL, kind TEXT NOT NULL, used INTEGER NOT NULL, PRIMARY KEY (day, kind))',
    );
    this.ctx.storage.sql.exec('DELETE FROM flowers WHERE place = ? AND at < ?', TEST_PLACE, TEST_FLOWERS_BEFORE);
  }

  override async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (!fromMeadow(request)) return json({ error: 'forbidden' }, 403);
    if (url.pathname === '/api/live') return await this.live(request, url);
    if (url.pathname === '/api/flowers' && request.method === 'GET') return this.flowers();
    if (url.pathname === '/api/flowers' && request.method === 'POST') return this.plant(request);
    return json({ error: 'not found' }, 404);
  }

  override webSocketMessage(socket: WebSocket, data: string | ArrayBuffer): void {
    if (typeof data !== 'string' || data.length > 200) return;
    let message: ClientMessage;
    try {
      message = JSON.parse(data) as ClientMessage;
    } catch {
      return;
    }
    const state = socket.deserializeAttachment() as SocketState;
    const point = worldPoint(message.x, message.z);
    if (message.type !== 'lantern' || !point || Date.now() - state.lastLantern < LANTERN_GAP_MS) return;
    socket.serializeAttachment({ ...state, lastLantern: Date.now() });
    if (!this.spend('lanterns')) {
      socket.send(JSON.stringify({ type: 'limit', what: 'lanterns' } satisfies ServerMessage));
      return;
    }
    this.broadcast({ type: 'lantern', ...point, place: state.place }, state.client);
  }

  override webSocketClose(socket: WebSocket): void {
    socket.close();
    this.broadcast({ type: 'visitors', count: this.ctx.getWebSockets().length - 1 });
  }

  override webSocketError(socket: WebSocket): void {
    this.webSocketClose(socket);
  }

  private async live(request: Request, url: URL): Promise<Response> {
    if (request.headers.get('upgrade') !== 'websocket') return json({ error: 'expected a websocket' }, 426);
    const sockets = this.ctx.getWebSockets();
    const visitor = await fingerprint(request.headers.get(ADDRESS_HEADER) ?? '');
    const own = sockets.filter((socket) => (socket.deserializeAttachment() as SocketState | null)?.visitor === visitor).length;
    if (sockets.length >= SOCKETS_MAX || own >= SOCKETS_PER_VISITOR) return json({ error: 'the meadow is full' }, 429);
    const pair = new WebSocketPair();
    const state: SocketState = {
      client: clientId(url.searchParams.get('client')),
      visitor,
      place: request.headers.get(PLACE_HEADER) ?? 'somewhere',
      lastLantern: 0,
    };
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment(state);
    this.broadcast({ type: 'visitors', count: this.ctx.getWebSockets().length });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }

  private flowers(): Response {
    const rows = this.ctx.storage.sql
      .exec<Record<string, SqlStorageValue>>('SELECT x, z, place, at FROM flowers ORDER BY id DESC LIMIT ?', FLOWER_KEEP)
      .toArray();
    const flowers: SharedFlower[] = rows
      .map((row) => ({ x: Number(row['x']), z: Number(row['z']), place: String(row['place']), at: Number(row['at']) }))
      .reverse();
    return json({ flowers, visitors: this.ctx.getWebSockets().length });
  }

  private async plant(request: Request): Promise<Response> {
    const address = await fingerprint(request.headers.get(ADDRESS_HEADER) ?? '');
    const now = Date.now();
    const recent = (this.planting.get(address) ?? []).filter((at) => now - at < 60_000);
    if (recent.length >= PLANT_PER_MINUTE) return json({ error: 'slow down' }, 429);
    if (Number(request.headers.get('content-length') ?? BODY_MAX_BYTES + 1) > BODY_MAX_BYTES) return json({ error: 'too large' }, 413);
    let body: { x?: unknown; z?: unknown };
    try {
      body = JSON.parse(await request.text()) as { x?: unknown; z?: unknown };
    } catch {
      return json({ error: 'bad body' }, 400);
    }
    const point = worldPoint(body.x, body.z);
    if (!point) return json({ error: 'bad point' }, 400);
    if (!this.spend('flowers')) return json({ error: 'daily limit', what: 'flowers' }, 429);
    this.planting.set(address, [...recent, now]);
    if (this.planting.size > PLANTING_TRACKED) {
      for (const [key, times] of this.planting) if (times.every((at) => now - at > 60_000)) this.planting.delete(key);
    }
    const flower: SharedFlower = { ...point, place: request.headers.get(PLACE_HEADER) ?? 'somewhere', at: now };
    this.ctx.storage.sql.exec('INSERT INTO flowers (x, z, place, at) VALUES (?, ?, ?, ?)', flower.x, flower.z, flower.place, flower.at);
    this.ctx.storage.sql.exec('DELETE FROM flowers WHERE id <= (SELECT MAX(id) FROM flowers) - ?', FLOWER_KEEP);
    this.broadcast({ type: 'flower', ...flower }, clientId(request.headers.get(CLIENT_HEADER)));
    return json(flower, 201);
  }

  private spend(kind: DailyKind): boolean {
    const day = new Date().toISOString().slice(0, 10);
    const limit = kind === 'flowers' ? DAILY_FLOWERS : DAILY_LANTERNS;
    const used = Number(
      this.ctx.storage.sql.exec<{ used: number }>('SELECT used FROM daily WHERE day = ? AND kind = ?', day, kind).toArray()[0]?.used ?? 0,
    );
    if (used >= limit) return false;
    this.ctx.storage.sql.exec(
      'INSERT INTO daily (day, kind, used) VALUES (?, ?, 1) ON CONFLICT (day, kind) DO UPDATE SET used = used + 1',
      day,
      kind,
    );
    this.ctx.storage.sql.exec('DELETE FROM daily WHERE day < ?', day);
    return true;
  }

  private broadcast(message: ServerMessage, except = ''): void {
    const text = JSON.stringify(message);
    for (const socket of this.ctx.getWebSockets()) {
      const state = socket.deserializeAttachment() as SocketState | null;
      if (except && state?.client === except) continue;
      try {
        socket.send(text);
      } catch {
        socket.close();
      }
    }
  }
}
