import { NextRequest, NextResponse } from "next/server";
import { events } from "@/lib/data/events";
import { parseListParams, paginateAndRespond, sortItems, errorResponse } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  const params = parseListParams(req, "scheduled_at");
  let filtered = [...events];

  if (params.q) {
    const q = params.q.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.group_name.toLowerCase().includes(q) ||
        (e.venue_name && e.venue_name.toLowerCase().includes(q))
    );
  }

  if (params.status) {
    filtered = filtered.filter((e) => e.status === params.status);
  }

  const url = new URL(req.url);
  const groupFilter = url.searchParams.get("group_id");
  if (groupFilter) {
    filtered = filtered.filter((e) => e.group_id === groupFilter);
  }

  filtered = sortItems(filtered, params.sort_by, params.order);
  return paginateAndRespond(filtered, params.page, params.per_page);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newEvent = {
      id: `evt-${Date.now()}`,
      name: body.name,
      group_id: body.group_id,
      group_name: body.group_name || "",
      venue_id: body.venue_id || null,
      venue_name: body.venue_name || null,
      scheduled_at: body.scheduled_at,
      status: "計画中" as const,
      budget_per_person: body.budget_per_person || null,
      participant_count: 0,
      memo: body.memo || "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return NextResponse.json({ data: newEvent }, { status: 201 });
  } catch {
    return errorResponse("INVALID_BODY", "リクエストの形式が正しくありません", 400);
  }
}
