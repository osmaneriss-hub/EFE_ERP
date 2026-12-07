import { createHash, randomUUID } from "node:crypto";

const fail = message => { throw new Error(message); };

function normalizePhoto(dataUrl, fileName) {
  if (dataUrl == null || dataUrl === "") return null;
  if (typeof dataUrl !== "string" || dataUrl.length > 1_400_000) fail("Teslimat fotoğrafı en fazla 1 MB olabilir.");
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) fail("Teslimat fotoğrafı JPEG, PNG veya WebP biçiminde olmalıdır.");
  const mimeType = match[1], encoded = match[2], content = Buffer.from(encoded, "base64");
  if (!content.length || content.length > 1_048_576 || content.toString("base64") !== encoded) fail("Teslimat fotoğrafı bozuk veya 1 MB sınırını aşıyor.");
  const isJpeg = mimeType === "image/jpeg" && content.length >= 3 && content[0] === 0xff && content[1] === 0xd8 && content[2] === 0xff;
  const isPng = mimeType === "image/png" && content.length >= 8 && content.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
  const isWebp = mimeType === "image/webp" && content.length >= 12 && content.toString("ascii", 0, 4) === "RIFF" && content.toString("ascii", 8, 12) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) fail("Fotoğraf dosyasının içeriği bildirilen görüntü biçimiyle uyuşmuyor.");
  const extension = mimeType === "image/jpeg" ? "jpg" : mimeType.slice(6);
  const safeName = String(fileName ?? ("teslimat-kaniti." + extension)).replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || ("teslimat-kaniti." + extension);
  return { id: randomUUID(), file_name: safeName, mime_type: mimeType, size_bytes: content.length,
    sha256: createHash("sha256").update(content).digest("hex"), content };
}

export function normalizeDeliveryProof(input, context = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("Teslimat kanıtı nesne olmalıdır.");
  const signerName = String(input.signer_name ?? "").trim();
  const rawStrokes = input.signature_strokes ?? [];
  if (!Array.isArray(rawStrokes) || rawStrokes.length > 20) fail("İmza en fazla 20 çizgiden oluşabilir.");
  let signatureStrokes;
  if (rawStrokes.length) {
    if (signerName.length < 2 || signerName.length > 120) fail("İmza sahibi adı 2–120 karakter olmalıdır.");
    let totalPoints = 0;
    signatureStrokes = rawStrokes.map(stroke => {
      if (!Array.isArray(stroke) || stroke.length < 2 || stroke.length > 100) fail("Her imza çizgisi 2–100 nokta içermelidir.");
      totalPoints += stroke.length;
      return stroke.map(point => {
        if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1) fail("İmza koordinatları 0–1 aralığında olmalıdır.");
        return { x: Number(point.x.toFixed(5)), y: Number(point.y.toFixed(5)) };
      });
    });
    if (totalPoints > 500) fail("İmza toplam 500 noktayı aşamaz.");
  } else if (signerName) fail("İmza sahibi adı imza çizgileriyle birlikte gönderilmelidir.");

  const hasLatitude = input.latitude != null, hasLongitude = input.longitude != null, hasAccuracy = input.accuracy_m != null;
  if (hasLatitude !== hasLongitude || (hasAccuracy && !hasLatitude) || (hasLatitude && !hasAccuracy)) fail("GPS koordinatları enlem, boylam ve doğruluk değeriyle birlikte gönderilmelidir.");
  let location;
  if (hasLatitude) {
    if (!Number.isFinite(input.latitude) || input.latitude < -90 || input.latitude > 90 || !Number.isFinite(input.longitude) || input.longitude < -180 || input.longitude > 180) fail("GPS koordinatları geçersiz.");
    if (!Number.isFinite(input.accuracy_m) || input.accuracy_m < 0 || input.accuracy_m > 1000) fail("GPS doğruluğu 0–1000 metre aralığında olmalıdır.");
    location = { latitude: Number(input.latitude.toFixed(6)), longitude: Number(input.longitude.toFixed(6)), accuracy_m: Number(input.accuracy_m.toFixed(2)), source: "device_reported" };
  }
  const photo = normalizePhoto(input.photo_data_url, input.photo_file_name);
  if (!signatureStrokes && !location && !photo) fail("En az bir imza, GPS veya fotoğraf kanıtı gereklidir.");
  const signature = signatureStrokes ? { signer_name: signerName, strokes: signatureStrokes } : null;
  const signatureHash = signature ? createHash("sha256").update(JSON.stringify(signature)).digest("hex") : null;
  const modalities = [signature && "signature", location && "location", photo && "photo"].filter(Boolean);
  const record = {
    delivery_note_id: context.delivery_note_id, delivery_doc_no: context.doc_no ?? "",
    delivery_result: context.result, actor_id: context.actor_id ?? null, recorded_at: new Date().toISOString(),
    evidence_type: modalities.join("_and_"),
    ...(signature ? { signer_name: signerName, signature_strokes: signatureStrokes, signature_sha256: signatureHash } : {}),
    ...(location ?? {}),
    ...(photo ? { photo_file_id: photo.id, photo_file_name: photo.file_name, photo_mime_type: photo.mime_type,
      photo_size_bytes: photo.size_bytes, photo_sha256: photo.sha256 } : {}),
  };
  return { record, photo };
}

export function persistDeliveryEvidencePhoto(db, companyId, evidenceId, photo) {
  if (!db || !companyId || !evidenceId || !photo) fail("Teslimat fotoğrafı güvenli işlem kapsamında kaydedilemedi.");
  db.prepare("INSERT INTO delivery_evidence_files (id,company_id,evidence_id,file_name,mime_type,size_bytes,sha256,content,created_at) VALUES (?,?,?,?,?,?,?,?,?)")
    .run(photo.id, companyId, evidenceId, photo.file_name, photo.mime_type, photo.size_bytes, photo.sha256, photo.content, new Date().toISOString());
}

export function readDeliveryEvidencePhoto(db, companyId, fileId) {
  const row = db?.prepare("SELECT file_name,mime_type,size_bytes,sha256,content FROM delivery_evidence_files WHERE company_id=? AND id=?").get(companyId, fileId);
  if (!row) fail("Teslimat fotoğrafı bulunamadı.");
  return { file_name: row.file_name, mime_type: row.mime_type, size_bytes: row.size_bytes, sha256: row.sha256,
    data_url: "data:" + row.mime_type + ";base64," + Buffer.from(row.content).toString("base64") };
}
