import type { Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';

const STORE_NAME = 'flower-stats';
const BACKUP_STORE_NAME = 'flower-stats-backups';
const KEY = 'stats';
const MAX_RECENT_EVENTS = 20;

interface FlowerEvent {
  anonymousId: number;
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

function randomAnonymousId(): number {
  return Math.floor(1000 + Math.random() * 9000);
}

export default async (_req: Request, context: Context) => {
  const store = getStore(STORE_NAME);
  const existing = (await store.get(KEY, { type: 'json' })) as FlowerStats | null;
  const stats = existing ?? defaultStats();

  const today = todayDateString();
  if (stats.todayDate !== today) {
    stats.todayDate = today;
    stats.todayCount = 0;
  }

  const country = context.geo?.country?.name ?? 'Unknown';

  stats.total += 1;
  stats.todayCount += 1;
  stats.byCountry[country] = (stats.byCountry[country] ?? 0) + 1;

  const event: FlowerEvent = {
    anonymousId: randomAnonymousId(),
    country,
    timestamp: new Date().toISOString(),
  };

  stats.recentEvents = [event, ...stats.recentEvents].slice(0, MAX_RECENT_EVENTS);

  await store.setJSON(KEY, stats);

  // Best-effort daily backup snapshot — one write per calendar day is enough
  // to recover from an accidental deletion or corruption of the live key.
  // Failure here must never block the actual flower-send response.
  try {
    const backupStore = getStore(BACKUP_STORE_NAME);
    await backupStore.setJSON(today, stats);
  } catch {
    // Backup is a safeguard, not the primary path — swallow errors.
  }

  return new Response(JSON.stringify(stats), {
    headers: { 'Content-Type': 'application/json' },
  });
};
