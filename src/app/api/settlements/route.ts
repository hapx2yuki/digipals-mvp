import { NextRequest } from "next/server";
import { settlements } from "@/lib/data/settlements";
import { parseListParams, paginateAndRespond, sortItems } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const params = parseListParams(req, "created_at");
  let filtered = [...settlements];

  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter(
      (s) =>
        s.event_name.toLowerCase().includes(q) ||
        s.group_name.toLowerCase().includes(q)
    );
  }

  if (params.status) {
    filtered = filtered.filter((s) => s.status === params.status);
  }

  filtered = sortItems(filtered, params.sort_by, params.order);
  return paginateAndRespond(filtered, params.page, params.per_page);
}
