/**
 * Format an ISO timestamp as a human-readable relative time string.
 *
 * - < 1 min:   "just now"
 * - < 60 min:  "Xm ago"
 * - < 24 hours: "Xh ago"
 * - < 30 days:  "Xd ago"
 * - else:       "YYYY-MM-DD"
 */
export function formatRelativeTime(timestamp: string): string {
  if (!timestamp) return "N/A";

  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;

  if (diffMs < 0) return "just now";

  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(diffMs / 86_400_000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;

  return timestamp.slice(0, 10);
}
