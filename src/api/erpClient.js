import { listRecords } from "@/lib/catalog-fns";

export function listEntity(entity, sort = "-created_date", limit = 50) {
  return listRecords({ data: { entity, sort, limit } });
}
