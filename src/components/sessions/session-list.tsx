"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SessionSummary } from "@/lib/data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface SessionListProps {
  sessions: SessionSummary[];
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "-";
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function formatDuration(start: string, end: string): string {
  if (!start || !end) return "-";
  const ms = new Date(end).getTime() - new Date(start).getTime();
  if (ms < 0) return "-";
  const totalMin = Math.floor(ms / 60000);
  if (totalMin < 1) return "<1m";
  if (totalMin < 60) return `${totalMin}m`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

/**
 * Encode a decoded project path back to the directory name format.
 * /Users/winson/Project -> -Users-winson-Project
 */
function encodeProjectPath(decodedPath: string): string {
  return decodedPath.replace(/\//g, "-");
}

export function SessionList({ sessions }: SessionListProps) {
  const [filter, setFilter] = useState("");
  const router = useRouter();

  const filtered = filter
    ? sessions.filter((s) =>
        s.projectName.toLowerCase().includes(filter.toLowerCase())
      )
    : sessions;

  return (
    <div className="space-y-4">
      <Input
        placeholder="Filter by project name..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="max-w-sm"
      />

      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No sessions found.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Project</TableHead>
              <TableHead>Started</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead className="text-right">Messages</TableHead>
              <TableHead className="text-right">Tool Calls</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow
                key={s.id}
                className="cursor-pointer"
                onClick={() =>
                  router.push(
                    `/sessions/${encodeURIComponent(encodeProjectPath(s.projectPath))}/${s.id}`
                  )
                }
              >
                <TableCell>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {s.projectName}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {timeAgo(s.startTime)}
                </TableCell>
                <TableCell className="font-mono text-muted-foreground">
                  {formatDuration(s.startTime, s.endTime)}
                </TableCell>
                <TableCell className="text-right font-mono">
                  {s.messageCount}
                </TableCell>
                <TableCell className="text-right font-mono">
                  {s.toolCallCount}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
