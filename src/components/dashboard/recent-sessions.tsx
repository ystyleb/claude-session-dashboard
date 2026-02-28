import Link from "next/link";
import type { SessionSummary } from "@/lib/data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface RecentSessionsProps {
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

export function RecentSessions({ sessions }: RecentSessionsProps) {
  const recent = sessions.slice(0, 10);

  if (recent.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No sessions found.</p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Project</TableHead>
          <TableHead>Started</TableHead>
          <TableHead className="text-right">Messages</TableHead>
          <TableHead className="text-right">Tools</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {recent.map((s) => (
          <TableRow key={s.id} className="cursor-pointer">
            <TableCell>
              <Link
                href={`/sessions/${encodeURIComponent(s.projectPath.replace(/\//g, "-"))}/${s.id}`}
                className="hover:underline"
              >
                <Badge variant="secondary" className="font-mono text-xs">
                  {s.projectName}
                </Badge>
              </Link>
            </TableCell>
            <TableCell className="text-muted-foreground">
              {timeAgo(s.startTime)}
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
  );
}
