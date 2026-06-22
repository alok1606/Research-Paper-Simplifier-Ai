export function LoadingSpinner({
  label,
  size = "md",
}: {
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dimensions = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" }[size];

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-2 text-muted">
      <div
        className={`${dimensions} animate-spin rounded-full border-2 border-border border-t-highlight`}
        role="status"
        aria-label={label || "Loading"}
      />
      {label && <p className="text-sm font-mono">{label}</p>}
    </div>
  );
}
