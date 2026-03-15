"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
    { label: "参加イベント数", value: `${member.event_count}回` },
    { label: "参加率", value: formatPercent(member.attendance_rate) },
    { label: "支払い総額", value: formatCurrency(member.total_paid) },
    { label: "最終参加日", value: member.last_attended_at ? formatDate(member.last_attended_at) : "なし" },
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
        <Card>
          <CardHeader><CardTitle className="text-base">プロフィール</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center text-center space-y-3">
            <Avatar className="h-16 w-16"><AvatarFallback className="text-xl">{member.name.charAt(0)}</AvatarFallback></Avatar>
            <div>
              <p className="font-bold">{member.name}</p>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <div className="flex flex-wrap gap-1 justify-center">
              {member.group_names.map((g) => (<Badge key={g} variant="secondary">{g}</Badge>))}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {kpis.map((kpi) => (
            <Card key={kpi.label}>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle></CardHeader>
              <CardContent><div className="text-xl font-bold">{kpi.value}</div></CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">イベント履歴</CardTitle></CardHeader>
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
                  <TableRow key={e.id}>
                    <TableCell><Link href={`/events/${e.id}`} className="hover:underline font-medium">{e.name}</Link></TableCell>
                    <TableCell>{formatDate(e.scheduled_at)}</TableCell>
                    <TableCell className="hidden md:table-cell">{e.group_name}</TableCell>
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
