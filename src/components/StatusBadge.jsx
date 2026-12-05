import { STATUS_LABEL, STATUS_STYLE } from "@/lib/format";

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status] || "bg-zinc-100 text-zinc-600"}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status] || status}
    </span>
  );
}