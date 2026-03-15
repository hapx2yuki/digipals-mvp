"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { MapPin, Phone, ExternalLink, Star, Utensils } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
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

  const full = Math.floor(venue.rating);
  const hasHalf = venue.rating % 1 >= 0.5;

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

      <div className="flex items-center gap-3 mb-6">
        <StatusBadge status={venue.category} />
        <Badge variant="outline" className="gap-1">
          <MapPin className="h-3 w-3" />
          {venue.area}
        </Badge>
        <div className="flex items-center">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                i < full
                  ? "fill-amber-400 text-amber-400"
                  : i === full && hasHalf
                  ? "fill-amber-200 text-amber-400"
                  : "text-muted-foreground/30"
              }`}
            />
          ))}
          <span className="ml-1 text-sm font-medium">{venue.rating}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">店舗情報</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground flex items-center gap-1.5"><Utensils className="h-3.5 w-3.5" />カテゴリ</dt>
                <dd><StatusBadge status={venue.category} /></dd>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />エリア</dt>
                <dd>{venue.area}</dd>
              </div>
              <Separator />
              <div className="flex justify-between items-start">
                <dt className="text-muted-foreground">住所</dt>
                <dd className="text-right max-w-[250px]">{venue.address}</dd>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />電話番号</dt>
                <dd>{venue.phone}</dd>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground">価格帯</dt>
                <dd className="font-medium">{venue.price_range}</dd>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground">利用回数</dt>
                <dd><Badge variant="secondary">{venue.usage_count}回</Badge></dd>
              </div>
              {venue.tabelog_url && (
                <>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <dt className="text-muted-foreground">食べログ</dt>
                    <dd>
                      <Button variant="link" size="sm" className="h-auto p-0 text-sm" render={<a href={venue.tabelog_url} target="_blank" rel="noopener noreferrer" />}>
                        リンクを開く <ExternalLink className="ml-1 h-3 w-3" />
                      </Button>
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </CardContent>
        </Card>

        {/* Quick stats */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-3xl font-bold">{venue.usage_count}</p>
                <p className="text-xs text-muted-foreground mt-1">利用回数</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6 text-center">
                <div className="flex justify-center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < full
                          ? "fill-amber-400 text-amber-400"
                          : i === full && hasHalf
                          ? "fill-amber-200 text-amber-400"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">評価 {venue.rating}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">利用履歴</CardTitle>
          <CardDescription>{venue.usage_history.length}件</CardDescription>
        </CardHeader>
        <CardContent>
          {venue.usage_history.length === 0 ? (
            <div className="text-center py-8">
              <Utensils className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">利用履歴はまだありません</p>
            </div>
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
                    <TableRow key={e.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <Link href={`/events/${e.id}`} className="hover:underline font-medium text-sm">{e.name}</Link>
                      </TableCell>
                      <TableCell className="text-sm">{formatDate(e.scheduled_at)}</TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{e.group_name}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="secondary" className="text-xs">{e.participant_count}名</Badge>
                      </TableCell>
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
