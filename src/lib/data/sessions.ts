import fs from "fs/promises";
import path from "path";
import os from "os";
import type { SessionEntry, SessionSummary } from "./types";
import { parseJsonlFile, getFirstAndLastLine, countEntriesInFile } from "./parser";

const CLAUDE_DIR = path.join(os.homedir(), ".claude");
const PROJECTS_DIR = path.join(CLAUDE_DIR, "projects");

/**
 * Decode an encoded project directory name back to the original path.
 * Encoding rule: `/` is replaced with `-`, so `-Users-foo-bar` → `/Users/foo/bar`.
 *
 * The leading `-` maps to the leading `/`.
 */
export function decodeProjectPath(encoded: string): string {
  // The encoded form replaces every `/` with `-`.
  // e.g. "-Users-winson-Project" => "/Users/winson/Project"
  if (encoded.startsWith("-")) {
    return encoded.replace(/-/g, "/");
  }
  return encoded;
}

/**
 * Derive a human-readable project name from the decoded path.
 * Uses the last segment of the path.
 */
export function projectNameFromPath(decodedPath: string): string {
  const segments = decodedPath.split("/").filter(Boolean);
  return segments[segments.length - 1] ?? decodedPath;
}

/**
 * List all sessions across all projects.
 *
 * Scans ~/.claude/projects/\*\/\*.jsonl and builds lightweight
 * SessionSummary objects using only the first/last lines of each file.
 */
export async function listSessions(): Promise<SessionSummary[]> {
  let projectDirs: string[];
  try {
    projectDirs = await fs.readdir(PROJECTS_DIR);
  } catch {
    return [];
  }

  const summaries: SessionSummary[] = [];

  for (const encodedProject of projectDirs) {
    const projectDir = path.join(PROJECTS_DIR, encodedProject);

    // Skip non-directories
    let stat;
    try {
      stat = await fs.stat(projectDir);
    } catch {
      continue;
    }
    if (!stat.isDirectory()) continue;

    const decodedPath = decodeProjectPath(encodedProject);
    const projectName = projectNameFromPath(decodedPath);

    let files: string[];
    try {
      files = await fs.readdir(projectDir);
    } catch {
      continue;
    }

    const jsonlFiles = files.filter((f) => f.endsWith(".jsonl"));

    for (const file of jsonlFiles) {
      const filePath = path.join(projectDir, file);
      const sessionId = file.replace(".jsonl", "");

      const { first, last } = await getFirstAndLastLine(filePath);
      const { messageCount, toolCallCount } = await countEntriesInFile(filePath);

      summaries.push({
        id: sessionId,
        projectPath: decodedPath,
        projectName,
        startTime: first?.timestamp ?? "",
        endTime: last?.timestamp ?? "",
        messageCount,
        toolCallCount,
      });
    }
  }

  // Sort by start time descending (newest first)
  summaries.sort((a, b) => (b.startTime > a.startTime ? 1 : -1));

  return summaries;
}

/**
 * Get the full parsed entries for a single session.
 *
 * @param encodedProject - The encoded project directory name (e.g. `-Users-winson-Project`)
 * @param sessionId - The session UUID (without .jsonl extension)
 */
export async function getSessionDetail(
  encodedProject: string,
  sessionId: string
): Promise<{
  entries: SessionEntry[];
  summary: SessionSummary;
}> {
  const filePath = path.join(PROJECTS_DIR, encodedProject, `${sessionId}.jsonl`);
  const entries = await parseJsonlFile(filePath);

  const decodedPath = decodeProjectPath(encodedProject);
  const projectName = projectNameFromPath(decodedPath);

  let messageCount = 0;
  let toolCallCount = 0;

  for (const entry of entries) {
    if (entry.type === "user" || entry.type === "assistant") {
      messageCount++;
    }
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
  }

  const startTime = entries[0]?.timestamp ?? "";
  const endTime = entries[entries.length - 1]?.timestamp ?? "";

  return {
    entries,
    summary: {
      id: sessionId,
      projectPath: decodedPath,
      projectName,
      startTime,
      endTime,
      messageCount,
      toolCallCount,
    },
  };
}
