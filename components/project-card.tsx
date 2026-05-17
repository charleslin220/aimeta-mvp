import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const reviewTypeLabel: Record<Project["reviewType"], string> = {
  systematic_review: "Systematic Review",
  meta_analysis: "Meta-analysis",
  scoping_review: "Scoping Review",
  other: "Other"
};

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="leading-snug">{project.title}</CardTitle>
            <p className="mt-2 text-sm text-muted-foreground">{reviewTypeLabel[project.reviewType]}</p>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
            {project.documentCount} docs
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="line-clamp-2 text-sm text-muted-foreground">{project.topic}</p>
        <Progress label="Appraisal" value={project.appraisalProgress} />
        <Progress label="Extraction" value={project.extractionProgress} />
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">Updated {project.updatedAt}</span>
          <Link href={`/projects/${project.id}`}>
            <Button variant="outline" size="sm">
              Open project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function Progress({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div className="h-2 rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
