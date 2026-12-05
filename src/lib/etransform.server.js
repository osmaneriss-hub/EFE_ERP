const items = (r) => r.items ?? r;
const esc = (v) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const amt = (v) => Number(v || 0).toFixed(2);
const qty = (v) => Number(v || 0).toFixed(3);
const digits = (v) => String(v ?? "").replace(/\D/g, "");
const scheme = (taxNumber) => (digits(taxNumber).length === 11 ? "TCKN" : "VKN");

const NS =
  'xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" ' +
  'xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" ' +
  'xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"';
const NS_DESPATCH = NS.replace("ubl:schema:xsd:Invoice-2", "ubl:schema:xsd:DespatchAdvice-2");

function supplier(settings) {
  const taxNo = digits(settings?.tax_number);
  return `  <cac:AccountingSupplierParty><cac:Party>
    <cac:PartyIdentification><cbc:ID schemeID="${scheme(taxNo)}">${esc(taxNo)}</cbc:ID></cac:PartyIdentification>
    <cac:PartyName><cbc:Name>${esc(settings?.company_name)}</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:CityName>${esc(settings?.city || "İstanbul")}</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>${esc(settings?.tax_office)}</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>
  </cac:Party></cac:AccountingSupplierParty>`;
}

function customer(party, tag = "AccountingCustomerParty") {
  const taxNo = digits(party?.tax_number);
  return `  <cac:${tag}><cac:Party>
    <cac:PartyIdentification><cbc:ID schemeID="${scheme(taxNo)}">${esc(taxNo)}</cbc:ID></cac:PartyIdentification>
    <cac:PartyName><cbc:Name>${esc(party?.legal_name)}</cbc:Name></cac:PartyName>
    <cac:PostalAddress><cbc:StreetName>${esc(party?.billing_address)}</cbc:StreetName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>
    <cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>${esc(party?.tax_office)}</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>
  </cac:Party></cac:${tag}>`;
}

export function buildInvoiceXml({ invoice, party, settings, uuid, scenario }) {
  const lines = (invoice.lines || []).map((l, i) => `  <cac:InvoiceLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:InvoicedQuantity unitCode="C62">${qty(l.qty)}</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="TRY">${amt(l.line_net)}</cbc:LineExtensionAmount>
    <cac:TaxTotal><cbc:TaxAmount currencyID="TRY">${amt(l.line_vat)}</cbc:TaxAmount>
      <cac:TaxSubtotal><cbc:TaxableAmount currencyID="TRY">${amt(l.line_net)}</cbc:TaxableAmount><cbc:TaxAmount currencyID="TRY">${amt(l.line_vat)}</cbc:TaxAmount>
        <cac:TaxCategory><cbc:Percent>${Number(l.vat_rate || 0).toFixed(2)}</cbc:Percent>
          <cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme>
        </cac:TaxCategory>
      </cac:TaxSubtotal>
    </cac:TaxTotal>
    <cac:Item><cbc:Name>${esc(l.product_name)}</cbc:Name></cac:Item>
    <cac:Price><cbc:PriceAmount currencyID="TRY">${amt(l.unit_price)}</cbc:PriceAmount></cac:Price>
  </cac:InvoiceLine>`).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice ${NS}>
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>
  <cbc:ProfileID>${esc(scenario)}</cbc:ProfileID>
  <cbc:ID>${esc(invoice.doc_no)}</cbc:ID>
  <cbc:CopyIndicator>false</cbc:CopyIndicator>
  <cbc:UUID>${esc(uuid)}</cbc:UUID>
  <cbc:IssueDate>${esc(invoice.invoice_date)}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>SATIS</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>TRY</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>${(invoice.lines || []).length}</cbc:LineCountNumeric>
${supplier(settings)}
${customer(party)}
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="TRY">${amt(invoice.total_vat)}</cbc:TaxAmount>
    <cac:TaxSubtotal><cbc:TaxableAmount currencyID="TRY">${amt(invoice.total_net)}</cbc:TaxableAmount><cbc:TaxAmount currencyID="TRY">${amt(invoice.total_vat)}</cbc:TaxAmount>
      <cac:TaxCategory><cbc:Percent>0.00</cbc:Percent><cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="TRY">${amt(invoice.total_net)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="TRY">${amt(invoice.total_net)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="TRY">${amt(invoice.total_gross)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="TRY">${amt(invoice.total_gross)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
${lines}
</Invoice>`;
}

export function buildDespatchXml({ note, party, settings, uuid }) {
  const lines = (note.lines || []).map((l, i) => `  <cac:DespatchLine>
    <cbc:ID>${i + 1}</cbc:ID>
    <cbc:DeliveredQuantity unitCode="C62">${qty(l.qty)}</cbc:DeliveredQuantity>
    <cac:Item><cbc:Name>${esc(l.product_name)}</cbc:Name></cac:Item>
  </cac:DespatchLine>`).join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<DespatchAdvice ${NS_DESPATCH}>
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>TR1.2</cbc:CustomizationID>
  <cbc:ProfileID>TEMELIRSALIYE</cbc:ProfileID>
  <cbc:ID>${esc(note.doc_no)}</cbc:ID>
  <cbc:UUID>${esc(uuid)}</cbc:UUID>
  <cbc:IssueDate>${esc(note.delivery_date)}</cbc:IssueDate>
  <cbc:DespatchAdviceTypeCode>SEVK</cbc:DespatchAdviceTypeCode>
${supplier(settings)}
${customer(party, "DeliveryCustomerParty")}
${lines}
</DespatchAdvice>`;
}

export async function settingsImpl(sr) {
  const r = items(await sr.entities.ETransformSettings.list("-created_date", 1));
  return r[0] ?? null;
}

export async function saveSettingsImpl(sr, data) {
  const existing = await settingsImpl(sr);
  const payload = { ...data, is_active: true };
  if (existing) return sr.entities.ETransformSettings.update(existing.id, payload);
  return sr.entities.ETransformSettings.create(payload);
}

export async function createEDocImpl(sr, input) {
  const settings = await settingsImpl(sr);
  if (!settings?.company_name || !/^\d{10,11}$/.test(settings.tax_number)) throw new Error("Önce yerel şirket e-belge bilgilerini tamamlayın.");
  if (input.delivery_note_id) {
    const note = await sr.entities.DeliveryNote.get(input.delivery_note_id);
    if (note.status === "cancelled") throw new Error("İptal edilmiş irsaliye e-İrsaliye'ye dönüştürülemez.");
    const existing = items(await sr.entities.EDocument.filter({ delivery_note_id: note.id }, { limit: 1 }))[0];
    if (existing) return existing;
    const party = await sr.entities.Party.get(note.party_id).catch(() => null);
    const uuid = crypto.randomUUID();
    return sr.entities.EDocument.create({
      uuid, doc_type: "e_irsaliye", scenario: "TEMELIRSALIYE", delivery_note_id: note.id, delivery_note_no: note.doc_no,
      party_id: note.party_id, party_name: note.party_name, tax_number: party?.tax_number, issue_date: note.delivery_date,
      status: "queued", integrator: settings?.integrator || "manual",
      xml: buildDespatchXml({ note, party, settings, uuid }),
    });
  }

  const invoice = await sr.entities.SalesInvoice.get(input.invoice_id);
  if (invoice.currency) throw new Error("Dövizli e-belge için doğrulanmış UBL şeması gerekiyor.");
  if (invoice.status !== "posted") throw new Error("Yalnızca kesinleşmiş fatura e-belgeye dönüştürülebilir.");
  const existing = items(await sr.entities.EDocument.filter({ invoice_id: invoice.id }, { limit: 1 }))[0];
  if (existing) return existing;
  const party = invoice.billing_party ?? await sr.entities.Party.get(invoice.party_id);
  const doc_type = invoice.invoice_type === "e_invoice" ? "e_fatura" : "e_arsiv";
  const scenario = doc_type === "e_fatura" ? (digits(party?.tax_number) ? "TICARIFATURA" : "TEMELFATURA") : "EARSIVFATURA";
  const uuid = crypto.randomUUID();
  return sr.entities.EDocument.create({
    uuid, doc_type, scenario, invoice_id: invoice.id, invoice_no: invoice.doc_no, party_id: invoice.party_id,
    party_name: invoice.party_name, tax_number: party?.tax_number, issue_date: invoice.invoice_date,
    total_gross: invoice.total_gross, status: "queued", integrator: settings?.integrator || "manual",
    xml: buildInvoiceXml({ invoice, party, settings, uuid, scenario }),
  });
}

export async function createPendingEDocsImpl(sr) {
  const invoices = items(await sr.entities.SalesInvoice.filter({ status: "posted" }));
  const notes = items(await sr.entities.DeliveryNote.filter({ status: "delivered" }));
  const docs = items(await sr.entities.EDocument.list("-created_date"));
  const byInvoice = new Set(docs.map((d) => d.invoice_id).filter(Boolean));
  const byNote = new Set(docs.map((d) => d.delivery_note_id).filter(Boolean));
  let created = 0;
  for (const i of invoices) {
    if (i.currency || byInvoice.has(i.id)) continue;
    await createEDocImpl(sr, { invoice_id: i.id });
    created += 1;
  }
  for (const n of notes) {
    if (byNote.has(n.id)) continue;
    await createEDocImpl(sr, { delivery_note_id: n.id });
    created += 1;
  }
  return { created, skipped: invoices.length + notes.length - created };
}

export async function sendEDocImpl(sr, id) {
  await sr.entities.EDocument.get(id);
  throw new Error("Harici gönderim kapalı. XML dosyasını indirerek ayrı bir işlemde kullanabilirsiniz.");
}

export async function markEDocImpl(sr, { id }) {
  await sr.entities.EDocument.get(id);
  throw new Error("Resmî belge durumu ancak doğrulanmış entegrasyon yanıtıyla kaydedilebilir.");
}

export async function cancelEDocImpl(sr, id, reason) {
  const doc = await sr.entities.EDocument.get(id);
  if (doc.status !== "queued") throw new Error("Yalnızca yerel taslak iptal edilebilir.");
  return sr.entities.EDocument.update(id, { status: "cancelled", gib_message: `İptal: ${reason}` });
}
export function electronicDocumentPage(db,company,{offset,search}) {
  const scope="company_id=? AND entity='EDocument'";
  const number="coalesce(json_extract(data,'$.invoice_no'),json_extract(data,'$.delivery_note_no'))";
  const term=search.trim();
  const params=term?[company,term,company,term]:[company];
  const source=term?`SELECT id,created_date FROM records WHERE ${scope} AND ${number}=? COLLATE NOCASE
    UNION SELECT id,created_date FROM records WHERE ${scope} AND json_extract(data,'$.uuid')=? COLLATE NOCASE`
    :`SELECT id,created_date FROM records WHERE ${scope}`;
  const total=db.prepare(`SELECT count(*) AS count FROM (${source})`).get(...params).count;
  const size=50;
  const start=Math.min(offset,Math.max(0,Math.ceil(total/size)-1)*size);
  const rows=db.prepare(`SELECT page.id,json_remove(record.data,'$.xml') AS summary
    FROM (SELECT * FROM (${source}) ORDER BY created_date DESC,id LIMIT ? OFFSET ?) page
    JOIN records record ON record.company_id=? AND record.entity='EDocument' AND record.id=page.id
    ORDER BY page.created_date DESC,page.id`).all(...params,size,start,company)
    .map(({id,summary})=>({...JSON.parse(summary),id}));
  return {rows,total,offset:start,page_size:size};
}
