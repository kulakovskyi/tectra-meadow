import { ADDRESS_HEADER, MEADOW_NAME, PLACE_HEADER } from './lib/data/meadow-api.data';
import { placeOf } from './lib/functions/meadow-api.function';
import { MeadowEnv } from './lib/types/meadow-api.interface';

export { SharedMeadow } from './lib/classes/shared-meadow.class';

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    const headers = new Headers(request.headers);
    headers.set(PLACE_HEADER, placeOf(request.cf));
    headers.set(ADDRESS_HEADER, request.headers.get('cf-connecting-ip') ?? '');
    const meadow = env.MEADOW.get(env.MEADOW.idFromName(MEADOW_NAME));
    return meadow.fetch(new Request(request, { headers }));
  },
} satisfies ExportedHandler<MeadowEnv>;
