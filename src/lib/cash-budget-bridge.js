const cents = value => {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("Geçersiz nakit tutarı.");
  const result = Math.round(value * 100);
  if (!Number.isSafeInteger(result))
    throw new Error("Nakit tutarı güvenli hesaplama sınırını aştı.");
  return BigInt(result);
};

const money = value => Number(value) / 100;

export function monthlyCashBridge(plan, annualReports = []) {
  if (!plan?.ready) return [];
  const budgets = new Map();
  for (const report of annualReports)
    for (const row of report.rows ?? [])
      budgets.set(row.month, row);

  const months = new Map();
  let previousDate = "";
  let previousClosing = null;

  for (const row of [...(plan.rows ?? [])].sort(
    (a, b) => a.date.localeCompare(b.date)
  )) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
        row.date === previousDate)
      throw new Error("Geçersiz veya mükerrer plan tarihi.");

    const incoming = cents(row.incoming);
    const outgoing = cents(row.outgoing);
    const closing = cents(row.balance);
    const net = incoming - outgoing;
    const opening = closing - net;

    if (cents(row.net) !== net)
      throw new Error("Günlük nakit akışı mutabakatı başarısız.");

    if (previousClosing !== null && opening !== previousClosing)
      throw new Error("Nakit devir mutabakatı başarısız.");

    previousDate = row.date;
    previousClosing = closing;

    const month = row.date.slice(0, 7);
    if (!months.has(month))
      months.set(month, {
        month, from: row.date, to: row.date,
        opening, incoming: 0n, outgoing: 0n,
        closing
      });

    const entry = months.get(month);
    entry.to = row.date;
    entry.incoming += incoming;
    entry.outgoing += outgoing;
    entry.closing = closing;
  }

  return [...months.values()].map(row => {
    const budget = budgets.get(row.month);
    return {
      month: row.month,
      from: row.from,
      to: row.to,
      opening: money(row.opening),
      incoming: money(row.incoming),
      outgoing: money(row.outgoing),
      net: money(row.incoming - row.outgoing),
      closing: money(row.closing),
      revenue_target: budget?.revenue_target ?? null,
      revenue_actual: budget?.revenue_actual ?? null,
      expense_budget: budget?.budget ?? null,
      expense_actual: budget?.actual ?? null,
      cash_target_in:budget?.cash_target_in??null,
      cash_target_out:budget?.cash_target_out??null,
      cash_actual_in:budget?.cash_actual_in??null,
      cash_actual_out:budget?.cash_actual_out??null,
      cash_transfer_volume:budget?.cash_transfer_volume??null
    };
  });
}
