import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { SHARED_API, SHARED_CLIENT_HEADER, SHARED_RETRY_MAX_MS } from '../data/experience.data';
import { SharedFlower, SharedMeadowHandlers, SharedMeadowMessage } from '../types/experience.interface';

/** The meadow every visitor shares: flowers planted by others and sky lanterns released right now. Works offline when there is no server. */
@Injectable()
export class SharedMeadowService {
  private document = inject(DOCUMENT);
  private socket: WebSocket | null = null;
  private handlers: SharedMeadowHandlers | null = null;
  private retries = 0;
  private retryTimer = 0;
  private closed = false;
  private readonly client = Math.random().toString(36).slice(2, 12);

  readonly visitors = signal<number | null>(null);
  readonly online = signal(false);

  async connect(handlers: SharedMeadowHandlers): Promise<SharedFlower[]> {
    const view = this.document.defaultView;
    if (!view) return [];
    this.handlers = handlers;
    this.closed = false;
    try {
      const response = await view.fetch(`${SHARED_API}/flowers`, { cache: 'no-store' });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return [];
      const data = (await response.json()) as { flowers: SharedFlower[]; visitors: number };
      this.online.set(true);
      this.visitors.set(data.visitors + 1);
      this.open();
      return data.flowers;
    } catch {
      return [];
    }
  }

  plant(x: number, z: number): void {
    const view = this.document.defaultView;
    if (!view || !this.online()) return;
    view
      .fetch(`${SHARED_API}/flowers`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', [SHARED_CLIENT_HEADER]: this.client },
        body: JSON.stringify({ x, z }),
      })
      .then(async (response) => {
        if (response.status !== 429) return;
        const reason = (await response.json().catch(() => null)) as { what?: string } | null;
        if (reason?.what === 'flowers') this.handlers?.limit('flowers');
      })
      .catch(() => undefined);
  }

  lantern(x: number, z: number): void {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify({ type: 'lantern', x, z }));
  }

  disconnect(): void {
    this.closed = true;
    this.document.defaultView?.clearTimeout(this.retryTimer);
    this.socket?.close();
    this.socket = null;
  }

  private open(): void {
    const view = this.document.defaultView;
    if (!view || this.closed) return;
    const scheme = view.location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new view.WebSocket(`${scheme}://${view.location.host}${SHARED_API}/live?client=${this.client}`);
    this.socket = socket;
    socket.addEventListener('open', () => (this.retries = 0));
    socket.addEventListener('message', (event) => this.receive(event.data));
    socket.addEventListener('close', () => {
      if (this.closed) return;
      this.retries++;
      this.retryTimer = view.setTimeout(() => this.open(), Math.min(SHARED_RETRY_MAX_MS, 1000 * 2 ** this.retries));
    });
  }

  private receive(data: unknown): void {
    if (typeof data !== 'string') return;
    let message: SharedMeadowMessage;
    try {
      message = JSON.parse(data) as SharedMeadowMessage;
    } catch {
      return;
    }
    if (message.type === 'visitors') this.visitors.set(message.count);
    else if (message.type === 'flower') this.handlers?.flower(message);
    else if (message.type === 'lantern') this.handlers?.lantern(message.x, message.z, message.place);
    else if (message.type === 'limit') this.handlers?.limit(message.what);
  }
}
