import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Ban, FileCode2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import StatusBadge from "@/components/StatusBadge";
import XmlDialog from "@/components/etransform/XmlDialog";
import { cancelEDoc } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";
import { permits } from "@/lib/permissions";
import { formatDate, formatTRY } from "@/lib/format";

export default function EDocRow({ doc }) {
  const qc = useQueryClient();
  const [xmlOpen, setXmlOpen] = useState(false);
  const cancel = useServerFn(cancelEDoc);
  const { user } = useAuth();
  const locked = doc.status !== "queued" || !permits(user,"edoc:write");

  async function run(fn, payload, ok) {
    try {
      await fn({ data: payload });
      toast.success(ok);
      qc.invalidateQueries({ queryKey: ["record-list","EDocument"] });
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <TableRow>
      <TableCell className="font-mono text-[11px] text-muted-foreground">{doc.uuid?.slice(0, 8)}…</TableCell>
      <TableCell><StatusBadge status={doc.doc_type} /></TableCell>
      <TableCell className="font-mono text-[12px] font-medium text-primary">{doc.invoice_no || doc.delivery_note_no || "-"}</TableCell>
      <TableCell className="font-medium">
        {doc.party_name}
        {doc.tax_number && <p className="font-mono text-[11px] text-muted-foreground">{doc.tax_number}</p>}
      </TableCell>
      <TableCell className="text-right">{doc.total_gross != null ? formatTRY(doc.total_gross) : "-"}</TableCell>
      <TableCell>
        {doc.status === "queued" ? "XML taslağı" : <StatusBadge status={doc.status} />}
        {doc.gib_message && (
          <p className="mt-1 max-w-[200px] truncate text-[11px] text-muted-foreground" title={doc.gib_message}>{doc.gib_message}</p>
        )}
      </TableCell>
      <TableCell className="font-mono text-[12px] text-muted-foreground">{formatDate(doc.issue_date)}</TableCell>
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-0.5">
          <Button size="icon" variant="ghost" className="h-7 w-7" title="XML görüntüle" onClick={() => setXmlOpen(true)}><FileCode2 /></Button>
          {!locked && (
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              title="İptal"
              onClick={() => {
                const reason = window.prompt(`${doc.invoice_no || doc.delivery_note_no} iptal nedeni:`);
                if (reason) run(cancel, { id: doc.id, reason }, "Belge iptal edildi");
              }}
            >
              <Ban />
            </Button>
          )}
        </div>
        {xmlOpen&&<XmlDialog doc={doc} open={xmlOpen} onOpenChange={setXmlOpen} />}
      </TableCell>
    </TableRow>
  );
}
