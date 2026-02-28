import { MessageSquare, Terminal, Zap, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ProjectSummary } from "@/lib/data";
import { formatRelativeTime } from "@/lib/format";

interface ProjectCardProps {
  project: ProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card className="transition-colors hover:bg-muted/30">
      <CardHeader>
        <CardTitle className="truncate text-base" title={project.path}>
          {project.name}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{project.sessionCount}</p>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{project.messageCount}</p>
              <p className="text-xs text-muted-foreground">Messages</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">{project.toolCallCount}</p>
              <p className="text-xs text-muted-foreground">Tool Calls</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-sm font-medium">
                {formatRelativeTime(project.lastActive)}
              </p>
              <p className="text-xs text-muted-foreground">Last Active</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
