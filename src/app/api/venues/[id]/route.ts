import { NextRequest, NextResponse } from "next/server";
import { venues } from "@/lib/data/venues";
import { events } from "@/lib/data/events";
import { errorResponse } from "@/lib/api-utils";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const venue = venues.find((v) => v.id === id);
  if (!venue) {
    return errorResponse("NOT_FOUND", "レストランが見つかりません", 404);
  }

  const venueEvents = events.filter((e) => e.venue_id === id);

  return NextResponse.json({
    data: {
      ...venue,
      usage_history: venueEvents,
    },
  });
}
