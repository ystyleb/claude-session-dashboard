"use client";

import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import type { ContentBlock } from "@/lib/data";

const TOOL_COLORS: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
  Read: "secondary",
  Write: "default",
  Edit: "default",
  Bash: "destructive",
  Glob: "outline",
  Grep: "outline",
  WebFetch: "secondary",
};

interface ToolCallBlockProps {
  block: ContentBlock;
}

function truncate(val: unknown, maxLen = 120): string {
  const s = typeof val === "string" ? val : JSON.stringify(val, null, 2);
  if (!s) return "-";
  return s.length > maxLen ? s.slice(0, maxLen) + "..." : s;
}

export function ToolCallBlock({ block }: ToolCallBlockProps) {
  const toolName = block.name ?? "unknown";
  const variant = TOOL_COLORS[toolName] ?? "outline";

  return (
    <Collapsible className="rounded-lg border bg-muted/30">
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-muted/50 [&[data-state=open]>svg]:rotate-90">
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform" />
        <Badge variant={variant} className="text-[10px]">
          {toolName}
        </Badge>
        <span className="truncate text-xs text-muted-foreground">
          {truncate(block.input, 80)}
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="space-y-2 border-t px-3 py-2">
          <div>
            <p className="mb-1 text-[10px] font-medium uppercase text-muted-foreground">
              Input
            </p>
            <pre className="max-h-60 overflow-auto rounded bg-muted p-2 font-mono text-xs">
              {typeof block.input === "string"
                ? block.input
                : JSON.stringify(block.input, null, 2)}
            </pre>
          </div>
          {block.content != null && (
            <div>
              <p className="mb-1 text-[10px] font-medium uppercase text-muted-foreground">
                Output
              </p>
              <pre className="max-h-60 overflow-auto rounded bg-muted p-2 font-mono text-xs">
                {typeof block.content === "string"
                  ? block.content
                  : JSON.stringify(block.content, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
