import { NextRequest } from "next/server";
import { members } from "@/lib/data/members";
import { parseListParams, paginateAndRespond, sortItems } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const params = parseListParams(req, "name");
  let filtered = [...members];

  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.group_names.some((gn) => gn.toLowerCase().includes(q))
    );
  }

  const url = new URL(req.url);
  const groupFilter = url.searchParams.get("group_id");
  if (groupFilter) {
    filtered = filtered.filter((m) => m.group_ids.includes(groupFilter));
  }

  filtered = sortItems(filtered, params.sort_by, params.order);
  return paginateAndRespond(filtered, params.page, params.per_page);
}
