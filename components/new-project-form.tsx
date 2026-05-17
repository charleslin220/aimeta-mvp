"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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

export function NewProjectForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      reviewType: "systematic_review",
      primaryAppraisalTool: "JBI"
    }
  });

  const [submitError, setSubmitError] = useState("");

  async function onSubmit(values: ProjectFormValues) {
    setSubmitError("");
    const supabase = createClient();
    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setSubmitError("Please log in before creating a project.");
      router.push("/auth/login");
      return;
    }

    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        title: values.title,
        review_type: values.reviewType,
        topic: values.topic,
        description: values.description || null,
        primary_appraisal_tool: values.primaryAppraisalTool
      })
      .select("id")
      .single();

    if (error) {
      setSubmitError(error.message);
      return;
    }

    router.push(`/projects/${data.id}`);
    router.refresh();
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Project details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="Project title" error={errors.title?.message}>
            <Input {...register("title")} placeholder="Mindfulness interventions and student wellbeing" />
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
            <Input {...register("topic")} placeholder="Population, intervention, comparator, and outcomes" />
          </Field>
          <Field label="Short description" error={errors.description?.message}>
            <Textarea
              {...register("description")}
              placeholder="Describe the evidence synthesis question and scope."
            />
          </Field>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create project"}
          </Button>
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
