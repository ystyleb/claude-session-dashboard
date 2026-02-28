import fs from "fs/promises";
import type { SessionEntry } from "./types";

/**
 * Parse an entire JSONL file into an array of SessionEntry objects.
 * Malformed lines are silently skipped.
 */
export async function parseJsonlFile(filePath: string): Promise<SessionEntry[]> {
  let raw: string;
  try {
    raw = await fs.readFile(filePath, "utf-8");
  } catch {
    return [];
  }

  const entries: SessionEntry[] = [];
  const lines = raw.split("\n");

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      entries.push(JSON.parse(trimmed) as SessionEntry);
    } catch {
      // skip malformed lines
    }
  }

  return entries;
}

/**
 * Read only the first and last non-empty lines of a JSONL file.
 * This is much cheaper than parsing the whole file and is used
 * for building SessionSummary listings.
 */
export async function getFirstAndLastLine(
  filePath: string
): Promise<{ first: SessionEntry | null; last: SessionEntry | null }> {
  let raw: string;
  try {
    raw = await fs.readFile(filePath, "utf-8");
  } catch {
    return { first: null, last: null };
  }

  const lines = raw.split("\n");

  let first: SessionEntry | null = null;
  let last: SessionEntry | null = null;

  // Find first valid JSON line
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      first = JSON.parse(trimmed) as SessionEntry;
      break;
    } catch {
      // skip
    }
  }

  // Find last valid JSON line (iterate backwards)
  for (let i = lines.length - 1; i >= 0; i--) {
    const trimmed = lines[i].trim();
    if (!trimmed) continue;
    try {
      last = JSON.parse(trimmed) as SessionEntry;
      break;
    } catch {
      // skip
    }
  }

  return { first, last };
}

/**
 * Count user messages, assistant messages, and tool calls in a JSONL file
 * without building the full entry array in memory.
 */
export async function countEntriesInFile(
  filePath: string
): Promise<{ messageCount: number; toolCallCount: number }> {
  let raw: string;
  try {
    raw = await fs.readFile(filePath, "utf-8");
  } catch {
    return { messageCount: 0, toolCallCount: 0 };
  }

  let messageCount = 0;
  let toolCallCount = 0;

  const lines = raw.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const entry = JSON.parse(trimmed) as SessionEntry;
      if (entry.type === "user" || entry.type === "assistant") {
        messageCount++;
      }
      // Count tool_use blocks in assistant messages
      if (entry.type === "assistant" && entry.message) {
        const content = entry.message.content;
        if (Array.isArray(content)) {
          for (const block of content) {
            if (
              typeof block === "object" &&
              block !== null &&
              "type" in block &&
              block.type === "tool_use"
            ) {
              toolCallCount++;
            }
          }
        }
      }
    } catch {
      // skip malformed lines
    }
  }

  return { messageCount, toolCallCount };
}
