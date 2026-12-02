import { getStore } from '@netlify/blobs';
import type { Config } from '@netlify/functions';
export default async (req: Request) => {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^[0-9a-f]{24}$/.test(id)) return Response.json({ error: 'bad id' }, { status: 400 });
  const job = await getStore({ name: 'song-jobs', consistency: 'strong' }).get(id, { type: 'json' });
  return Response.json(job ? { id, ...job } : { id, status: 'missing' });
};
export const config: Config = { path: '/api/song/status' };
