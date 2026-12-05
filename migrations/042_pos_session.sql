CREATE UNIQUE INDEX pos_open_account ON records(company_id,json_extract(data,'$.cash_account_id'))
WHERE entity='PosSession' AND json_extract(data,'$.status')='open';
CREATE UNIQUE INDEX pos_open_cashier ON records(company_id,json_extract(data,'$.opened_by'))
WHERE entity='PosSession' AND json_extract(data,'$.status')='open';
CREATE UNIQUE INDEX pos_sale_invoice ON records(company_id,json_extract(data,'$.invoice_id'))
WHERE entity='PosSale';
