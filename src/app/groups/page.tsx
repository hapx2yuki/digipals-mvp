"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate } from "@/lib/format";
import type { Group, ApiListResponse } from "@/lib/types";

const MEMBER_COUNT_OPTIONS = [
  { label: "全て", value: "all" },
  { label: "3〜5人", value: "3-5" },
  { label: "6〜10人", value: "6-10" },
  { label: "11人以上", value: "11+" },
];

export default function GroupListPage() {
  const router = useRouter();
  const [data, setData] = useState<ApiListResponse<Group> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [memberCountFilter, setMemberCountFilter] = useState("all");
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
      if (memberCountFilter !== "all") params.set("member_count", memberCountFilter);
      const res = await fetch(`/api/groups?${params}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedSearch, memberCountFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { setPage(1); }, [debouncedSearch, memberCountFilter]);

  if (error) return <ErrorState onRetry={fetchData} />;

  return (
    <>
      <PageHeader
        title="グループ一覧"
        description="グループの管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "グループ一覧" }]}
      />

      <ListToolbar
        searchPlaceholder="グループ名で検索..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { label: "メンバー数", value: memberCountFilter, options: MEMBER_COUNT_OPTIONS, onChange: setMemberCountFilter },
        ]}
        sortOptions={[
          { label: "グループ名", value: "name" },
          { label: "メンバー数", value: "member_count" },
          { label: "最終イベント", value: "last_event_at" },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderToggle={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
      />

      {loading ? (
        <div className="mt-4 space-y-2">{Array.from({ length: 8 }).map((_, i) => (<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-16" /><Skeleton className="h-4 w-24 hidden md:block" /><Skeleton className="h-6 w-16" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="グループがありません" description="新しいグループを作成しましょう" />
      ) : (
        <>
          {/* Desktop: Table */}
          <div className="overflow-x-auto mt-4 hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>グループ名</TableHead>
                  <TableHead>メンバー数</TableHead>
                  <TableHead>最終イベント</TableHead>
                  <TableHead>イベント数</TableHead>
                  <TableHead>ステータス</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((group) => (
                  <TableRow key={group.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => router.push(`/groups/${group.id}`)}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-xs">{group.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{group.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{group.member_count}名</Badge>
                    </TableCell>
                    <TableCell>{group.last_event_at ? formatDate(group.last_event_at) : <span className="text-muted-foreground">なし</span>}</TableCell>
                    <TableCell>{group.event_count}回</TableCell>
                    <TableCell><StatusBadge status={group.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile: Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {data.data.map((group) => (
              <Card key={group.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => router.push(`/groups/${group.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback>{group.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-0.5">
                        <p className="font-medium text-sm">{group.name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />{group.member_count}名
                          </span>
                          <span className="text-xs text-muted-foreground">{group.event_count}回</span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={group.status} />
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
