"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";
import { UploadArea } from "@/components/UploadArea";
import { uploadPaper } from "@/lib/api";
import { ApiError } from "@/lib/auth-context";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleUpload() {
    if (!file) return;
    setError(null);
    setIsUploading(true);
    try {
      const paper = await uploadPaper(file);
      router.push(`/papers/${paper.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed. Try again.");
      setIsUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="label-eyebrow">Upload</p>
      <h1 className="mt-1 font-display text-2xl font-semibold">Add a research paper</h1>
      <p className="mt-2 text-sm text-muted">
        We&apos;ll extract the text from your PDF. Once it&apos;s uploaded, you can run the
        AI analysis to generate a summary, flashcards, and a quiz.
      </p>

      <div className="card mt-7 p-6">
        <UploadArea onFileSelected={setFile} disabled={isUploading} />

        {error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm text-danger">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="btn-primary mt-5 w-full"
        >
          {isUploading ? "Uploading..." : "Upload paper"}
          {!isUploading && <ArrowRight size={16} />}
        </button>
      </div>
    </div>
  );
}
