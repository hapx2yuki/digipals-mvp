import { NextRequest } from "next/server";
import { groups } from "@/lib/data/groups";
import { parseListParams, paginateAndRespond, sortItems } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const params = parseListParams(req, "created_at");
  let filtered = [...groups];

  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter(
      (g) => g.name.toLowerCase().includes(q) || g.description.toLowerCase().includes(q)
    );
  }

  if (params.status) {
    filtered = filtered.filter((g) => g.status === params.status);
  }

  const url = new URL(req.url);
  const memberCountFilter = url.searchParams.get("member_count");
  if (memberCountFilter) {
    if (memberCountFilter === "3-5") filtered = filtered.filter((g) => g.member_count >= 3 && g.member_count <= 5);
    else if (memberCountFilter === "6-10") filtered = filtered.filter((g) => g.member_count >= 6 && g.member_count <= 10);
    else if (memberCountFilter === "11+") filtered = filtered.filter((g) => g.member_count >= 11);
  }

  filtered = sortItems(filtered, params.sort_by, params.order);
  return paginateAndRespond(filtered, params.page, params.per_page);
}
