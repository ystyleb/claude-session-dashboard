import { listSessions } from "@/lib/data";
import { Header } from "@/components/layout/header";
import { SessionList } from "@/components/sessions/session-list";

export default async function SessionsPage() {
  const sessions = await listSessions();

  return (
    <div>
      <Header
        title="Sessions"
        description={`${sessions.length} sessions across all projects`}
      />
      <SessionList sessions={sessions} />
    </div>
  );
}
