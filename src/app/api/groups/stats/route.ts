import { NextResponse } from "next/server";
import { groups } from "@/lib/data/groups";

export async function GET() {
  const statusCounts: Record<string, number> = {};
  let totalMembers = 0;

  groups.forEach((g) => {
    statusCounts[g.status] = (statusCounts[g.status] || 0) + 1;
    totalMembers += g.member_count;
  });

  return NextResponse.json({
    data: {
      total: groups.length,
      status_counts: statusCounts,
      total_members: totalMembers,
      average_members: Math.round(totalMembers / groups.length),
    },
  });
}
