import { NextResponse } from "next/server";
import { events } from "@/lib/data/events";

export async function GET() {
  const statusCounts: Record<string, number> = {};
  let totalBudget = 0;
  let totalParticipants = 0;

  events.forEach((e) => {
    statusCounts[e.status] = (statusCounts[e.status] || 0) + 1;
    if (e.budget_per_person) totalBudget += e.budget_per_person * e.participant_count;
    totalParticipants += e.participant_count;
  });

  return NextResponse.json({
    data: {
      total: events.length,
      status_counts: statusCounts,
      total_budget: totalBudget,
      total_participants: totalParticipants,
      average_participants: Math.round(totalParticipants / events.length),
    },
  });
}
