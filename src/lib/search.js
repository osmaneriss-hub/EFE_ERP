// Türkçe karakterlere duyarlı metin arama
export function matches(row, query, keys) {
  const q = String(query || "").trim().toLocaleLowerCase("tr");
  if (!q) return true;
  return keys.some((k) => String(row?.[k] ?? "").toLocaleLowerCase("tr").includes(q));
}