import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_PER_PAGE, MAX_PER_PAGE } from "@/lib/constants";

export interface ListParams {
  page: number;
  per_page: number;
  q: string;
  sort_by: string;
  order: "asc" | "desc";
  status: string;
  [key: string]: string | number;
}

export function parseListParams(req: NextRequest, defaultSort = "created_at"): ListParams {
  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const per_page = Math.min(
    MAX_PER_PAGE,
    Math.max(1, parseInt(url.searchParams.get("per_page") || String(DEFAULT_PER_PAGE), 10))
  );
  const q = url.searchParams.get("q") || "";
  const sort_by = url.searchParams.get("sort_by") || defaultSort;
  const order = (url.searchParams.get("order") || "desc") as "asc" | "desc";
  const status = url.searchParams.get("status") || "";

  return { page, per_page, q, sort_by, order, status };
}

export function paginateAndRespond<T>(
  items: T[],
  page: number,
  per_page: number
) {
  const total = items.length;
  const total_pages = Math.ceil(total / per_page);
  const start = (page - 1) * per_page;
  const data = items.slice(start, start + per_page);

  return NextResponse.json({
    data,
    meta: { total, page, per_page, total_pages },
  });
}

export function sortItems<T>(items: T[], sort_by: string, order: "asc" | "desc"): T[] {
  return [...items].sort((a, b) => {
    const aVal = (a as Record<string, unknown>)[sort_by];
    const bVal = (b as Record<string, unknown>)[sort_by];

    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;

    let cmp = 0;
    if (typeof aVal === "number" && typeof bVal === "number") {
      cmp = aVal - bVal;
    } else {
      cmp = String(aVal).localeCompare(String(bVal), "ja");
    }

    return order === "asc" ? cmp : -cmp;
  });
}

export function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}
