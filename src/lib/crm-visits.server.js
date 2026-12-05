import { permits } from "./permissions.js";
import { istanbulToday } from "./stock.server.js";

const manageTeam = user => permits(user, "orders:read");
const validDay = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

export async function listCustomerVisits(store, user) {
  return store.entities.CustomerVisit.filter(manageTeam(user) ? {} : { owner_id: user.id }, { sort: "-planned_date" });
}

export async function planCustomerVisit(store, user, { party_id, subject, planned_date }) {
  const today = istanbulToday();
  if (!validDay(planned_date) || planned_date < today) throw new Error("Ziyaret tarihi bugün veya sonrası olmalıdır.");
  const party = await store.entities.Party.get(party_id);
  if (!party.is_active || !["customer", "both"].includes(party.party_type)) throw new Error("Etkin müşteri seçin.");
  return store.entities.CustomerVisit.create({
    party_id, party_name: party.legal_name, subject, planned_date, owner_id: user.id,
    status: "visit_planned", planned_on: today,
  });
}

export async function resolveCustomerVisit(store, user, { id, decision, visited_on, result }) {
  const visit = await store.entities.CustomerVisit.get(id);
  if (visit.owner_id !== user.id && !manageTeam(user)) throw new Error("Ziyaret kaydı bulunamadı.");
  if (visit.status !== "visit_planned") throw new Error("Yalnız planlanan ziyaret sonuçlandırılabilir.");
  const today = istanbulToday();
  if (decision === "complete") {
    if (!validDay(visited_on) || visited_on < visit.planned_on || visited_on > today) {
      throw new Error("Gerçekleşme tarihi planın kaydedildiği gün ile bugün arasında olmalıdır.");
    }
  } else if (decision !== "cancel") {
    throw new Error("Ziyaret kararı geçersiz.");
  }
  return store.entities.CustomerVisit.update(id, {
    status: decision === "complete" ? "visit_completed" : "cancelled", result,
    visited_on: decision === "complete" ? visited_on : undefined, resolved_on: today, resolved_by: user.id,
  });
}


export async function listCustomerTasks(store, user, today = istanbulToday()) {
  const rows = await store.entities.CustomerTask.filter(manageTeam(user) ? {} : { owner_id: user.id }, { sort: "due_date" });
  return rows.map(row => ({ ...row, overdue: row.status === "task_open" && row.due_date < today }));
}

export async function planCustomerTask(store, user, { visit_id, subject, due_date, priority, assignee }) {
  const visit = await store.entities.CustomerVisit.get(visit_id);
  if (visit.owner_id !== user.id && !manageTeam(user)) throw new Error("Ziyaret kaydı bulunamadı.");
  if (visit.status === "cancelled") throw new Error("İptal edilen ziyarete görev açılamaz.");
  if (!validDay(due_date) || due_date < istanbulToday()) throw new Error("Görev son tarihi bugün veya sonrası olmalıdır.");
  const owner_id = assignee === "visit_owner" ? visit.owner_id : user.id;
  const open = await store.entities.CustomerTask.filter({ visit_id, owner_id, status:"task_open" });
  if (open.some(row => row.subject.toLocaleLowerCase("tr-TR") === subject.toLocaleLowerCase("tr-TR"))) {
    throw new Error("Bu ziyaret ve sorumlu için aynı başlıkta açık görev var.");
  }
  return store.entities.CustomerTask.create({
    visit_id, visit_subject:visit.subject, party_id:visit.party_id, party_name:visit.party_name,
    subject, due_date, priority, owner_id, status:"task_open", planned_by:user.id,
  });
}

export async function resolveCustomerTask(store, user, { id, decision, result }) {
  const task = await store.entities.CustomerTask.get(id);
  if (task.owner_id !== user.id && !manageTeam(user)) throw new Error("Görev bulunamadı.");
  if (task.status !== "task_open") throw new Error("Yalnız açık görev sonuçlandırılabilir.");
  if (decision !== "complete" && decision !== "cancel") throw new Error("Görev kararı geçersiz.");
  return store.entities.CustomerTask.update(id, {
    status:decision === "complete" ? "task_completed" : "cancelled", result,
    resolved_on:istanbulToday(), resolved_by:user.id,
  });
}
