import {permits,recordPermissions} from "./permissions.js";
const text=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"text"]));
const number=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"number"]));
const flag=keys=>Object.fromEntries(keys.split(" ").map(key=>[key,"boolean"]));
export const masterGridFields={
 Product:{...text("code name short_name category_name subcategory_name product_group_name brand_name manufacturer_name extra_product_group_name product_level1_name product_level2_name responsible_name representative_name barcode unit product_type distributor_name oem_code external_code center_code special_code application_area gtip"),...number("tracking_no purchase_price selling_price vat_rate min_stock safety_stock max_stock shelf_life_days"),...flag("serial_required is_active")},
 Party:{...text("code legal_name short_name party_type party_group_name segment_name chain_name representative_name region_name"),...number("payment_term_days credit_limit"),...flag("is_active")},
 CatalogDefinition:{...text("kind code name parent_name"),...flag("is_active")},
 Vehicle:{...text("code plate vehicle_type brand model status distributor_name default_driver_name warehouse_name"),...number("model_year capacity_kg capacity_m3 odometer_km"),...flag("is_active")},
 Driver:{...text("code full_name phone license_class license_expiry distributor_name"),...flag("is_active")},
 DistributionRoute:{...text("code name distributor_name region_name default_vehicle_plate default_driver_name weekdays_text valid_from valid_to"),...number("planned_distance_km planned_duration_minutes stop_count"),...flag("is_active")},
 DistributionRouteStop:{...text("route_code route_name party_code party_name address_label address_city address_district planned_arrival visit_anchor_date last_visit_date last_visit_result note"),...number("sequence service_minutes visit_frequency_days"),...flag("is_active")},
 ProductBarcode:{...text("product_code product_name barcode unit_name"),...flag("is_active")},
 ProductUnit:{...text("product_code product_name unit contained_name packaging_type"),...number("factor contained_count width_mm length_mm height_mm gross_weight_g net_weight_g content_ml"),...flag("is_active")},
 ProductPrice:{...text("product_code product_name name party_name unit_name currency valid_from valid_to"),...number("min_qty unit_price discount_rate"),...flag("is_active")},
 ProductAlternative:{...text("product_code product_name alternative_code alternative_name alternative_unit note"),...flag("is_active")},
 ProductInvoiceSummaryReport:{...text("period_from period_to code name unit category_name brand_name data_status"),...number("sales_qty sales_return_qty sales_return_reversal_qty sales_cancel_qty net_sales_qty sales_net sales_return_net sales_return_reversal_net sales_cancel_net net_sales_net sales_cost sales_return_cost sales_return_reversal_cost sales_cancel_cost net_sales_cost gross_profit margin_pct purchase_qty purchase_return_qty net_purchase_qty purchase_net purchase_return_net net_purchase_net sales_invoice_lines sales_return_lines sales_return_reversal_lines sales_cancel_lines purchase_invoice_lines purchase_return_lines missing_cost_count missing_amount_count missing_qty_count missing_event_date_count missing_source_count"),...flag("is_active")},
 ProductInvoiceLineReport:{...text("period_from period_to event_date event_kind event_type doc_no source_doc_no party_code party_name representative_id representative_name representative_code representative_status currency product_code product_name current_unit data_status"),...number("qty line_net line_vat line_gross sales_cost gross_profit margin_pct missing_event_date missing_source")},
 ProductPartyPerformanceReport:{...text("period_from period_to party_code party_name product_code product_name unit data_status"),...number("representative_history_count sales_qty sales_return_qty sales_return_reversal_qty sales_cancel_qty net_sales_qty sales_net sales_return_net sales_return_reversal_net sales_cancel_net net_sales_net sales_cost sales_return_cost sales_return_reversal_cost sales_cancel_cost net_sales_cost gross_profit margin_pct sales_invoice_lines sales_return_lines sales_return_reversal_lines sales_cancel_lines missing_cost_count missing_amount_count missing_qty_count missing_event_date_count missing_source_count")},
 ProductRepresentativePerformanceReport:{...text("period_from period_to representative_id representative_name representative_code representative_status product_code product_name unit data_status"),...number("customer_count sales_qty sales_return_qty sales_return_reversal_qty sales_cancel_qty net_sales_qty sales_net sales_return_net sales_return_reversal_net sales_cancel_net net_sales_net sales_cost sales_return_cost sales_return_reversal_cost sales_cancel_cost net_sales_cost gross_profit margin_pct sales_invoice_lines sales_return_lines sales_return_reversal_lines sales_cancel_lines missing_cost_count missing_amount_count missing_qty_count missing_event_date_count missing_source_count")},
 ProductSalesPeriodReport:{...text("period_from period_to period_key party_code party_name representative_id representative_name representative_code representative_status product_code product_name unit data_status"),...number("sales_qty sales_return_qty sales_return_reversal_qty sales_cancel_qty net_sales_qty sales_net sales_return_net sales_return_reversal_net sales_cancel_net net_sales_net sales_cost sales_return_cost sales_return_reversal_cost sales_cancel_cost net_sales_cost gross_profit margin_pct sales_invoice_lines sales_return_lines sales_return_reversal_lines sales_cancel_lines missing_cost_count missing_amount_count missing_qty_count missing_event_date_count missing_source_count")},
 ProductPeriodReport:{...text("period_from period_to code name unit product_type category_name brand_name data_status"),...number("opening_qty incoming_qty outgoing_qty closing_qty opening_cost period_cost_delta closing_cost missing_cost_count undated_count period_movement_count"),...flag("is_active")},
 ProductStockReport:{...text("code name unit product_type category_name brand_name last_movement_date stock_status"),...number("physical_qty min_stock max_stock safety_stock movement_count"),...flag("is_active")},
 ProductMovementReport:{...text("product_code product_name current_product_name current_unit movement_date movement_type warehouse_name location_code doc_type doc_no lot_no serial_no expiry_date"),...number("qty unit_cost total_cost")},
 ProductAttributeDefinition:{...text("code name value_type options_text"),...flag("is_active")},
 ProductAttributeValue:{...text("product_code product_name attribute_code attribute_name value_type value_text reference_name reason"),...number("value_number"),...flag("value_boolean is_active")},
 ProductComposition:{...text("product_code product_name kind component_code component_name component_unit reason"),...number("qty"),...flag("is_active")},
};
const publicKeys={
 Product:["code","name","short_name","unit","product_type","selling_price","vat_rate","serial_required","is_active"],
 Party:["code","legal_name","short_name","party_type","payment_term_days","is_active"],
};
export const definitionNames={
 Product:{category_name:"category_id",subcategory_name:"subcategory_id",product_group_name:"product_group_id",brand_name:"brand_id",manufacturer_name:"manufacturer_id",extra_product_group_name:"extra_product_group_id",product_level1_name:"product_level1_id",product_level2_name:"product_level2_id",responsible_name:"responsible_id",representative_name:"representative_id"},
 Party:{party_group_name:"party_group_id",segment_name:"segment_id",chain_name:"chain_id",representative_name:"representative_id",region_name:"region_id"},
 CatalogDefinition:{parent_name:"parent_id"},
};
export function masterGridScope(user,entity){
 if(!Object.hasOwn(masterGridFields,entity)||!permits(user,...[recordPermissions[entity]].flat()))throw new Error("Ana veri erişim yetkisi gerekli.");
 const admin=permits(user,"system:admin"),financial=permits(user,"ledger:read","cash:read","purchase:read");
 const fields=masterGridFields[entity];
 if(["ProductBarcode","ProductUnit","ProductPrice","ProductAlternative","ProductComposition","ProductAttributeDefinition","ProductAttributeValue","ProductStockReport","ProductMovementReport","ProductPeriodReport","ProductInvoiceSummaryReport","ProductInvoiceLineReport","ProductPartyPerformanceReport","ProductRepresentativePerformanceReport","ProductSalesPeriodReport"].includes(entity)&&!admin)throw Error("Ana veri erişim yetkisi gerekli.");
 if(["Vehicle","Driver","DistributionRoute","DistributionRouteStop"].includes(entity)&&!admin)throw new Error("Lojistik ana veri yönetimi için yönetici yetkisi gerekli.");
 return {fields:admin||financial?fields:Object.fromEntries(publicKeys[entity].map(k=>[k,fields[k]])),activeOnly:!admin&&!financial,admin};
}
