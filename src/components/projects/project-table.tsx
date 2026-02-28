"use client";

import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ProjectSummary } from "@/lib/data";
import { formatRelativeTime } from "@/lib/format";

type SortKey = "name" | "sessionCount" | "messageCount" | "toolCallCount" | "lastActive";
type SortDir = "asc" | "desc";

interface ProjectTableProps {
  projects: ProjectSummary[];
}

export function ProjectTable({ projects }: ProjectTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("sessionCount");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...projects].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "name") {
      cmp = a.name.localeCompare(b.name);
    } else if (sortKey === "lastActive") {
      cmp = a.lastActive > b.lastActive ? 1 : a.lastActive < b.lastActive ? -1 : 0;
    } else {
      cmp = a[sortKey] - b[sortKey];
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  const columns: { key: SortKey; label: string; align?: "right" }[] = [
    { key: "name", label: "Project Name" },
    { key: "sessionCount", label: "Sessions", align: "right" },
    { key: "messageCount", label: "Messages", align: "right" },
    { key: "toolCallCount", label: "Tool Calls", align: "right" },
    { key: "lastActive", label: "Last Active", align: "right" },
  ];

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((col) => (
            <TableHead
              key={col.key}
              className={`cursor-pointer select-none ${col.align === "right" ? "text-right" : ""}`}
              onClick={() => handleSort(col.key)}
            >
              <span className="inline-flex items-center gap-1">
                {col.label}
                <ArrowUpDown
                  className={`h-3 w-3 ${
                    sortKey === col.key
                      ? "text-foreground"
                      : "text-muted-foreground/40"
                  }`}
                />
              </span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((project) => (
          <TableRow key={project.encodedName}>
            <TableCell className="font-medium" title={project.path}>
              {project.name}
            </TableCell>
            <TableCell className="text-right">{project.sessionCount}</TableCell>
            <TableCell className="text-right">{project.messageCount}</TableCell>
            <TableCell className="text-right">{project.toolCallCount}</TableCell>
            <TableCell className="text-right text-muted-foreground">
              {formatRelativeTime(project.lastActive)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
