import Link from "next/link";
import { ArrowLeft, Clock, MessageSquare, Zap } from "lucide-react";
import { getSessionDetail } from "@/lib/data";
import { Header } from "@/components/layout/header";
import { SessionDetail } from "@/components/sessions/session-detail";
import { Badge } from "@/components/ui/badge";

interface PageProps {
  params: Promise<{ project: string; id: string }>;
}

function formatDuration(startTime: string, endTime: string): string {
  if (!startTime || !endTime) return "";
  const diffMs = new Date(endTime).getTime() - new Date(startTime).getTime();
  if (diffMs < 0) return "";
  const totalMin = Math.floor(diffMs / 60000);
  if (totalMin < 1) return "<1m";
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default async function SessionDetailPage({ params }: PageProps) {
  const { project, id } = await params;
  const encodedProject = decodeURIComponent(project);
  const { entries, summary } = await getSessionDetail(encodedProject, id);

  const duration = formatDuration(summary.startTime, summary.endTime);

  return (
    <div>
      <Link
        href="/sessions"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to sessions
      </Link>

      <Header
        title={summary.projectName}
        description={`Session ${id.slice(0, 8)}...`}
      />

      <div className="mb-6 flex flex-wrap gap-3">
        {duration && (
          <Badge variant="outline" className="gap-1.5">
            <Clock className="h-3 w-3" />
            {duration}
          </Badge>
        )}
        <Badge variant="outline" className="gap-1.5">
          <MessageSquare className="h-3 w-3" />
          {summary.messageCount} messages
        </Badge>
        <Badge variant="outline" className="gap-1.5">
          <Zap className="h-3 w-3" />
          {summary.toolCallCount} tool calls
        </Badge>
        {summary.startTime && (
          <Badge variant="secondary" className="font-mono text-xs">
            {new Date(summary.startTime).toLocaleString()}
          </Badge>
        )}
      </div>

      <SessionDetail entries={entries} />
    </div>
  );
}
