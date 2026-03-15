import { NextResponse } from "next/server";
import { events } from "@/lib/data/events";
import { groups } from "@/lib/data/groups";
import { settlements } from "@/lib/data/settlements";
import { coordinations } from "@/lib/data/coordinations";
import { activities } from "@/lib/data/activities";
import { eventCategories, getEventTrend } from "@/lib/data/timeseries";

export async function GET() {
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
  const url_param_period = 30;
  const trendData = getEventTrend(url_param_period);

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
      recent_activities: activities.slice(0, 5),
    },
  });
}
