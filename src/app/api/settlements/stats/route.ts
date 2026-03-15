import { NextResponse } from "next/server";
import { settlements } from "@/lib/data/settlements";

export async function GET() {
  const statusCounts: Record<string, number> = {};
  let totalAmount = 0;

  settlements.forEach((s) => {
    statusCounts[s.status] = (statusCounts[s.status] || 0) + 1;
    totalAmount += s.total_amount;
  });

  return NextResponse.json({
    data: {
      total: settlements.length,
      status_counts: statusCounts,
      total_amount: totalAmount,
      average_amount: Math.round(totalAmount / settlements.length),
    },
  });
}
