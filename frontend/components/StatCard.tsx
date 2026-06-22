import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "highlight",
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: "highlight" | "teal";
}) {
  const accentClasses =
    accent === "teal"
      ? "bg-teal/12 text-teal"
      : "bg-highlight/12 text-highlight";

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="label-eyebrow">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
            {value}
          </p>
        </div>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentClasses}`}
        >
          <Icon size={18} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
