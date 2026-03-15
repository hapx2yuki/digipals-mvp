"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDateTime } from "@/lib/format";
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

  const handleDelete = async (id: string) => {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    toast.success("イベントを削除しました");
    fetchData();
  };

  if (error) return <ErrorState onRetry={fetchData} />;

  return (
    <>
      <PageHeader
        title="イベント一覧"
        description="イベントの管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "イベント一覧" }]}
        actions={<Button onClick={() => router.push("/events/new")}><Plus className="mr-2 h-4 w-4" aria-hidden="true" />新規作成</Button>}
      />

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
          <div className="overflow-x-auto mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>イベント名</TableHead>
                  <TableHead>グループ</TableHead>
                  <TableHead>日時</TableHead>
                  <TableHead className="hidden md:table-cell">場所</TableHead>
                  <TableHead className="hidden md:table-cell">参加者</TableHead>
                  <TableHead>ステータス</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((event) => (
                  <TableRow key={event.id} className="cursor-pointer" onClick={() => router.push(`/events/${event.id}`)}>
                    <TableCell className="font-medium">{event.name}</TableCell>
                    <TableCell>{event.group_name}</TableCell>
                    <TableCell>{formatDateTime(event.scheduled_at)}</TableCell>
                    <TableCell className="hidden md:table-cell">{event.venue_name || "未定"}</TableCell>
                    <TableCell className="hidden md:table-cell">{event.participant_count}名</TableCell>
                    <TableCell><StatusBadge status={event.status} /></TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium h-8 px-3 hover:bg-accent hover:text-accent-foreground" onClick={(e) => e.stopPropagation()}>操作</DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); router.push(`/events/${event.id}`); }}>詳細</DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDelete(event.id); }}>キャンセル</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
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
