import { TimeseriesData, CategoryData } from "@/lib/types";

// 過去90日分の日次イベント数データ
export function generateDailyEvents(): TimeseriesData[] {
  const data: TimeseriesData[] = [];
  const baseDate = new Date("2026-03-15T00:00:00+09:00");

  for (let i = 89; i >= 0; i--) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() - i);
    const dayOfWeek = date.getDay();
    // 週末は多め、平日は少なめ
    const base = dayOfWeek === 0 || dayOfWeek === 6 ? 2 : 1;
    const count = Math.max(0, base + Math.floor(Math.random() * 3) - 1);
    data.push({
      date: date.toISOString().split("T")[0],
      count,
    });
  }

  return data;
}

// 7日, 30日, 90日のイベント推移データ
export function getEventTrend(days: number): TimeseriesData[] {
  const allData = generateDailyEvents();
  return allData.slice(-days);
}

// イベントカテゴリ分布
export const eventCategories: CategoryData[] = [
  { name: "飲み会", value: 6 },
  { name: "ランチ", value: 3 },
  { name: "カフェ", value: 2 },
  { name: "アウトドア", value: 2 },
  { name: "その他", value: 2 },
];

// 月別イベント数（グループ統計用）
export function getMonthlyEventCounts(): TimeseriesData[] {
  return [
    { date: "2025-10", count: 3 },
    { date: "2025-11", count: 2 },
    { date: "2025-12", count: 4 },
    { date: "2026-01", count: 3 },
    { date: "2026-02", count: 5 },
    { date: "2026-03", count: 6 },
  ];
}
