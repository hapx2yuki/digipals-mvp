"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, MoreHorizontal, Eye, Trash2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDateTime, formatCurrency } from "@/lib/format";
import { toast } from "sonner";
import type { Event, ApiListResponse } from "@/lib/types";

const STATUS_OPTIONS = [
  { label: "全て", value: "all" },
  { label: "計画中", value: "計画中" },
  { label: "調整中", value: "調整中" },
  { label: "確定", value: "確定" },
  { label: "完了", value: "完了" },
  { label: "キャンセル", value: "キャンセル" },
];

const SORT_OPTIONS = [
  { label: "日付", value: "scheduled_at" },
  { label: "グループ", value: "group_name" },
  { label: "ステータス", value: "status" },
  { label: "参加人数", value: "participant_count" },
];

export default function EventListPage() {
  const router = useRouter();
  const [data, setData] = useState<ApiListResponse<Event> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("scheduled_at");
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
      const res = await fetch(`/api/events?${params}`);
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

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    toast.success("イベントを削除しました");
    fetchData();
  };

  if (error) return <ErrorState onRetry={fetchData} />;

  // Count by status for summary badges
  const statusCounts = data?.data.reduce((acc, e) => {
    acc[e.status] = (acc[e.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <>
      <PageHeader
        title="イベント一覧"
        description="イベントの管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "イベント一覧" }]}
        actions={
          <Button onClick={() => router.push("/events/new")}>
            <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
            新規作成
          </Button>
        }
      />

      {/* Status summary badges */}
      {statusCounts && (
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(statusCounts).map(([status, count]) => (
            <Badge key={status} variant="outline" className="text-xs gap-1">
              <StatusBadge status={status} />
              <span className="ml-1 font-normal">{count}件</span>
            </Badge>
          ))}
        </div>
      )}

      <ListToolbar
        searchPlaceholder="イベント名で検索..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { label: "ステータス", value: statusFilter, options: STATUS_OPTIONS, onChange: setStatusFilter },
        ]}
        sortOptions={SORT_OPTIONS}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderToggle={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
      />

      {loading ? (
        <EventListSkeleton />
      ) : !data || data.data.length === 0 ? (
        <EmptyState
          title="イベントがありません"
          description="新しいイベントを作成しましょう"
          action={{ label: "新規作成", onClick: () => router.push("/events/new"), icon: <Plus className="mr-2 h-4 w-4" aria-hidden="true" /> }}
        />
      ) : (
        <>
          {/* Desktop: Table layout */}
          <div className="overflow-x-auto mt-4 hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>イベント名</TableHead>
                  <TableHead>グループ</TableHead>
                  <TableHead>日時</TableHead>
                  <TableHead>場所</TableHead>
                  <TableHead>参加者</TableHead>
                  <TableHead>予算/人</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead className="w-10">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((event) => (
                  <TableRow
                    key={event.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => router.push(`/events/${event.id}`)}
                  >
                    <TableCell className="font-medium">{event.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="text-[9px]">{event.group_name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{event.group_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{formatDateTime(event.scheduled_at)}</TableCell>
                    <TableCell className="text-sm">{event.venue_name || <span className="text-muted-foreground">未定</span>}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{event.participant_count}名</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {event.budget_per_person ? formatCurrency(event.budget_per_person) : <span className="text-muted-foreground">-</span>}
                    </TableCell>
                    <TableCell><StatusBadge status={event.status} /></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={<Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()} />}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); router.push(`/events/${event.id}`); }}>
                            <Eye className="mr-2 h-4 w-4" />
                            詳細
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => handleDelete(event.id, e)} className="text-destructive">
                            <Trash2 className="mr-2 h-4 w-4" />
                            キャンセル
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile: Card layout */}
          <div className="mt-4 space-y-3 md:hidden">
            {data.data.map((event) => (
              <Card
                key={event.id}
                className="cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => router.push(`/events/${event.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <p className="font-medium text-sm leading-tight">{event.name}</p>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-4 w-4">
                          <AvatarFallback className="text-[8px]">{event.group_name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-muted-foreground">{event.group_name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{formatDateTime(event.scheduled_at)}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-[10px] h-4 px-1.5">{event.participant_count}名</Badge>
                        {event.budget_per_person && (
                          <span className="text-[10px] text-muted-foreground">{formatCurrency(event.budget_per_person)}/人</span>
                        )}
                      </div>
                    </div>
                    <StatusBadge status={event.status} />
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

function EventListSkeleton() {
  return (
    <div className="mt-4 space-y-2">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-20 hidden md:block" />
          <Skeleton className="h-4 w-12 hidden md:block" />
          <Skeleton className="h-6 w-16" />
        </div>
      ))}
    </div>
  );
}
