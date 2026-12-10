import { createHash } from 'node:crypto';

const memoryHits = new Map();
const memoryCache = new Map();

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function hashInput(taskId, input) {
  return createHash('sha256').update(`${taskId}:${input}`).digest('hex').slice(0, 24);
}

async function upstashCommand(cmdArgs) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(cmdArgs),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.result;
}

/**
 * Check per-visitor & global daily caps (Upstash REST if configured, else per-instance fallback).
 * @param {string} visitorKey
 */
export async function checkRateLimit(visitorKey) {
  const day = todayKey();
  const userCap = Number(process.env.AI_DAILY_USER_CAP) || 20;
  const globalCap = Number(process.env.AI_DAILY_GLOBAL_CAP) || 500;
  const userKey = `rl:${day}:u:${visitorKey}`;
  const globalKey = `rl:${day}:global`;

  const useUpstash = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );

  if (useUpstash) {
    try {
      const [uCount, gCount] = await Promise.all([
        upstashCommand(['INCR', userKey]),
        upstashCommand(['INCR', globalKey]),
      ]);
      if (uCount === 1) await upstashCommand(['EXPIRE', userKey, 90000]);
      if (gCount === 1) await upstashCommand(['EXPIRE', globalKey, 90000]);
      if (Number(uCount) > userCap || Number(gCount) > globalCap) {
        return { allowed: false, reason: 'Daily AI rate limit reached' };
      }
      return { allowed: true };
    } catch {
      // Fall through to in-memory fallback
    }
  }

  const uCount = (memoryHits.get(userKey) || 0) + 1;
  const gCount = (memoryHits.get(globalKey) || 0) + 1;
  memoryHits.set(userKey, uCount);
  memoryHits.set(globalKey, gCount);
  if (uCount > userCap || gCount > globalCap) {
    return { allowed: false, reason: 'Daily AI rate limit reached' };
  }
  return { allowed: true };
}

export async function getCachedResponse(cacheKey) {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const raw = await upstashCommand(['GET', `aicache:${cacheKey}`]);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
  return memoryCache.get(cacheKey) || null;
}

export async function setCachedResponse(cacheKey, value) {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      await upstashCommand(['SET', `aicache:${cacheKey}`, JSON.stringify(value), 'EX', 86400]);
      return;
    } catch {
      // Ignore cache write errors
    }
  }
  if (memoryCache.size > 200) memoryCache.clear();
  memoryCache.set(cacheKey, value);
}
