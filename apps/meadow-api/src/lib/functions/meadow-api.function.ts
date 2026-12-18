import { ADDRESS_HEADER, ALLOWED_ORIGINS, LOCAL_ORIGIN, LOOPBACK, WORLD_LIMIT } from '../data/meadow-api.data';

/** A point on the meadow, or null when the values are not finite numbers inside the world. */
export function worldPoint(x: unknown, z: unknown): { x: number; z: number } | null {
  if (typeof x !== 'number' || typeof z !== 'number' || !Number.isFinite(x) || !Number.isFinite(z)) return null;
  if (Math.abs(x) > WORLD_LIMIT || Math.abs(z) > WORLD_LIMIT) return null;
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}

/** "City, CC" from Cloudflare's request data, or a vague fallback. Only the place is kept, never the address. */
export function placeOf(cf: IncomingRequestCfProperties | undefined): string {
  const city = typeof cf?.city === 'string' ? cf.city : '';
  const country = typeof cf?.country === 'string' ? cf.country : '';
  if (city && country) return `${city}, ${country}`;
  return city || country || 'somewhere';
}

/** A short client id: letters and digits only. */
export function clientId(value: string | null): string {
  return (value ?? '').replace(/[^a-z0-9]/gi, '').slice(0, 24);
}

/** A JSON response that is never cached. */
export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

/** True when a request comes from the meadow itself, or anything from this machine when the Worker runs locally under wrangler dev (a real visitor never has a loopback address), so other sites cannot use the live API. */
export function fromMeadow(request: Request): boolean {
  if (LOOPBACK.includes(request.headers.get(ADDRESS_HEADER) ?? '')) return true;
  const origin = request.headers.get('origin');
  if (!origin) return request.method === 'GET' && request.headers.get('upgrade') !== 'websocket';
  return ALLOWED_ORIGINS.includes(origin) || LOCAL_ORIGIN.test(origin);
}

/** A short one-way fingerprint of an address: enough to count sockets per visitor, never the address itself. */
export async function fingerprint(address: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`meadow:${address}`));
  return [...new Uint8Array(digest).slice(0, 8)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
