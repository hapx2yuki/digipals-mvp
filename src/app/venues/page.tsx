"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Star } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import type { Venue, ApiListResponse } from "@/lib/types";

const CATEGORY_OPTIONS = [
  { label: "全て", value: "all" },
  { label: "居酒屋", value: "居酒屋" },
  { label: "イタリアン", value: "イタリアン" },
  { label: "和食", value: "和食" },
  { label: "中華", value: "中華" },
  { label: "カフェ", value: "カフェ" },
  { label: "その他", value: "その他" },
];

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${
              i < full
                ? "fill-amber-400 text-amber-400"
                : i === full && hasHalf
                ? "fill-amber-200 text-amber-400"
                : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground ml-0.5">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function VenueListPage() {
  const router = useRouter();
  const [data, setData] = useState<ApiListResponse<Venue> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: "10", sort_by: sortBy, order: sortOrder });
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (categoryFilter !== "all") params.set("category", categoryFilter);
      const res = await fetch(`/api/venues?${params}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedSearch, categoryFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { setPage(1); }, [debouncedSearch, categoryFilter]);

  if (error) return <ErrorState onRetry={fetchData} />;

  return (
    <>
      <PageHeader
        title="レストラン一覧"
        description="レストランの管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "レストラン一覧" }]}
      />

      <ListToolbar
        searchPlaceholder="レストラン名で検索..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { label: "カテゴリ", value: categoryFilter, options: CATEGORY_OPTIONS, onChange: setCategoryFilter },
        ]}
        sortOptions={[
          { label: "店名", value: "name" },
          { label: "利用回数", value: "usage_count" },
          { label: "評価", value: "rating" },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderToggle={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
      />

      {loading ? (
        <div className="mt-4 space-y-2">{Array.from({ length: 10 }).map((_, i) => (<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-6 w-16" /><Skeleton className="h-4 w-16 hidden md:block" /><Skeleton className="h-4 w-20 hidden md:block" /><Skeleton className="h-4 w-12" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="レストランがありません" description="レストランを追加しましょう" />
      ) : (
        <>
          {/* Desktop: Table */}
          <div className="overflow-x-auto mt-4 hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>店名</TableHead>
                  <TableHead>カテゴリ</TableHead>
                  <TableHead>エリア</TableHead>
                  <TableHead>価格帯</TableHead>
                  <TableHead>利用回数</TableHead>
                  <TableHead>評価</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((venue) => (
                  <TableRow key={venue.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => router.push(`/venues/${venue.id}`)}>
                    <TableCell className="font-medium">{venue.name}</TableCell>
                    <TableCell><StatusBadge status={venue.category} /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        {venue.area}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{venue.price_range}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{venue.usage_count}回</Badge>
                    </TableCell>
                    <TableCell><StarRating rating={venue.rating} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile: Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {data.data.map((venue) => (
              <Card key={venue.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => router.push(`/venues/${venue.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="space-y-0.5">
                      <p className="font-medium text-sm">{venue.name}</p>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        <span>{venue.area}</span>
                        <span>{venue.price_range}</span>
                      </div>
                    </div>
                    <StatusBadge status={venue.category} />
                  </div>
                  <div className="flex items-center justify-between">
                    <StarRating rating={venue.rating} />
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{venue.usage_count}回利用</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <DataPagination page={data.meta.page} totalPages={data.meta.total_pages} total={data.meta.total} perPage={data.meta.per_page} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
