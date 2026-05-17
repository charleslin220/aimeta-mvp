"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";

const projectSchema = z.object({
  title: z.string().min(3, "Enter a project title."),
  reviewType: z.enum(["systematic_review", "meta_analysis", "scoping_review", "other"]),
  topic: z.string().min(3, "Enter the research topic."),
  primaryAppraisalTool: z.enum(["JBI", "CASP", "CUSTOM"]),
  description: z.string().optional()
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export function ProjectEditForm({ project }: { project: Project }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: project.title,
      reviewType: project.reviewType,
      topic: project.topic,
      primaryAppraisalTool: project.primaryAppraisalTool,
      description: project.description ?? ""
    }
  });

  async function onSubmit(values: ProjectFormValues) {
    setMessage("");
    setSubmitError("");
    const supabase = createClient();
    const { error } = await supabase
      .from("projects")
      .update({
        title: values.title,
        review_type: values.reviewType,
        topic: values.topic,
        description: values.description || null,
        primary_appraisal_tool: values.primaryAppraisalTool
      })
      .eq("id", project.id);

    if (error) {
      setSubmitError(error.message);
      return;
    }

    setMessage("Project updated.");
    router.refresh();
  }

  async function deleteProject() {
    const confirmed = window.confirm("Delete this project and its document records?");
    if (!confirmed) {
      return;
    }

    const supabase = createClient();
    const { data: documents, error: documentError } = await supabase
      .from("review_documents")
      .select("storage_path")
      .eq("project_id", project.id);

    if (documentError) {
      setSubmitError(documentError.message);
      return;
    }

    const paths = (documents ?? []).map((document) => document.storage_path);
    if (paths.length) {
      const { error: storageError } = await supabase.storage.from("project-pdfs").remove(paths);
      if (storageError) {
        setSubmitError(storageError.message);
        return;
      }
    }

    const { error } = await supabase.from("projects").delete().eq("id", project.id);

    if (error) {
      setSubmitError(error.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Edit project</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="Project title" error={errors.title?.message}>
            <Input {...register("title")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Review type" error={errors.reviewType?.message}>
              <Select {...register("reviewType")}>
                <option value="systematic_review">Systematic Review</option>
                <option value="meta_analysis">Meta-analysis</option>
                <option value="scoping_review">Scoping Review</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Primary appraisal tool" error={errors.primaryAppraisalTool?.message}>
              <Select {...register("primaryAppraisalTool")}>
                <option value="JBI">JBI</option>
                <option value="CASP">CASP</option>
                <option value="CUSTOM">Custom</option>
              </Select>
            </Field>
          </div>
          <Field label="Research topic" error={errors.topic?.message}>
            <Input {...register("topic")} />
          </Field>
          <Field label="Short description" error={errors.description?.message}>
            <Textarea {...register("description")} />
          </Field>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save changes"}
            </Button>
            <Button type="button" variant="destructive" onClick={deleteProject}>
              Delete project
            </Button>
          </div>
          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          {submitError ? <p className="text-sm text-rose-700">{submitError}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  error,
  children
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
      {error ? <span className="text-xs text-rose-700">{error}</span> : null}
    </label>
  );
}
