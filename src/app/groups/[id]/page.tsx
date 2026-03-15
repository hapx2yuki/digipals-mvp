"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Users, Calendar, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, formatPercent } from "@/lib/format";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { getMonthlyEventCounts } from "@/lib/data/timeseries";
import type { Group, Member, Event } from "@/lib/types";

interface GroupDetail extends Group {
  members: Member[];
  events: Event[];
}

export default function GroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/groups/${id}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setGroup(json.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="space-y-6"><div className="space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-8 w-64" /></div><Skeleton className="h-64 w-full" /></div>;
  if (error) return <ErrorState message="グループの読み込みに失敗しました" onRetry={fetchData} />;
  if (!group) return null;

  const monthlyData = getMonthlyEventCounts();
  const avgAttendance = group.members.length > 0
    ? Math.round(group.members.reduce((acc, m) => acc + m.attendance_rate, 0) / group.members.length * 100)
    : 0;

  const stats = [
    { label: "メンバー数", value: `${group.member_count}名`, icon: Users },
    { label: "イベント数", value: `${group.event_count}回`, icon: Calendar },
    { label: "平均参加率", value: `${avgAttendance}%`, icon: TrendingUp },
  ];

  return (
    <>
      <PageHeader
        title={group.name}
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "グループ一覧", href: "/groups" },
          { label: group.name },
        ]}
      />

      {/* Header info */}
      <div className="mb-6 space-y-3">
        <div className="flex items-center gap-3">
          <StatusBadge status={group.status} />
          <Badge variant="secondary">{group.member_count}名</Badge>
        </div>
        <p className="text-sm text-muted-foreground max-w-2xl">{group.description}</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {stats.map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-lg border p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
              <stat.icon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="members" className="space-y-4">
        <TabsList>
          <TabsTrigger value="members">メンバー</TabsTrigger>
          <TabsTrigger value="events">イベント履歴</TabsTrigger>
          <TabsTrigger value="stats">統計</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">メンバー一覧</CardTitle>
              <CardDescription>{group.members.length}名</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>名前</TableHead>
                      <TableHead>参加率</TableHead>
                      <TableHead className="hidden md:table-cell">最終参加</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.members.map((m) => (
                      <TableRow key={m.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-xs">{m.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <Link href={`/members/${m.id}`} className="hover:underline font-medium text-sm">{m.name}</Link>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={m.attendance_rate * 100} className="h-1.5 w-16" />
                            <span className="text-sm">{formatPercent(m.attendance_rate)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{m.last_attended_at ? formatDate(m.last_attended_at) : <span className="text-muted-foreground">なし</span>}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">イベント履歴</CardTitle>
              <CardDescription>{group.events.length}件</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>イベント名</TableHead>
                      <TableHead>日時</TableHead>
                      <TableHead className="hidden md:table-cell">場所</TableHead>
                      <TableHead>ステータス</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.events.map((e) => (
                      <TableRow key={e.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <Link href={`/events/${e.id}`} className="hover:underline font-medium text-sm">{e.name}</Link>
                        </TableCell>
                        <TableCell className="text-sm">{formatDate(e.scheduled_at)}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm">{e.venue_name || <span className="text-muted-foreground">未定</span>}</TableCell>
                        <TableCell><StatusBadge status={e.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">月別イベント数</CardTitle>
              <CardDescription>グループの活動推移</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [String(v), "イベント数"]} />
                  <Area type="monotone" dataKey="count" stroke="hsl(262, 83%, 58%)" fill="hsl(262, 83%, 58%)" fillOpacity={0.15} strokeWidth={2} name="イベント数" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
