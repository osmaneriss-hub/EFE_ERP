import { createHash } from "node:crypto";

const fail = message => { throw new Error(message); };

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
  if (!signatureStrokes && !location) fail("En az bir imza veya GPS kanıtı gereklidir.");
  const signature = signatureStrokes ? { signer_name: signerName, strokes: signatureStrokes } : null;
  const signatureHash = signature ? createHash("sha256").update(JSON.stringify(signature)).digest("hex") : null;
  return {
    delivery_note_id: context.delivery_note_id,
    delivery_doc_no: context.doc_no ?? "",
    delivery_result: context.result,
    actor_id: context.actor_id ?? null,
    recorded_at: new Date().toISOString(),
    evidence_type: signature && location ? "signature_and_location" : signature ? "signature" : "location",
    ...(signature ? { signer_name: signerName, signature_strokes: signatureStrokes, signature_sha256: signatureHash } : {}),
    ...(location ?? {}),
  };
}
