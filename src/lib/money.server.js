// Para ve miktar hesapları yalnızca BigInt (ondalık sabit nokta) ile yapılır. Yuvarlama: yarısı yukarı.
export function scaled(x, s) {
  if (!Number.isInteger(s) || s < 0 || s > 12) throw new RangeError("Geçersiz ondalık basamak.");
  const value = String(x ?? 0).trim();
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(value);
  if (!match || value.length > 64) throw new RangeError("Geçersiz ondalık değer.");
  const [, sign, whole, fraction = "", exponent = "0"] = match;
  const shift = Number(exponent) + s - fraction.length;
  if (!Number.isInteger(shift) || Math.abs(shift) > 100) throw new RangeError("Ondalık değer sınır dışında.");
  const magnitude = BigInt(whole + fraction);
  const result = shift >= 0 ? magnitude * 10n ** BigInt(shift) : divRound(magnitude, 10n ** BigInt(-shift));
  return sign === "-" ? -result : result;
}

export function divRound(n, d) {
  if (d === 0n) throw new RangeError("Sıfıra bölme.");
  const neg = n < 0n !== d < 0n;
  const a = n < 0n ? -n : n;
  const b = d < 0n ? -d : d;
  const q = (a * 2n + b) / (2n * b);
  return neg ? -q : q;
}

export function fmt(b, s = 2) {
  const neg = b < 0n;
  const a = neg ? -b : b;
  const p = 10n ** BigInt(s);
  if (a > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError("Tutar güvenli saklama sınırını aşıyor.");
  const value = Number(a) / Number(p);
  if (scaled(value, s) !== a) throw new RangeError("Tutar bu hassasiyetle saklanamıyor.");
  return neg ? -value : value;
}

// Satır tutarı = yuvarla(miktar × birim fiyat × (1 − iskonto)); KDV her satır için ayrı yuvarlanır. Sonuç kuruş.
export function lineAmounts({ qty, unit_price, discount_rate, vat_rate }) {
  const net = divRound(scaled(qty, 3) * scaled(unit_price, 2) * (1000000n - scaled(discount_rate, 4)), 1000000000n);
  const vat = divRound(net * scaled(vat_rate, 4), 1000000n);
  return { net, vat, gross: net + vat };
}

export function lineToRecord(base, a) {
  return { ...base, line_net: fmt(a.net), line_vat: fmt(a.vat), line_gross: fmt(a.gross) };
}