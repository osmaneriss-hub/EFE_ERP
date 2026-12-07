import {z} from "zod";
import {productTypes} from "./product-types.js";

const text=max=>z.string().trim().max(max).optional();
export const productReportFiltersSchema=z.object({
 party_code:text(40),party_type:z.enum(["customer","supplier","both"]).optional(),delivery_city:text(100),delivery_district:text(100),warehouse:text(100),vehicle:text(100),driver:text(100),route:text(100),payment_method:z.enum(["cash","bank_transfer","card","cheque","note"]).optional(),
 party_group:text(100),segment:text(100),chain:text(100),region:text(100),representative:text(100),
 product_code:text(40),product_type:z.enum(productTypes).optional(),
 category:text(100),subcategory:text(100),product_group:text(100),brand:text(100),manufacturer:text(100),distributor:text(100),
 event_type:z.enum(["sale","sales_return","sales_return_reversal","sales_cancel","sales_cancel_date_missing"]).optional(),
 invoice_type:text(40),document_status:z.enum(["posted","cancelled","reversed"]).optional(),
 doc_no:text(60),source_doc_no:text(60),
}).strict();
