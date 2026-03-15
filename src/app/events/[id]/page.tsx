"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import {
  MapPin, Clock, Users, Wallet, Calendar, Bot, ArrowRight, CheckCircle2,
  XCircle, HelpCircle, CreditCard, AlertCircle,
} from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime, formatCurrency, getRelativeTime } from "@/lib/format";
import { toast } from "sonner";
import type { Event, Participant, Coordination, Settlement } from "@/lib/types";

interface EventDetail extends Event {
  participants: Participant[];
  coordinations: Coordination[];
  settlement: Settlement | null;
}

const participantStatusIcon: Record<string, React.ReactNode> = {
  "参加": <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
  "不参加": <XCircle className="h-3.5 w-3.5 text-destructive" />,
  "未回答": <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />,
};

const paymentStatusIcon: Record<string, React.ReactNode> = {
  "支払い済み": <CreditCard className="h-3.5 w-3.5 text-emerald-500" />,
  "未払い": <AlertCircle className="h-3.5 w-3.5 text-amber-500" />,
};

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

  const attendees = event.participants.filter((p) => p.status === "参加");
  const paidCount = attendees.filter((p) => p.payment_status === "支払い済み").length;
  const totalParticipants = attendees.length;
  const paymentProgress = totalParticipants > 0 ? (paidCount / totalParticipants) * 100 : 0;
  const pending = event.participants.filter((p) => p.status === "未回答").length;
  const declined = event.participants.filter((p) => p.status === "不参加").length;

  const quickStats = [
    { label: "参加者", value: `${totalParticipants}名`, icon: Users },
    { label: "未回答", value: `${pending}名`, icon: HelpCircle },
    { label: "不参加", value: `${declined}名`, icon: XCircle },
    { label: "支払い済み", value: `${paidCount}/${totalParticipants}`, icon: CreditCard },
  ];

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

      {/* Status + Quick Stats */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center gap-3">
          <StatusBadge status={event.status} />
          {event.venue_name && (
            <Badge variant="outline" className="gap-1">
              <MapPin className="h-3 w-3" />
              {event.venue_name}
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickStats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-2 rounded-lg border p-2.5">
              <stat.icon className="h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                <p className="text-sm font-semibold">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概要</TabsTrigger>
          <TabsTrigger value="participants">参加者</TabsTrigger>
          <TabsTrigger value="coordination">AI調整履歴</TabsTrigger>
          <TabsTrigger value="settlement">精算</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">イベント詳細</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />日時</dt>
                    <dd className="font-medium">{formatDateTime(event.scheduled_at)}</dd>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />場所</dt>
                    <dd>{event.venue_name || <span className="text-muted-foreground">未定</span>}</dd>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />グループ</dt>
                    <dd>{event.group_name}</dd>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" />予算/人</dt>
                    <dd>{event.budget_per_person ? formatCurrency(event.budget_per_person) : <span className="text-muted-foreground">未設定</span>}</dd>
                  </div>
                  {event.memo && (
                    <>
                      <Separator />
                      <div>
                        <dt className="text-muted-foreground mb-1">メモ</dt>
                        <dd className="text-sm bg-muted/50 rounded-md p-3">{event.memo}</dd>
                      </div>
                    </>
                  )}
                </dl>
              </CardContent>
            </Card>

            {/* Related group card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">関連情報</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">{event.group_name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{event.group_name}</p>
                        <p className="text-xs text-muted-foreground">所属グループ</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs" render={<Link href={`/groups/${event.group_id}`} />}>
                      詳細 <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {event.venue_name && event.venue_id && (
                  <div className="rounded-lg border p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{event.venue_name}</p>
                          <p className="text-xs text-muted-foreground">会場</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm" className="text-xs" render={<Link href={`/venues/${event.venue_id}`} />}>
                        詳細 <ArrowRight className="ml-1 h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Participant avatar group */}
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">参加者</p>
                  <div className="flex -space-x-2">
                    {attendees.slice(0, 8).map((p) => (
                      <Tooltip key={p.id}>
                        <TooltipTrigger render={<span />} className="cursor-default">
                          <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarFallback className="text-xs">{p.member_name.charAt(0)}</AvatarFallback>
                          </Avatar>
                        </TooltipTrigger>
                        <TooltipContent>{p.member_name}</TooltipContent>
                      </Tooltip>
                    ))}
                    {attendees.length > 8 && (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-medium">
                        +{attendees.length - 8}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Participants Tab */}
        <TabsContent value="participants">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">参加者一覧</CardTitle>
              <CardDescription>{event.participants.length}名</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>名前</TableHead>
                      <TableHead>参加状況</TableHead>
                      <TableHead>支払い状況</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {event.participants.map((p) => (
                      <TableRow key={p.id} className="hover:bg-muted/50 transition-colors">
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="text-xs">{p.member_name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium text-sm">{p.member_name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            {participantStatusIcon[p.status]}
                            <StatusBadge status={p.status} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            {paymentStatusIcon[p.payment_status]}
                            <StatusBadge status={p.payment_status} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Coordination Timeline Tab */}
        <TabsContent value="coordination">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI調整タイムライン</CardTitle>
              <CardDescription>AIによる調整の履歴</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {event.coordinations.map((c, index) => (
                  <div key={c.id} className="flex gap-4">
                    {/* Timeline line */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                      {index < event.coordinations.length - 1 && (
                        <div className="w-px flex-1 bg-border my-1" />
                      )}
                    </div>
                    {/* Content */}
                    <div className="pb-6 flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <StatusBadge status={c.action_type} />
                            <span className="text-xs text-muted-foreground">{getRelativeTime(c.created_at)}</span>
                          </div>
                          <p className="text-sm font-medium">{c.result}</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 bg-muted/50 rounded-md p-2.5 leading-relaxed">
                        {c.ai_suggestion}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settlement Tab */}
        <TabsContent value="settlement">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">精算情報</CardTitle>
            </CardHeader>
            <CardContent>
              {event.settlement ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-lg border p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-1">合計金額</p>
                      <p className="text-2xl font-bold">{formatCurrency(event.settlement.total_amount)}</p>
                    </div>
                    <div className="rounded-lg border p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-1">一人あたり</p>
                      <p className="text-2xl font-bold">{formatCurrency(event.settlement.per_person)}</p>
                    </div>
                    <div className="rounded-lg border p-4 text-center">
                      <p className="text-xs text-muted-foreground mb-1">ステータス</p>
                      <div className="flex justify-center mt-1">
                        <StatusBadge status={event.settlement.status} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">支払い進捗</span>
                      <span className="font-medium">{paidCount}/{totalParticipants}名 ({Math.round(paymentProgress)}%)</span>
                    </div>
                    <Progress value={paymentProgress} className="h-2" />
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Wallet className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">精算情報はまだありません</p>
                </div>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}
      </div>
      <Skeleton className="h-10 w-80" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent><div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => (<Skeleton key={i} className="h-4 w-full" />))}</div></CardContent></Card>
        <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent><div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => (<Skeleton key={i} className="h-8 w-full" />))}</div></CardContent></Card>
      </div>
    </div>
  );
}
