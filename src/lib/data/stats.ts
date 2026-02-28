import fs from "fs/promises";
import path from "path";
import os from "os";
import type { DailyActivity, StatsCache, StatsSummary } from "./types";

const CLAUDE_DIR = path.join(os.homedir(), ".claude");
const STATS_CACHE_PATH = path.join(CLAUDE_DIR, "stats-cache.json");

/**
 * Read and parse ~/.claude/stats-cache.json.
 * Returns the daily activity array, or an empty array if the file
 * is missing or malformed.
 */
export async function getStatsCache(): Promise<DailyActivity[]> {
  try {
    const raw = await fs.readFile(STATS_CACHE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StatsCache;
    return parsed.dailyActivity ?? [];
  } catch {
    return [];
  }
}

/**
 * Compute aggregated stats for today, this week (Mon-Sun), and this month.
 */
export async function getStatsSummary(): Promise<{
  today: StatsSummary;
  thisWeek: StatsSummary;
  thisMonth: StatsSummary;
  total: StatsSummary;
}> {
  const activities = await getStatsCache();
  const now = new Date();

  const todayStr = formatDate(now);

  // Monday of this week (ISO week starts on Monday)
  const weekStart = getMonday(now);
  const weekStartStr = formatDate(weekStart);

  // First day of this month
  const monthStartStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;

  const today = sumActivities(activities, (a) => a.date === todayStr);
  const thisWeek = sumActivities(activities, (a) => a.date >= weekStartStr && a.date <= todayStr);
  const thisMonth = sumActivities(activities, (a) => a.date >= monthStartStr && a.date <= todayStr);
  const total = sumActivities(activities, () => true);

  return { today, thisWeek, thisMonth, total };
}

/** Get the full daily activity array (for charts) */
export async function getDailyActivities(): Promise<DailyActivity[]> {
  return getStatsCache();
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sumActivities(
  activities: DailyActivity[],
  predicate: (a: DailyActivity) => boolean
): StatsSummary {
  let totalMessages = 0;
  let totalSessions = 0;
  let totalToolCalls = 0;

  for (const a of activities) {
    if (predicate(a)) {
      totalMessages += a.messageCount;
      totalSessions += a.sessionCount;
      totalToolCalls += a.toolCallCount;
    }
  }

  return { totalMessages, totalSessions, totalToolCalls };
}

function formatDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diff = day === 0 ? 6 : day - 1; // days since Monday
  date.setDate(date.getDate() - diff);
  return date;
}
