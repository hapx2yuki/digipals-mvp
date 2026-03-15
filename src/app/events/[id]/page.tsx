"use client";

import { useEffect, useState, useCallback, use } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime, formatCurrency } from "@/lib/format";
import { toast } from "sonner";
import type { Event, Participant, Coordination, Settlement } from "@/lib/types";

interface EventDetail extends Event {
  participants: Participant[];
  coordinations: Coordination[];
  settlement: Settlement | null;
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/events/${id}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setEvent(json.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCancel = async () => {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    toast.success("イベントをキャンセルしました");
    fetchData();
  };

  if (loading) return <EventDetailSkeleton />;
  if (error) return <ErrorState message="イベントの読み込みに失敗しました" onRetry={fetchData} />;
  if (!event) return null;

  const paidCount = event.participants.filter((p) => p.payment_status === "支払い済み").length;
  const totalParticipants = event.participants.filter((p) => p.status === "参加").length;
  const paymentProgress = totalParticipants > 0 ? (paidCount / totalParticipants) * 100 : 0;

  return (
    <>
      <PageHeader
        title={event.name}
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "イベント一覧", href: "/events" },
          { label: event.name },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast.success("イベントを更新しました")}>編集</Button>
            <Button variant="destructive" onClick={handleCancel}>キャンセル</Button>
          </div>
        }
      />

      <div className="flex items-center gap-2 mb-6">
        <StatusBadge status={event.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">イベント詳細</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">日時</dt><dd>{formatDateTime(event.scheduled_at)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">場所</dt><dd>{event.venue_name || "未定"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">グループ</dt><dd>{event.group_name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">参加人数</dt><dd>{event.participant_count}名</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">予算/人</dt><dd>{event.budget_per_person ? formatCurrency(event.budget_per_person) : "未設定"}</dd></div>
              {event.memo && <div><dt className="text-muted-foreground mb-1">メモ</dt><dd className="text-sm">{event.memo}</dd></div>}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">参加者</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名前</TableHead>
                    <TableHead>参加</TableHead>
                    <TableHead>支払い</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {event.participants.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="flex items-center gap-2">
                        <Avatar className="h-6 w-6"><AvatarFallback className="text-xs">{p.member_name.charAt(0)}</AvatarFallback></Avatar>
                        {p.member_name}
                      </TableCell>
                      <TableCell><StatusBadge status={p.status} /></TableCell>
                      <TableCell><StatusBadge status={p.payment_status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="coordination" className="space-y-4">
        <TabsList>
          <TabsTrigger value="coordination">AI調整履歴</TabsTrigger>
          <TabsTrigger value="settlement">精算</TabsTrigger>
        </TabsList>
        <TabsContent value="coordination">
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>日時</TableHead>
                      <TableHead>アクション</TableHead>
                      <TableHead>結果</TableHead>
                      <TableHead className="hidden md:table-cell">AI提案内容</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {event.coordinations.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="text-sm">{formatDateTime(c.created_at)}</TableCell>
                        <TableCell><StatusBadge status={c.action_type} /></TableCell>
                        <TableCell className="text-sm">{c.result}</TableCell>
                        <TableCell className="hidden md:table-cell text-sm max-w-xs truncate">{c.ai_suggestion}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="settlement">
          <Card>
            <CardContent className="pt-6">
              {event.settlement ? (
                <div className="space-y-4">
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between"><dt className="text-muted-foreground">合計金額</dt><dd className="font-bold">{formatCurrency(event.settlement.total_amount)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">一人あたり</dt><dd>{formatCurrency(event.settlement.per_person)}</dd></div>
                    <div className="flex justify-between"><dt className="text-muted-foreground">ステータス</dt><dd><StatusBadge status={event.settlement.status} /></dd></div>
                  </dl>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm"><span>支払い進捗</span><span>{paidCount}/{totalParticipants}名</span></div>
                    <Progress value={paymentProgress} />
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">精算情報はまだありません</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}

function EventDetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2"><Skeleton className="h-4 w-48" /><Skeleton className="h-8 w-64" /></div>
      <Skeleton className="h-6 w-16" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent><div className="space-y-3">{Array.from({length:5}).map((_,i)=>(<Skeleton key={i} className="h-4 w-full" />))}</div></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent><div className="space-y-3">{Array.from({length:3}).map((_,i)=>(<Skeleton key={i} className="h-8 w-full" />))}</div></CardContent></Card>
      </div>
    </div>
  );
}
