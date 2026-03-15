"use client";

import { useEffect, useState, useCallback } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Settlement, ApiListResponse } from "@/lib/types";

const STATUS_OPTIONS = [
  { label: "全て", value: "all" },
  { label: "未精算", value: "未精算" },
  { label: "精算中", value: "精算中" },
  { label: "精算済み", value: "精算済み" },
];

export default function SettlementListPage() {
  const [data, setData] = useState<ApiListResponse<Settlement> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({ page: String(page), per_page: "10", sort_by: sortBy, order: sortOrder });
      if (debouncedSearch) params.set("q", debouncedSearch);
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await fetch(`/api/settlements?${params}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedSearch, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { setPage(1); }, [debouncedSearch, statusFilter]);

  if (error) return <ErrorState onRetry={fetchData} />;

  return (
    <>
      <PageHeader
        title="精算一覧"
        description="精算の管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "精算一覧" }]}
      />

      <ListToolbar
        searchPlaceholder="精算を検索..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { label: "ステータス", value: statusFilter, options: STATUS_OPTIONS, onChange: setStatusFilter },
        ]}
        sortOptions={[
          { label: "作成日", value: "created_at" },
          { label: "合計金額", value: "total_amount" },
          { label: "ステータス", value: "status" },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderToggle={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
      />

      {loading ? (
        <div className="mt-4 space-y-2">{Array.from({length:10}).map((_,i)=>(<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16 hidden md:block" /><Skeleton className="h-6 w-16" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="精算がありません" description="イベント完了後に精算が作成されます" />
      ) : (
        <>
          <div className="overflow-x-auto mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>イベント</TableHead>
                  <TableHead>合計金額</TableHead>
                  <TableHead className="hidden md:table-cell">一人あたり</TableHead>
                  <TableHead className="hidden md:table-cell">参加者数</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead className="hidden md:table-cell">精算日</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((settlement) => (
                  <TableRow key={settlement.id}>
                    <TableCell className="font-medium">{settlement.event_name}</TableCell>
                    <TableCell>{formatCurrency(settlement.total_amount)}</TableCell>
                    <TableCell className="hidden md:table-cell">{formatCurrency(settlement.per_person)}</TableCell>
                    <TableCell className="hidden md:table-cell">{settlement.participant_count}名</TableCell>
                    <TableCell><StatusBadge status={settlement.status} /></TableCell>
                    <TableCell className="hidden md:table-cell">{settlement.settled_at ? formatDate(settlement.settled_at) : "未精算"}</TableCell>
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
