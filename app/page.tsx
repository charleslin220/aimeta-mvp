import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
  Table2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ResearchIntegrityBanner } from "@/components/research-integrity-banner";
import { TopNav } from "@/components/top-nav";

const features = [
  {
    title: "Study Type Detection",
    description: "Identify likely research design and recommended appraisal checklist before quality assessment.",
    icon: FileSearch
  },
  {
    title: "Critical Appraisal",
    description: "AI-assisted critical appraisal with structured decisions, reasoning, and linked evidence.",
    icon: ShieldCheck
  },
  {
    title: "Data Extraction",
    description: "Evidence-based extraction assistant for study characteristics, outcomes, and limitations.",
    icon: Table2
  },
  {
    title: "Human Verification",
    description: "Accept, edit, or reject AI-generated suggestions before final use.",
    icon: CheckCircle2
  },
  {
    title: "Excel Export",
    description: "Export appraisal, extraction, and audit trail outputs into spreadsheet-ready formats.",
    icon: FileSpreadsheet
  }
];

const workflow = [
  "Upload PDF",
  "Detect study type",
  "Confirm appraisal tool",
  "Add decision rules",
  "Run AI appraisal",
  "Verify results",
  "Export spreadsheet"
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <main>
        <section className="border-b border-border bg-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-20">
            <div className="flex flex-col justify-center">
              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-sm font-medium text-primary">
                AI-assisted reviewer workflow system
              </div>
              <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                AI-assisted appraisal and extraction for evidence synthesis
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
                Use AI as a structured assistant reviewer while keeping every decision human-verifiable and
                evidence-traceable.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/auth/signup">
                  <Button size="lg">
                    Start demo
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <a href="#workflow">
                  <Button size="lg" variant="outline">
                    View workflow
                  </Button>
                </a>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-slate-50 p-4 shadow-soft">
              <div className="rounded-md border border-border bg-white p-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Appraisal preview</p>
                    <p className="text-xs text-muted-foreground">JBI Critical Appraisal Checklist</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                    Human review needed
                  </span>
                </div>
                <div className="mt-4 space-y-3">
                  {[
                    ["Q1", "Criteria clearly defined", "Yes"],
                    ["Q5", "Confounders identified", "No"],
                    ["Q8", "Statistical analysis appropriate", "Can't tell"]
                  ].map(([id, question, decision]) => (
                    <div key={id} className="grid grid-cols-[44px_1fr_auto] gap-3 rounded-md border border-border p-3 text-sm">
                      <span className="font-semibold text-slate-950">{id}</span>
                      <span className="text-slate-700">{question}</span>
                      <span className="font-medium text-primary">{decision}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-md bg-secondary p-3 text-sm text-primary">
                  Supporting evidence and reviewer edits stay attached to each decision.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title}>
                  <CardHeader>
                    <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    <CardTitle className="pt-2 text-base">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-6 text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="workflow" className="border-y border-border bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-end justify-between gap-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Workflow</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  A structured path from paper upload to spreadsheet-ready reviewer outputs.
                </p>
              </div>
              <FileText className="hidden h-8 w-8 text-primary sm:block" aria-hidden="true" />
            </div>
            <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-7">
              {workflow.map((step, index) => (
                <div key={step} className="rounded-lg border border-border bg-background p-4">
                  <span className="text-xs font-semibold text-primary">Step {index + 1}</span>
                  <p className="mt-2 text-sm font-medium text-slate-900">{step}</p>
                </div>
              ))}
            </div>
            <ResearchIntegrityBanner className="mt-8" />
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-border bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-950">Pricing placeholder</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The MVP starts with a free demo workspace. Billing and usage controls are placeholders for a later phase.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
