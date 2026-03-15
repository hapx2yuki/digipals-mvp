"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Calendar,
  Users,
  CheckCircle,
  Wallet,
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, getRelativeTime } from "@/lib/format";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import type { DashboardStats, TimeseriesData, CategoryData, ActivityItem } from "@/lib/types";

const CHART_COLORS = [
  "hsl(262, 83%, 58%)",
  "hsl(210, 40%, 60%)",
  "hsl(150, 60%, 45%)",
  "hsl(30, 80%, 55%)",
  "hsl(0, 60%, 55%)",
];

interface DashboardData {
  stats: DashboardStats;
  trend_data: TimeseriesData[];
  category_data: CategoryData[];
  recent_activities: ActivityItem[];
  weekly_bar_data: { day: string; count: number }[];
  sparkline_events: number[];
  sparkline_groups: number[];
  sparkline_rate: number[];
  sparkline_settlement: number[];
  summary: {
    total_events: number;
    total_groups: number;
    total_members: number;
    overall_success_rate: number;
  };
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [period, setPeriod] = useState("30");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/dashboard?period=${period}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setData(json.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState onRetry={fetchData} />;
  if (!data)
    return (
      <EmptyState
        title="まだイベントがありません"
        description="最初のイベントを作成しましょう"
      />
    );

  const kpiCards = [
    {
      label: "今月のイベント数",
      value: String(data.stats.events_this_month),
      trend: data.stats.events_trend,
      trendLabel: "前月比",
      icon: Calendar,
      sparkline: data.sparkline_events,
      color: "hsl(262, 83%, 58%)",
    },
    {
      label: "アクティブグループ",
      value: String(data.stats.active_groups),
      trend: data.stats.groups_trend,
      trendLabel: "前月比",
      icon: Users,
      sparkline: data.sparkline_groups,
      color: "hsl(210, 40%, 60%)",
    },
    {
      label: "調整成功率",
      value: `${data.stats.coordination_success_rate}%`,
      trend: data.stats.rate_trend,
      trendLabel: "前月比",
      icon: CheckCircle,
      sparkline: data.sparkline_rate,
      color: "hsl(150, 60%, 45%)",
      suffix: "%",
    },
    {
      label: "累計精算額",
      value: formatCurrency(data.stats.total_settlement),
      trend: data.stats.settlement_this_month,
      trendLabel: "今月",
      icon: Wallet,
      sparkline: data.sparkline_settlement,
      color: "hsl(30, 80%, 55%)",
      isCurrency: true,
    },
  ];

  return (
    <>
      <PageHeader
        title="ダッシュボード"
        description="イベントとグループの概況を確認できます"
        breadcrumbs={[{ label: "ダッシュボード" }]}
      />

      {/* Summary stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
            <Calendar className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">総イベント数</p>
            <p className="text-lg font-bold">{data.summary.total_events}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-500/10">
            <Users className="h-4 w-4 text-blue-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">グループ数</p>
            <p className="text-lg font-bold">{data.summary.total_groups}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-500/10">
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">総メンバー数</p>
            <p className="text-lg font-bold">{data.summary.total_members}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-amber-500/10">
            <CheckCircle className="h-4 w-4 text-amber-500" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">全体成功率</p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold">{data.summary.overall_success_rate}%</p>
              <Progress value={data.summary.overall_success_rate} className="h-1.5 w-12" />
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards with Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpiCards.map((kpi) => (
          <Card key={kpi.label} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                <kpi.icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <div className="flex items-center gap-1 mt-1">
                {kpi.isCurrency ? (
                  <span className="text-xs text-muted-foreground">
                    {formatCurrency(kpi.trend)} {kpi.trendLabel}
                  </span>
                ) : (
                  <>
                    {kpi.trend > 0 ? (
                      <TrendingUp className="h-3 w-3 text-emerald-500" />
                    ) : kpi.trend < 0 ? (
                      <TrendingDown className="h-3 w-3 text-destructive" />
                    ) : (
                      <Minus className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span
                      className={`text-xs ${
                        kpi.trend > 0
                          ? "text-emerald-500"
                          : kpi.trend < 0
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {kpi.trend > 0 ? "+" : ""}
                      {kpi.trend}
                      {kpi.suffix || ""} {kpi.trendLabel}
                    </span>
                  </>
                )}
              </div>
              {/* Sparkline */}
              <div className="mt-3 h-8">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={kpi.sparkline.map((v, i) => ({ i, v }))}>
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke={kpi.color}
                      strokeWidth={1.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts with Tabs for period selection */}
      <Tabs value={period} onValueChange={setPeriod} className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">分析</h2>
          <TabsList>
            <TabsTrigger value="7">7日</TabsTrigger>
            <TabsTrigger value="30">30日</TabsTrigger>
            <TabsTrigger value="90">90日</TabsTrigger>
          </TabsList>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">イベント推移</CardTitle>
              <CardDescription>期間中のイベント数の推移</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={data.trend_data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) => {
                      const d = new Date(v);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    labelFormatter={(v) => {
                      const d = new Date(v as string);
                      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
                    }}
                    formatter={(v) => [String(v), "イベント数"]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--card))",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="hsl(262, 83%, 58%)"
                    fill="hsl(262, 83%, 58%)"
                    fillOpacity={0.15}
                    strokeWidth={2}
                    name="イベント数"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">曜日別イベント数</CardTitle>
              <CardDescription>曜日ごとのイベント分布</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={data.weekly_bar_data}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [String(v), "イベント数"]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid hsl(var(--border))",
                      background: "hsl(var(--card))",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="hsl(210, 40%, 60%)"
                    radius={[4, 4, 0, 0]}
                    name="イベント数"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">イベントカテゴリ</CardTitle>
              <CardDescription>カテゴリ別の分布</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={data.category_data}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) =>
                      `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {data.category_data.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [String(v), "件"]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Activity Feed Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">最近のアクティビティ</CardTitle>
              <CardDescription>直近のイベント・調整活動</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {data.recent_activities.map((activity, index) => (
                  <div key={activity.id}>
                    <div className="flex items-start gap-3 py-2.5">
                      <Avatar className="h-7 w-7 mt-0.5 shrink-0">
                        <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                          {activity.group_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm leading-tight">{activity.action}</p>
                        <div className="flex items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                            {activity.group_name}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground">
                            {activity.event_name}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-0.5">
                        {getRelativeTime(activity.timestamp)}
                      </span>
                    </div>
                    {index < data.recent_activities.length - 1 && <Separator />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </Tabs>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-48" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-3 w-16 mt-1" />
              <Skeleton className="h-8 w-full mt-3" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[260px] w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
