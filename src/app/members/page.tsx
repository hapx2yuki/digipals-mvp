"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { DataPagination } from "@/components/shared/data-pagination";
import { ErrorState } from "@/components/shared/error-state";
import { EmptyState } from "@/components/shared/empty-state";
import { useDebounce } from "@/hooks/use-debounce";
import { formatDate, formatPercent } from "@/lib/format";
import type { Member, ApiListResponse } from "@/lib/types";

export default function MemberListPage() {
  const router = useRouter();
  const [data, setData] = useState<ApiListResponse<Member> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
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
      const res = await fetch(`/api/members?${params}`);
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortOrder, debouncedSearch]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { setPage(1); }, [debouncedSearch]);

  if (error) return <ErrorState onRetry={fetchData} />;

  return (
    <>
      <PageHeader
        title="メンバー一覧"
        description="メンバーの管理と検索ができます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "メンバー一覧" }]}
      />

      <ListToolbar
        searchPlaceholder="メンバー名で検索..."
        searchValue={search}
        onSearchChange={setSearch}
        sortOptions={[
          { label: "名前", value: "name" },
          { label: "参加率", value: "attendance_rate" },
          { label: "イベント数", value: "event_count" },
        ]}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderToggle={() => setSortOrder((o) => (o === "asc" ? "desc" : "asc"))}
      />

      {loading ? (
        <div className="mt-4 space-y-2">{Array.from({ length: 10 }).map((_, i) => (<div key={i} className="flex items-center gap-4 p-3"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16 hidden md:block" /><Skeleton className="h-4 w-12" /></div>))}</div>
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="メンバーがいません" description="メンバーを追加しましょう" />
      ) : (
        <>
          {/* Desktop: Table */}
          <div className="overflow-x-auto mt-4 hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名前</TableHead>
                  <TableHead>所属グループ</TableHead>
                  <TableHead>参加イベント数</TableHead>
                  <TableHead>参加率</TableHead>
                  <TableHead>最終参加</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((member) => (
                  <TableRow key={member.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => router.push(`/members/${member.id}`)}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{member.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {member.group_names.slice(0, 2).map((g) => (
                          <Badge key={g} variant="outline" className="text-[10px] px-1.5 py-0 h-5 font-normal">
                            {g}
                          </Badge>
                        ))}
                        {member.group_names.length > 2 && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 font-normal">
                            +{member.group_names.length - 2}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{member.event_count}回</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={member.attendance_rate * 100} className="h-1.5 w-16" />
                        <span className="text-sm">{formatPercent(member.attendance_rate)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{member.last_attended_at ? formatDate(member.last_attended_at) : <span className="text-muted-foreground">なし</span>}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile: Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {data.data.map((member) => (
              <Card key={member.id} className="cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => router.push(`/members/${member.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="font-medium text-sm">{member.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{member.event_count}回参加</span>
                        <span>{formatPercent(member.attendance_rate)}</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {member.group_names.map((g) => (
                          <Badge key={g} variant="outline" className="text-[9px] px-1 py-0 h-4 font-normal">
                            {g}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Progress value={member.attendance_rate * 100} className="h-1.5 w-10" />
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
