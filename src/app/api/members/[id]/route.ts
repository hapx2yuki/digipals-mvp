import { NextRequest, NextResponse } from "next/server";
import { members } from "@/lib/data/members";
import { events } from "@/lib/data/events";
import { participants } from "@/lib/data/participants";
import { errorResponse } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const member = members.find((m) => m.id === id);
  if (!member) {
    return errorResponse("NOT_FOUND", "メンバーが見つかりません", 404);
  }

  const memberParticipations = participants.filter((p) => p.member_id === id);
  const memberEventIds = memberParticipations.map((p) => p.event_id);
  const memberEvents = events.filter((e) => memberEventIds.includes(e.id));

  return NextResponse.json({
    data: {
      ...member,
      event_history: memberEvents,
    },
  });
}
