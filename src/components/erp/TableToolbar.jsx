import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function TableToolbar({ value, onChange, placeholder = "Ara…", count, children }) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-secondary/60 px-3 py-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-8 w-56 rounded border-input bg-card pl-8 text-[13px] md:w-72"
        />
      </div>
      {children}
      {count != null && (
        <span className="ml-auto font-mono text-[12px] tabular-nums text-muted-foreground">{count} kayıt</span>
      )}
    </div>
  );
}