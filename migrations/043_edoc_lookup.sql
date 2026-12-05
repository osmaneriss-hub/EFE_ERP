CREATE INDEX edoc_recent ON records(company_id,created_date DESC,id) WHERE entity='EDocument';
CREATE INDEX edoc_source_number ON records(company_id,coalesce(json_extract(data,'$.invoice_no'),json_extract(data,'$.delivery_note_no')) COLLATE NOCASE) WHERE entity='EDocument';
CREATE INDEX edoc_uuid ON records(company_id,json_extract(data,'$.uuid') COLLATE NOCASE) WHERE entity='EDocument';
