"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { FileText, UploadCloud, X } from "lucide-react";

export function UploadArea({
  onFileSelected,
  disabled,
}: {
  onFileSelected: (file: File | null) => void;
  disabled?: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSet = useCallback((candidate: File | undefined) => {
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      setFile(null);
      onFileSelected(null);
      return;
    }
    if (candidate.size > 20 * 1024 * 1024) {
      setError("File is too large. Maximum size is 20 MB.");
      setFile(null);
      onFileSelected(null);
      return;
    }
    setError(null);
    setFile(candidate);
    onFileSelected(candidate);
  }, [onFileSelected]);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      validateAndSet(e.dataTransfer.files?.[0]);
    },
    [disabled, validateAndSet]
  );

  function clearFile() {
    setFile(null);
    setError(null);
    onFileSelected(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  if (file) {
    return (
      <div className="card flex items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-highlight/12 text-highlight">
            <FileText size={18} strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-paper">{file.name}</p>
            <p className="font-mono text-xs text-muted">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </div>
        {!disabled && (
          <button
            onClick={clearFile}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-hover hover:text-danger"
            aria-label="Remove file"
          >
            <X size={16} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            inputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          isDragging
            ? "border-highlight bg-highlight/5"
            : "border-border hover:border-border-light hover:bg-surface/50"
        } ${disabled ? "pointer-events-none opacity-50" : ""}`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-highlight/12 text-highlight">
          <UploadCloud size={22} strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-sm font-medium text-paper">
            Drop your paper here, or{" "}
            <span className="text-highlight">browse</span>
          </p>
          <p className="mt-1 font-mono text-xs text-muted">PDF only · up to 20 MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          disabled={disabled}
          onChange={(e) => validateAndSet(e.target.files?.[0])}
        />
      </div>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
