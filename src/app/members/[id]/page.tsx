"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Calendar, Users, Wallet, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate, formatCurrency, formatPercent } from "@/lib/format";
import type { Member, Event } from "@/lib/types";

interface MemberDetail extends Member {
  event_history: Event[];
}

export default function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [member, setMember] = useState<MemberDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/members/${id}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setMember(json.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><Skeleton className="h-48" /><Skeleton className="h-48" /></div></div>;
  if (error) return <ErrorState message="メンバーの読み込みに失敗しました" onRetry={fetchData} />;
  if (!member) return null;

  const kpis = [
    { label: "参加イベント数", value: `${member.event_count}回`, icon: Calendar, color: "text-primary" },
    { label: "参加率", value: formatPercent(member.attendance_rate), icon: TrendingUp, color: "text-emerald-500" },
    { label: "支払い総額", value: formatCurrency(member.total_paid), icon: Wallet, color: "text-amber-500" },
    { label: "所属グループ", value: `${member.group_ids.length}`, icon: Users, color: "text-blue-500" },
  ];

  return (
    <>
      <PageHeader
        title={member.name}
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "メンバー一覧", href: "/members" },
          { label: member.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Profile Card */}
        <Card>
          <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="text-2xl">{member.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-lg font-bold">{member.name}</p>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <Separator />
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">参加率</span>
                <span className="font-medium">{formatPercent(member.attendance_rate)}</span>
              </div>
              <Progress value={member.attendance_rate * 100} className="h-2" />
            </div>
            <div className="flex flex-wrap gap-1 justify-center">
              {member.group_names.map((g) => (
                <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>
              ))}
            </div>
            {member.last_attended_at && (
              <p className="text-xs text-muted-foreground">
                最終参加: {formatDate(member.last_attended_at)}
              </p>
            )}
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{kpi.label}</p>
                    <p className="text-xl font-bold">{kpi.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">イベント履歴</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>イベント名</TableHead>
                  <TableHead>日時</TableHead>
                  <TableHead className="hidden md:table-cell">グループ</TableHead>
                  <TableHead>ステータス</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {member.event_history.map((e) => (
                  <TableRow key={e.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell>
                      <Link href={`/events/${e.id}`} className="hover:underline font-medium text-sm">{e.name}</Link>
                    </TableCell>
                    <TableCell className="text-sm">{formatDate(e.scheduled_at)}</TableCell>
                    <TableCell className="hidden md:table-cell text-sm">{e.group_name}</TableCell>
                    <TableCell><StatusBadge status={e.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
