import { MessageSquare, Zap, Terminal, Activity } from "lucide-react";
import { getStatsSummary, getDailyActivities, listSessions } from "@/lib/data";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/dashboard/stat-card";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { RecentSessions } from "@/components/dashboard/recent-sessions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function OverviewPage() {
  const [stats, activities, sessions] = await Promise.all([
    getStatsSummary(),
    getDailyActivities(),
    listSessions(),
  ]);

  return (
    <div>
      <Header
        title="Overview"
        description="Claude Code usage at a glance"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Today Messages"
          value={stats.today.totalMessages}
          description={`${stats.thisWeek.totalMessages} this week`}
          icon={MessageSquare}
        />
        <StatCard
          title="Today Sessions"
          value={stats.today.totalSessions}
          description={`${stats.thisWeek.totalSessions} this week`}
          icon={Terminal}
        />
        <StatCard
          title="Today Tool Calls"
          value={stats.today.totalToolCalls}
          description={`${stats.thisWeek.totalToolCalls} this week`}
          icon={Zap}
        />
        <StatCard
          title="Total Sessions"
          value={stats.total.totalSessions}
          description={`${stats.total.totalMessages} total messages`}
          icon={Activity}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Daily Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityChart data={activities} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentSessions sessions={sessions} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
