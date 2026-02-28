import fs from "fs/promises";
import path from "path";
import os from "os";
import type { ProjectSummary } from "./types";
import { countEntriesInFile, getFirstAndLastLine } from "./parser";
import { decodeProjectPath, projectNameFromPath } from "./sessions";

const CLAUDE_DIR = path.join(os.homedir(), ".claude");
const PROJECTS_DIR = path.join(CLAUDE_DIR, "projects");

/**
 * Scan ~/.claude/projects/ and build aggregate statistics for each project.
 */
export async function listProjects(): Promise<ProjectSummary[]> {
  let projectDirs: string[];
  try {
    projectDirs = await fs.readdir(PROJECTS_DIR);
  } catch {
    return [];
  }

  const projects: ProjectSummary[] = [];

  for (const encodedProject of projectDirs) {
    const projectDir = path.join(PROJECTS_DIR, encodedProject);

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
    if (jsonlFiles.length === 0) continue;

    let totalMessages = 0;
    let totalToolCalls = 0;
    let lastActive = "";

    for (const file of jsonlFiles) {
      const filePath = path.join(projectDir, file);
      const { messageCount, toolCallCount } = await countEntriesInFile(filePath);
      totalMessages += messageCount;
      totalToolCalls += toolCallCount;

      const { last } = await getFirstAndLastLine(filePath);
      if (last?.timestamp && last.timestamp > lastActive) {
        lastActive = last.timestamp;
      }
    }

    projects.push({
      path: decodedPath,
      name: projectName,
      encodedName: encodedProject,
      sessionCount: jsonlFiles.length,
      messageCount: totalMessages,
      toolCallCount: totalToolCalls,
      lastActive,
    });
  }

  // Sort by last active descending
  projects.sort((a, b) => (b.lastActive > a.lastActive ? 1 : -1));

  return projects;
}

/**
 * Get detailed stats for a single project, including per-session breakdown.
 */
export async function getProjectDetail(encodedProject: string): Promise<{
  project: ProjectSummary;
  sessions: Array<{
    id: string;
    startTime: string;
    endTime: string;
    messageCount: number;
    toolCallCount: number;
  }>;
}> {
  const projectDir = path.join(PROJECTS_DIR, encodedProject);
  const decodedPath = decodeProjectPath(encodedProject);
  const projectName = projectNameFromPath(decodedPath);

  let files: string[];
  try {
    files = await fs.readdir(projectDir);
  } catch {
    return {
      project: {
        path: decodedPath,
        name: projectName,
        encodedName: encodedProject,
        sessionCount: 0,
        messageCount: 0,
        toolCallCount: 0,
        lastActive: "",
      },
      sessions: [],
    };
  }

  const jsonlFiles = files.filter((f) => f.endsWith(".jsonl"));

  let totalMessages = 0;
  let totalToolCalls = 0;
  let lastActive = "";

  const sessions: Array<{
    id: string;
    startTime: string;
    endTime: string;
    messageCount: number;
    toolCallCount: number;
  }> = [];

  for (const file of jsonlFiles) {
    const filePath = path.join(projectDir, file);
    const sessionId = file.replace(".jsonl", "");

    const { first, last } = await getFirstAndLastLine(filePath);
    const { messageCount, toolCallCount } = await countEntriesInFile(filePath);

    totalMessages += messageCount;
    totalToolCalls += toolCallCount;

    const endTime = last?.timestamp ?? "";
    if (endTime > lastActive) {
      lastActive = endTime;
    }

    sessions.push({
      id: sessionId,
      startTime: first?.timestamp ?? "",
      endTime,
      messageCount,
      toolCallCount,
    });
  }

  // Sort sessions by start time descending
  sessions.sort((a, b) => (b.startTime > a.startTime ? 1 : -1));

  return {
    project: {
      path: decodedPath,
      name: projectName,
      encodedName: encodedProject,
      sessionCount: jsonlFiles.length,
      messageCount: totalMessages,
      toolCallCount: totalToolCalls,
      lastActive,
    },
    sessions,
  };
}
