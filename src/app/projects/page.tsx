import { listProjects } from "@/lib/data";
import { Header } from "@/components/layout/header";
import { ProjectCard } from "@/components/projects/project-card";
import { ProjectTable } from "@/components/projects/project-table";
import { Separator } from "@/components/ui/separator";

export default async function ProjectsPage() {
  const projects = await listProjects();

  // Top projects sorted by session count descending
  const topProjects = [...projects]
    .sort((a, b) => b.sessionCount - a.sessionCount)
    .slice(0, 6);

  return (
    <div>
      <Header title="Projects" description="Usage statistics by project" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topProjects.map((project) => (
          <ProjectCard key={project.encodedName} project={project} />
        ))}
      </div>

      <Separator className="my-8" />

      <h2 className="mb-4 text-lg font-semibold">All Projects</h2>
      <ProjectTable projects={projects} />
    </div>
  );
}
