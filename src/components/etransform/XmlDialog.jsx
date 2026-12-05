import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { readEDocXml } from "@/lib/server-fns";
import { EDOC_TYPE_LABEL } from "@/lib/etransform";

export default function XmlDialog({ doc, open, onOpenChange }) {
  const xml=useQuery({queryKey:["edoc-xml",doc.id],queryFn:()=>readEDocXml({data:{id:doc.id}}),enabled:open});
  function download() {
    const blob = new Blob([xml.data], { type: "application/xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.invoice_no || doc.delivery_note_no || doc.uuid}.xml`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>UBL-TR XML · {EDOC_TYPE_LABEL[doc.doc_type]}</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate font-mono text-[11px] text-muted-foreground">ETTN: {doc.uuid}</p>
            <Button size="sm" variant="outline" disabled={!xml.data} onClick={download}>İndir</Button>
          </div>
          <pre className="max-h-[55vh] overflow-auto rounded border border-border bg-secondary/40 p-3 font-mono text-[11px] leading-relaxed">{xml.isPending?"XML yükleniyor…":xml.error?.message||xml.data||"XML oluşturulmamış."}</pre>
        </div>
      </DialogContent>
    </Dialog>
  );
}