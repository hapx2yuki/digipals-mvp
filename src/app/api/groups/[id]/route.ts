import { NextRequest, NextResponse } from "next/server";
import { groups } from "@/lib/data/groups";
import { members } from "@/lib/data/members";
import { events } from "@/lib/data/events";
import { errorResponse } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const group = groups.find((g) => g.id === id);
  if (!group) {
    return errorResponse("NOT_FOUND", "グループが見つかりません", 404);
  }

  const groupMembers = members.filter((m) => m.group_ids.includes(id));
  const groupEvents = events.filter((e) => e.group_id === id);

  return NextResponse.json({
    data: {
      ...group,
      members: groupMembers,
      events: groupEvents,
    },
  });
}
