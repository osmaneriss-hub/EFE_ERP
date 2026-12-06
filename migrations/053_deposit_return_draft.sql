CREATE UNIQUE INDEX IF NOT EXISTS deposit_return_draft_no ON records(company_id,json_extract(data,'$.doc_no')) WHERE entity='DepositReturnDraft';
CREATE TRIGGER IF NOT EXISTS deposit_return_draft_no_delete BEFORE DELETE ON records WHEN OLD.entity='DepositReturnDraft' BEGIN SELECT RAISE(ABORT,'Depozito iade taslağı silinemez'); END;
