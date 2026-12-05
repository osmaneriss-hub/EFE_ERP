export default function StatCard({ label, value, hint, tone = "default" }) {
  const accent = tone === "warn" ? "border-t-destructive" : "border-t-primary";
  return (
    <div className={`rounded-md border border-border border-t-2 ${accent} bg-card p-4`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">{label}</p>
      <p className={`mt-1.5 font-mono text-xl font-medium tabular-nums ${tone === "warn" ? "text-destructive" : "text-foreground"}`}>{value}</p>
      {hint && <p className="mt-1 text-[12px] text-muted-foreground">{hint}</p>}
    </div>
  );
}