"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, formatPercent } from "@/lib/format";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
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

  return (
    <>
      <PageHeader
        title={group.name}
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "グループ一覧", href: "/groups" },
          { label: group.name },
        ]}
        actions={<Badge variant="secondary">{group.member_count}名</Badge>}
      />

      <div className="mb-4">
        <StatusBadge status={group.status} />
        <p className="text-sm text-muted-foreground mt-2">{group.description}</p>
      </div>

      <Tabs defaultValue="members" className="space-y-4">
        <TabsList>
          <TabsTrigger value="members">メンバー</TabsTrigger>
          <TabsTrigger value="events">イベント履歴</TabsTrigger>
          <TabsTrigger value="stats">統計</TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <Card>
            <CardContent className="pt-6">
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
                      <TableRow key={m.id} className="cursor-pointer" onClick={() => {}}>
                        <TableCell className="flex items-center gap-2">
                          <Avatar className="h-6 w-6"><AvatarFallback className="text-xs">{m.name.charAt(0)}</AvatarFallback></Avatar>
                          <Link href={`/members/${m.id}`} className="hover:underline">{m.name}</Link>
                        </TableCell>
                        <TableCell>{formatPercent(m.attendance_rate)}</TableCell>
                        <TableCell className="hidden md:table-cell">{m.last_attended_at ? formatDate(m.last_attended_at) : "なし"}</TableCell>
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
            <CardContent className="pt-6">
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
                      <TableRow key={e.id} className="cursor-pointer" onClick={() => {}}>
                        <TableCell><Link href={`/events/${e.id}`} className="hover:underline font-medium">{e.name}</Link></TableCell>
                        <TableCell>{formatDate(e.scheduled_at)}</TableCell>
                        <TableCell className="hidden md:table-cell">{e.venue_name || "未定"}</TableCell>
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
            <CardHeader><CardTitle className="text-base">月別イベント数</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={monthlyData}>
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => [String(v), "イベント数"]} />
                  <Area type="monotone" dataKey="count" stroke="hsl(262, 83%, 58%)" fill="hsl(262, 83%, 58%)" fillOpacity={0.2} name="イベント数" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
