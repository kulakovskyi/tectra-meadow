/** The bindings the Worker gets from wrangler.jsonc. */
export interface MeadowEnv {
  ASSETS: Fetcher;
  MEADOW: DurableObjectNamespace;
}

/** A flower someone planted, with the place it was planted from. */
export interface SharedFlower {
  x: number;
  z: number;
  place: string;
  at: number;
}

/** What a browser may send over the live socket. */
export interface ClientMessage {
  type: 'lantern';
  x: number;
  z: number;
}

/** What the live socket tells every visitor. */
export type ServerMessage =
  | { type: 'visitors'; count: number }
  | ({ type: 'flower' } & SharedFlower)
  | { type: 'lantern'; x: number; z: number; place: string }
  | { type: 'limit'; what: DailyKind };

/** What the daily limits count. */
export type DailyKind = 'flowers' | 'lanterns';

/** What each open socket remembers across hibernation. */
export interface SocketState {
  client: string;
  visitor: string;
  place: string;
  lastLantern: number;
}
