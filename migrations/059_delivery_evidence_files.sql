CREATE TABLE IF NOT EXISTS delivery_evidence_files (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  evidence_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (mime_type IN ('image/jpeg','image/png','image/webp')),
  size_bytes INTEGER NOT NULL CHECK (size_bytes BETWEEN 1 AND 1048576),
  sha256 TEXT NOT NULL CHECK (length(sha256)=64),
  content BLOB NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(company_id, evidence_id),
  UNIQUE(company_id, id)
);
CREATE INDEX IF NOT EXISTS delivery_evidence_files_company_evidence
  ON delivery_evidence_files(company_id, evidence_id);
CREATE TRIGGER IF NOT EXISTS delivery_evidence_files_immutable_update
BEFORE UPDATE ON delivery_evidence_files
BEGIN SELECT RAISE(ABORT, 'Teslimat kanıtı dosyası değiştirilemez.'); END;
CREATE TRIGGER IF NOT EXISTS delivery_evidence_files_immutable_delete
BEFORE DELETE ON delivery_evidence_files
BEGIN SELECT RAISE(ABORT, 'Teslimat kanıtı dosyası silinemez.'); END;
