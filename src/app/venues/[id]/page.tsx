"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/format";
import type { Venue, Event } from "@/lib/types";

interface VenueDetail extends Venue {
  usage_history: Event[];
}

export default function VenueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [venue, setVenue] = useState<VenueDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/venues/${id}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setVenue(json.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="space-y-6"><Skeleton className="h-8 w-48" /><Skeleton className="h-48" /></div>;
  if (error) return <ErrorState message="レストランの読み込みに失敗しました" onRetry={fetchData} />;
  if (!venue) return null;

  return (
    <>
      <PageHeader
        title={venue.name}
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "レストラン一覧", href: "/venues" },
          { label: venue.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">店舗情報</CardTitle></CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">カテゴリ</dt><dd><StatusBadge status={venue.category} /></dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">エリア</dt><dd>{venue.area}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">住所</dt><dd className="text-right max-w-[200px]">{venue.address}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">電話番号</dt><dd>{venue.phone}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">価格帯</dt><dd>{venue.price_range}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">評価</dt><dd>{"★".repeat(Math.round(venue.rating))} {venue.rating}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">利用回数</dt><dd>{venue.usage_count}回</dd></div>
              {venue.tabelog_url && (
                <div className="flex justify-between"><dt className="text-muted-foreground">食べログ</dt><dd><a href={venue.tabelog_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">リンク</a></dd></div>
              )}
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">利用履歴</CardTitle></CardHeader>
        <CardContent>
          {venue.usage_history.length === 0 ? (
            <p className="text-sm text-muted-foreground">利用履歴はまだありません</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>イベント名</TableHead>
                    <TableHead>日時</TableHead>
                    <TableHead className="hidden md:table-cell">グループ</TableHead>
                    <TableHead className="hidden md:table-cell">参加人数</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {venue.usage_history.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell><Link href={`/events/${e.id}`} className="hover:underline font-medium">{e.name}</Link></TableCell>
                      <TableCell>{formatDate(e.scheduled_at)}</TableCell>
                      <TableCell className="hidden md:table-cell">{e.group_name}</TableCell>
                      <TableCell className="hidden md:table-cell">{e.participant_count}名</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
