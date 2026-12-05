import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import EDocRow from "@/components/etransform/EDocRow";

export default function EDocTable({ docs }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ETTN</TableHead>
          <TableHead>Tür</TableHead>
          <TableHead>Kaynak belge</TableHead>
          <TableHead>Cari</TableHead>
          <TableHead className="text-right">Tutar</TableHead>
          <TableHead>Durum</TableHead>
          <TableHead>Tarih</TableHead>
          <TableHead className="text-right">İşlem</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {docs.length === 0 && (
          <TableRow>
            <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
              e-Belge bulunamadı. Kuyruğa al ile faturalarınızı e-Fatura / e-Arşiv belgesine dönüştürün.
            </TableCell>
          </TableRow>
        )}
        {docs.map((d) => <EDocRow key={d.id} doc={d} />)}
      </TableBody>
    </Table>
  );
}