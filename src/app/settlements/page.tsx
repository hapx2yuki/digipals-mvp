"use client";

import { useEffect, useState, useCallback } from "react";
import { Wallet } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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

  // Summary stats
  const allSettlements = data?.data || [];
  const totalAmount = allSettlements.reduce((acc, s) => acc + s.total_amount, 0);
  const settledCount = allSettlements.filter((s) => s.status === "精算済み").length;
  const settledRate = allSettlements.length > 0 ? Math.round((settledCount / allSettlements.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title="精算一覧"
        description="精算の管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "精算一覧" }]}
      />

      {/* Summary cards */}
      {data && data.data.length > 0 && (
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="rounded-lg border p-3 text-center">
            <p className="text-xs text-muted-foreground">表示中の合計</p>
            <p className="text-lg font-bold">{formatCurrency(totalAmount)}</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <p className="text-xs text-muted-foreground">精算済み</p>
            <p className="text-lg font-bold">{settledCount}件</p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-xs text-muted-foreground text-center">精算率</p>
            <div className="flex items-center justify-center gap-2 mt-1">
              <p className="text-lg font-bold">{settledRate}%</p>
              <Progress value={settledRate} className="h-1.5 w-12" />
            </div>
          </div>
        </div>
      )}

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
        <div className="mt-4 space-y-2">{Array.from({ length: 10 }).map((_, i) => (<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16 hidden md:block" /><Skeleton className="h-6 w-16" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="精算がありません" description="イベント完了後に精算が作成されます" />
      ) : (
        <>
          {/* Desktop: Table */}
          <div className="overflow-x-auto mt-4 hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>イベント</TableHead>
                  <TableHead>グループ</TableHead>
                  <TableHead>合計金額</TableHead>
                  <TableHead>一人あたり</TableHead>
                  <TableHead>参加者数</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead>精算日</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((settlement) => (
                  <TableRow key={settlement.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">{settlement.event_name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{settlement.group_name}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(settlement.total_amount)}</TableCell>
                    <TableCell className="text-sm">{formatCurrency(settlement.per_person)}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{settlement.participant_count}名</Badge>
                    </TableCell>
                    <TableCell><StatusBadge status={settlement.status} /></TableCell>
                    <TableCell className="text-sm">{settlement.settled_at ? formatDate(settlement.settled_at) : <span className="text-muted-foreground">-</span>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile: Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {data.data.map((settlement) => (
              <Card key={settlement.id} className="hover:bg-muted/30 transition-colors">
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <p className="font-medium text-sm">{settlement.event_name}</p>
                      <p className="text-xs text-muted-foreground">{settlement.group_name}</p>
                    </div>
                    <StatusBadge status={settlement.status} />
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="flex items-center gap-1">
                      <Wallet className="h-3 w-3 text-muted-foreground" />
                      <span className="font-medium">{formatCurrency(settlement.total_amount)}</span>
                    </div>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-muted-foreground">{formatCurrency(settlement.per_person)}/人</span>
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{settlement.participant_count}名</Badge>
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
