import { NextRequest } from "next/server";
import { venues } from "@/lib/data/venues";
import { parseListParams, paginateAndRespond, sortItems } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const params = parseListParams(req, "name");
  let filtered = [...venues];

  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.area.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    );
  }

  const url = new URL(req.url);
  const categoryFilter = url.searchParams.get("category");
  if (categoryFilter) {
    filtered = filtered.filter((v) => v.category === categoryFilter);
  }

  const priceFilter = url.searchParams.get("price_range");
  if (priceFilter) {
    filtered = filtered.filter((v) => v.price_range === priceFilter);
  }

  filtered = sortItems(filtered, params.sort_by, params.order);
  return paginateAndRespond(filtered, params.page, params.per_page);
}
