import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

function formatTime(ts?: string): string {
  if (!ts) return "";
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[80%] rounded-lg px-4 py-2.5",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-card border border-border"
        )}
      >
        <p className="whitespace-pre-wrap break-words text-sm">{content}</p>
        {timestamp && (
          <p
            className={cn(
              "mt-1 text-[10px]",
              isUser ? "text-primary-foreground/60" : "text-muted-foreground"
            )}
          >
            {formatTime(timestamp)}
          </p>
        )}
      </div>
    </div>
  );
}
