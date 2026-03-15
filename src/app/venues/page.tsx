"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
        <div className="mt-4 space-y-2">{Array.from({length:10}).map((_,i)=>(<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-6 w-16" /><Skeleton className="h-4 w-16 hidden md:block" /><Skeleton className="h-4 w-20 hidden md:block" /><Skeleton className="h-4 w-12" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="レストランがありません" description="レストランを追加しましょう" />
      ) : (
        <>
          <div className="overflow-x-auto mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>店名</TableHead>
                  <TableHead>カテゴリ</TableHead>
                  <TableHead className="hidden md:table-cell">エリア</TableHead>
                  <TableHead className="hidden md:table-cell">価格帯</TableHead>
                  <TableHead>利用回数</TableHead>
                  <TableHead className="hidden md:table-cell">評価</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((venue) => (
                  <TableRow key={venue.id} className="cursor-pointer" onClick={() => router.push(`/venues/${venue.id}`)}>
                    <TableCell className="font-medium">{venue.name}</TableCell>
                    <TableCell><StatusBadge status={venue.category} /></TableCell>
                    <TableCell className="hidden md:table-cell">{venue.area}</TableCell>
                    <TableCell className="hidden md:table-cell">{venue.price_range}</TableCell>
                    <TableCell>{venue.usage_count}回</TableCell>
                    <TableCell className="hidden md:table-cell">{"★".repeat(Math.round(venue.rating))} {venue.rating}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DataPagination page={data.meta.page} totalPages={data.meta.total_pages} total={data.meta.total} perPage={data.meta.per_page} onPageChange={setPage} />
        </>
      )}
    </>
  );
}
