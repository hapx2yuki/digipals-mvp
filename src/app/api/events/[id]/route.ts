import { NextRequest, NextResponse } from "next/server";
import { events } from "@/lib/data/events";
import { participants } from "@/lib/data/participants";
import { coordinations } from "@/lib/data/coordinations";
import { settlements } from "@/lib/data/settlements";
import { errorResponse } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) {
    return errorResponse("NOT_FOUND", "イベントが見つかりません", 404);
  }

  const eventParticipants = participants.filter((p) => p.event_id === id);
  const eventCoordinations = coordinations.filter((c) => c.event_id === id);
  const eventSettlement = settlements.find((s) => s.event_id === id);

  return NextResponse.json({
    data: {
      ...event,
      participants: eventParticipants,
      coordinations: eventCoordinations,
      settlement: eventSettlement || null,
    },
  });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) {
    return errorResponse("NOT_FOUND", "イベントが見つかりません", 404);
  }

  try {
    const body = await req.json();
    const updated = { ...event, ...body, updated_at: new Date().toISOString() };
    return NextResponse.json({ data: updated });
  } catch {
    return errorResponse("INVALID_BODY", "リクエストの形式が正しくありません", 400);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = events.find((e) => e.id === id);
  if (!event) {
    return errorResponse("NOT_FOUND", "イベントが見つかりません", 404);
  }

  return NextResponse.json({ data: { ...event, status: "キャンセル" } });
}
