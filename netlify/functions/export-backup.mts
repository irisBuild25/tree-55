import type { Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'flower-stats';
const BACKUP_STORE_NAME = 'flower-stats-backups';
const KEY = 'stats';

export default async (req: Request, _context: Context) => {
  const url = new URL(req.url);
  const date = url.searchParams.get('date');

  const store = getStore(date ? BACKUP_STORE_NAME : STORE_NAME);
  const data = await store.get(date ?? KEY, { type: 'json' });

  if (!data) {
    return new Response(JSON.stringify({ error: 'No data found for the given date.' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="tree-55-backup-${date ?? 'current'}.json"`,
    },
  });
};
