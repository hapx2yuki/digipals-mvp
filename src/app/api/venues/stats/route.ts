import { NextResponse } from "next/server";
import { venues } from "@/lib/data/venues";

export async function GET() {
  const categoryCounts: Record<string, number> = {};
  let totalUsage = 0;

  venues.forEach((v) => {
    categoryCounts[v.category] = (categoryCounts[v.category] || 0) + 1;
    totalUsage += v.usage_count;
  });

  return NextResponse.json({
    data: {
      total: venues.length,
      category_counts: categoryCounts,
      total_usage: totalUsage,
      average_rating: Math.round((venues.reduce((acc, v) => acc + v.rating, 0) / venues.length) * 10) / 10,
    },
  });
}
