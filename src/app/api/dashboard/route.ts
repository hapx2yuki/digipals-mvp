import { NextRequest, NextResponse } from "next/server";
import { events } from "@/lib/data/events";
import { groups } from "@/lib/data/groups";
import { members } from "@/lib/data/members";
import { settlements } from "@/lib/data/settlements";
import { coordinations } from "@/lib/data/coordinations";
import { activities } from "@/lib/data/activities";
import { eventCategories, getEventTrend } from "@/lib/data/timeseries";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const periodParam = parseInt(url.searchParams.get("period") || "30", 10);
  const period = [7, 30, 90].includes(periodParam) ? periodParam : 30;

  // KPI calculations
  const now = new Date("2026-03-15T12:00:00+09:00");
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const eventsThisMonth = events.filter(
    (e) => new Date(e.scheduled_at) >= thisMonthStart && new Date(e.scheduled_at) <= now
  ).length;
  const eventsLastMonth = events.filter(
    (e) => new Date(e.scheduled_at) >= lastMonthStart && new Date(e.scheduled_at) <= lastMonthEnd
  ).length;

  const activeGroups = groups.filter((g) => g.status === "アクティブ").length;
  const lastMonthActiveGroups = Math.max(0, activeGroups - 2);

  const successfulCoordinations = coordinations.filter(
    (c) => c.result === "承認済み" || c.result === "完了" || c.result === "送信済み"
  ).length;
  const totalCoordinations = coordinations.length;
  const successRate = Math.round((successfulCoordinations / totalCoordinations) * 100);

  const totalSettlement = settlements
    .filter((s) => s.status === "精算済み")
    .reduce((acc, s) => acc + s.total_amount, 0);
  const settlementThisMonth = settlements
    .filter(
      (s) => s.settled_at && new Date(s.settled_at) >= thisMonthStart
    )
    .reduce((acc, s) => acc + s.total_amount, 0);

  // Get period data
  const trendData = getEventTrend(period);

  // Weekly bar chart data
  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
  const weeklyCounts = [0, 0, 0, 0, 0, 0, 0];
  trendData.forEach((d) => {
    const day = new Date(d.date).getDay();
    weeklyCounts[day] += d.count;
  });
  const weeklyBarData = dayNames.map((day, i) => ({ day, count: weeklyCounts[i] }));

  // Sparkline data (last 7 data points simulated)
  const sparklineEvents = [3, 5, 4, 6, 4, 7, eventsThisMonth];
  const sparklineGroups = [4, 4, 5, 5, 5, 6, activeGroups];
  const sparklineRate = [72, 75, 78, 76, 80, 82, successRate];
  const sparklineSettlement = [15000, 20000, 35000, 42000, 55000, 80000, totalSettlement];

  // Summary
  const summary = {
    total_events: events.length,
    total_groups: groups.length,
    total_members: members.length,
    overall_success_rate: successRate,
  };

  return NextResponse.json({
    data: {
      stats: {
        events_this_month: eventsThisMonth,
        events_trend: eventsThisMonth - eventsLastMonth,
        active_groups: activeGroups,
        groups_trend: activeGroups - lastMonthActiveGroups,
        coordination_success_rate: successRate,
        rate_trend: 5,
        total_settlement: totalSettlement,
        settlement_this_month: settlementThisMonth,
      },
      trend_data: trendData,
      category_data: eventCategories,
      recent_activities: activities.slice(0, 8),
      weekly_bar_data: weeklyBarData,
      sparkline_events: sparklineEvents,
      sparkline_groups: sparklineGroups,
      sparkline_rate: sparklineRate,
      sparkline_settlement: sparklineSettlement,
      summary,
    },
  });
}
