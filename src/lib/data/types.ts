/** Daily activity record from stats-cache.json */
export interface DailyActivity {
  date: string;
  messageCount: number;
  sessionCount: number;
  toolCallCount: number;
}

/** Top-level structure of ~/.claude/stats-cache.json */
export interface StatsCache {
  version: number;
  lastComputedDate: string;
  dailyActivity: DailyActivity[];
}

/** Aggregated stats for a time period */
export interface StatsSummary {
  totalMessages: number;
  totalSessions: number;
  totalToolCalls: number;
}

/** A content block inside an assistant message */
export interface ContentBlock {
  type: "text" | "tool_use" | "tool_result";
  text?: string;
  id?: string;
  name?: string;
  input?: unknown;
  content?: unknown;
}

/**
 * A single entry (line) in a session JSONL file.
 *
 * The actual JSONL has many entry types (queue-operation, progress, system,
 * file-history-snapshot, user, assistant). We focus on user/assistant for
 * the dashboard, but preserve the raw type for filtering.
 */
export interface SessionEntry {
  type: string;
  timestamp: string;
  sessionId?: string;
  uuid?: string;
  parentUuid?: string | null;
  cwd?: string;
  message?: {
    role: "user" | "assistant";
    content: string | ContentBlock[];
  };
  /** Raw parsed JSON — available when the caller needs extra fields */
  [key: string]: unknown;
}

/** Lightweight session info derived from scanning first/last lines */
export interface SessionSummary {
  id: string;
  projectPath: string;
  projectName: string;
  startTime: string;
  endTime: string;
  messageCount: number;
  toolCallCount: number;
}

/** Per-project aggregate statistics */
export interface ProjectSummary {
  path: string;
  name: string;
  encodedName: string;
  sessionCount: number;
  messageCount: number;
  toolCallCount: number;
  lastActive: string;
}
