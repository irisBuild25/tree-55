import type { Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'flower-stats';
const KEY = 'stats';

interface FlowerEvent {
  name: string;
  country: string;
  timestamp: string;
}

interface FlowerStats {
  total: number;
  todayCount: number;
  todayDate: string;
  byCountry: Record<string, number>;
  recentEvents: FlowerEvent[];
}

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

function defaultStats(): FlowerStats {
  return {
    total: 0,
    todayCount: 0,
    todayDate: todayDateString(),
    byCountry: {},
    recentEvents: [],
  };
}

export default async (_req: Request, context: Context) => {
  const store = getStore(STORE_NAME);
  const stats = (await store.get(KEY, { type: 'json' })) as FlowerStats | null;

  return new Response(JSON.stringify(stats ?? defaultStats()), {
    headers: { 'Content-Type': 'application/json' },
  });
};
