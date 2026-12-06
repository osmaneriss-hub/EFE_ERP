import {orgGridFields} from "./organization-model.js";
// Shared server list profiles. Every field is an explicit, screen-reviewed allowlist.
const text=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"text"]));
const number=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"number"]));
const docs={...text("doc_no party_name status currency"),...number("total_gross foreign_gross")};
export const sharedRecordGridFields={
 OrganizationUnit:orgGridFields,
 Warehouse:{...text("code name kind"),is_active:"boolean"},
 Quote:{...docs},
 SalesReturn:{...docs,invoice_no:"text"},
 ForeignMovement:{...text("doc_no account_name movement_date currency direction reference"),...number("foreign_amount exchange_rate amount")},
 Expense:{...text("doc_no expense_date description project_name center_code counter_code request_no status"),...number("amount posted_amount")},
 Cheque:{...text("doc_no party_name direction due_date status"),amount:"number"},
 FixedAsset:{...text("code name depreciation_method status"),...number("acquisition_cost accumulated_depreciation")},
 JournalEntry:{...text("doc_no entry_date description"),...number("total_debit total_credit")},
 Account:{...text("code name type"),is_active:"boolean"},
};
export function booleanGridText(value){
 return value===1?"evet":value===0?"hayır":"";
}
