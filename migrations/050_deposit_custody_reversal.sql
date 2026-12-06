CREATE UNIQUE INDEX IF NOT EXISTS deposit_custody_reversal ON records(company_id,json_extract(data,'$.reversal_of')) WHERE entity='DepositCustody' AND json_extract(data,'$.reversal_of') IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS deposit_custody_no_update BEFORE UPDATE ON records WHEN OLD.entity='DepositCustody' BEGIN SELECT RAISE(ABORT,'Ambalaj hareketi değiştirilemez'); END;
CREATE TRIGGER IF NOT EXISTS deposit_custody_no_delete BEFORE DELETE ON records WHEN OLD.entity='DepositCustody' BEGIN SELECT RAISE(ABORT,'Ambalaj hareketi silinemez'); END;
