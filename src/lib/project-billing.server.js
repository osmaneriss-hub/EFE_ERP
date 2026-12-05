import { representativeSnapshot } from "./representatives.server.js";
import {postSalesInvoice} from "./accounting.server.js";
import {fmt,lineAmounts,lineToRecord,scaled} from "./money.server.js";
import {addDays,istanbulToday,nextNo} from "./stock.server.js";

export async function invoiceProjectProgress(sr,{id,acceptance_date,acceptance_reference,vat_rate,ordinary_vat}) {
  const progress=await sr.entities.ProjectProgress.get(id);
  if (progress.status!=="certified" || progress.invoice_id) throw new Error("Faturalanmamış, onaylı hakediş seçin.");
  if (!ordinary_vat || scaled(vat_rate,4)<=0n) throw new Error("Genel KDV usulüne tabi hizmet teyidi gerekli.");
  const today=istanbulToday();
  if (acceptance_date<progress.date || acceptance_date>today || today>addDays(acceptance_date,7)) {
    throw new Error("Kabul tarihi geçersiz veya fatura düzenleme süresi aşıldı.");
  }
  if (acceptance_date.slice(0,7)!==today.slice(0,7)) throw new Error("Farklı KDV dönemine geçen kayıt için muhasebe incelemesi gerekli.");
  const project=await sr.entities.Project.get(progress.project_id);
  const party=await sr.entities.Party.get(project.party_id);
  if (!party.is_active || !["customer","both"].includes(party.party_type)) throw new Error("Etkin proje müşterisi gerekli.");
  const price=fmt(scaled(progress.amount,2));
  const amounts=lineAmounts({qty:1,unit_price:price,discount_rate:0,vat_rate});
  if (amounts.net<=0n) throw new Error("Hakediş tutarı pozitif olmalıdır.");
  const line=lineToRecord({line_type:"service",product_name:progress.description,qty:1,unit_price:price,vat_rate,line_cost_total:0},amounts);
  const doc_no=await nextNo(sr,"SalesInvoice","BYA"+today.slice(0,4),9);
  const invoice=await sr.entities.SalesInvoice.create({
    doc_no,invoice_type:"e_archive",invoice_date:today,due_date:addDays(today,party.payment_term_days??30),
    invoice_mode:"project_service",project_id:project.id,project_name:project.name,project_progress_id:progress.id,
    acceptance_date,acceptance_reference,party_id:party.id,party_name:party.legal_name,representative_snapshot:await representativeSnapshot(sr,party,today),
    billing_party:{legal_name:party.legal_name,tax_number:party.tax_number,tax_office:party.tax_office,billing_address:party.billing_address},
    status:"posted",lines:[line],total_net:fmt(amounts.net),total_vat:fmt(amounts.vat),total_gross:fmt(amounts.gross),paid_amount:0,
  });
  const journal=await postSalesInvoice(sr,invoice);
  if (!journal) throw new Error("Hakediş faturasının yevmiye kaydı oluşmadı.");
  await sr.entities.ProjectProgress.update(progress.id,{status:"invoiced",invoice_id:invoice.id,invoice_no:doc_no});
  return {id:invoice.id,doc_no};
}
