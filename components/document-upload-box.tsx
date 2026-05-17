"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const PDF_STORAGE_BUCKET = "project-pdfs";

function getFriendlyUploadError(message: string) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("bucket not found")) {
    return `Supabase Storage bucket "${PDF_STORAGE_BUCKET}" was not found. Create this private bucket in Supabase Storage or run supabase/storage_setup.sql in the Supabase SQL Editor, then try again.`;
  }

  if (lowerMessage.includes("row-level security") || lowerMessage.includes("policy")) {
    return `Supabase Storage blocked this upload. Re-run supabase/storage_setup.sql to create the "${PDF_STORAGE_BUCKET}" bucket policies, then try again.`;
  }

  return message;
}

function getFriendlyDocumentInsertError(message: string) {
  const lowerMessage = message.toLowerCase();

  if (lowerMessage.includes("row-level security")) {
    return "Supabase blocked the document record insert because the review_documents RLS policy is missing or the current project is not owned by this logged-in user. Run supabase/rls_fix_documents.sql in the Supabase SQL Editor, then try again.";
  }

  return message;
}

export function DocumentUploadBox({
  projectId,
  userId
}: {
  projectId: string;
  userId: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function uploadFile(file: File) {
    setMessage("");
    setError("");

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file.");
      return;
    }

    setUploading(true);
    const supabase = createClient();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const storagePath = `${userId}/${projectId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage.from(PDF_STORAGE_BUCKET).upload(storagePath, file, {
      contentType: "application/pdf",
      upsert: false
    });

    if (uploadError) {
      setUploading(false);
      setError(getFriendlyUploadError(uploadError.message));
      return;
    }

    const { error: insertError } = await supabase.from("review_documents").insert({
      user_id: userId,
      project_id: projectId,
      file_name: file.name,
      storage_path: storagePath,
      document_type: "pdf",
      status: "uploaded",
      parsed_text_status: "not_started"
    });

    setUploading(false);

    if (insertError) {
      await supabase.storage.from(PDF_STORAGE_BUCKET).remove([storagePath]);
      setError(getFriendlyDocumentInsertError(insertError.message));
      return;
    }

    setMessage("PDF uploaded to Supabase Storage.");
    router.refresh();
  }

  return (
    <div
      className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files[0];
        if (file) {
          void uploadFile(file);
        }
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void uploadFile(file);
          }
          event.currentTarget.value = "";
        }}
      />
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
        <FileUp className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-950">Upload research PDFs</h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
        Drag and drop a PDF here, or use the upload button. Files are stored in a private Supabase Storage bucket.
      </p>
      <Button className="mt-5" type="button" disabled={uploading} onClick={() => inputRef.current?.click()}>
        {uploading ? "Uploading..." : "Upload PDF"}
      </Button>
      {message ? <p className="mt-4 text-sm text-emerald-700">{message}</p> : null}
      {error ? <p className="mt-4 text-sm text-rose-700">{error}</p> : null}
    </div>
  );
}
