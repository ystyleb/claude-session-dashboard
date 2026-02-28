import type { SessionEntry, ContentBlock } from "@/lib/data";
import { MessageBubble } from "./message-bubble";
import { ToolCallBlock } from "./tool-call-block";

interface SessionDetailProps {
  entries: SessionEntry[];
}

export function SessionDetail({ entries }: SessionDetailProps) {
  // Filter to user/assistant messages only
  const messages = entries.filter(
    (e) => e.type === "user" || e.type === "assistant"
  );

  if (messages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No messages in this session.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((entry, idx) => {
        const role = entry.message?.role ?? (entry.type as "user" | "assistant");
        const content = entry.message?.content;

        if (typeof content === "string") {
          return (
            <MessageBubble
              key={idx}
              role={role}
              content={content}
              timestamp={entry.timestamp}
            />
          );
        }

        if (Array.isArray(content)) {
          return (
            <div key={idx} className="space-y-2">
              {content.map((block, bIdx) => {
                if (typeof block === "string") {
                  return (
                    <MessageBubble
                      key={bIdx}
                      role={role}
                      content={block}
                      timestamp={idx === 0 ? entry.timestamp : undefined}
                    />
                  );
                }
                const b = block as ContentBlock;
                if (b.type === "text" && b.text) {
                  return (
                    <MessageBubble
                      key={bIdx}
                      role={role}
                      content={b.text}
                      timestamp={bIdx === 0 ? entry.timestamp : undefined}
                    />
                  );
                }
                if (b.type === "tool_use") {
                  return <ToolCallBlock key={bIdx} block={b} />;
                }
                if (b.type === "tool_result" && b.content) {
                  return (
                    <div
                      key={bIdx}
                      className="ml-4 rounded border-l-2 border-muted-foreground/20 pl-3"
                    >
                      <pre className="max-h-40 overflow-auto font-mono text-xs text-muted-foreground">
                        {typeof b.content === "string"
                          ? b.content
                          : JSON.stringify(b.content, null, 2)}
                      </pre>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          );
        }

        // Fallback for entries with no parseable content
        return null;
      })}
    </div>
  );
}
