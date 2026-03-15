"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { toast } from "sonner";
import { groups } from "@/lib/data/groups";

interface EventFormData {
  name: string;
  group_id: string;
  scheduled_at: string;
  venue_name?: string;
  budget_per_person?: number;
  memo?: string;
}

const eventSchema = z.object({
  name: z.string().min(2, "イベント名は2文字以上で入力してください").max(100, "イベント名は100文字以内で入力してください"),
  group_id: z.string().min(1, "グループを選択してください"),
  scheduled_at: z.string().min(1, "日時を入力してください"),
  venue_name: z.string().optional(),
  budget_per_person: z.number().min(0, "予算は0以上で入力してください").optional(),
  memo: z.string().max(500, "メモは500文字以内で入力してください").optional(),
});

export default function EventCreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [loadError] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: { name: "", group_id: "", scheduled_at: "", venue_name: "", memo: "" },
  });

  const groupId = watch("group_id");

  const onSubmit = async (data: EventFormData) => {
    setSubmitting(true);
    try {
      const group = groups.find((g) => g.id === data.group_id);
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, group_name: group?.name || "" }),
      });
      if (!res.ok) throw new Error();
      toast.success("イベントを作成しました");
      router.push("/events");
    } catch {
      toast.error("イベントの作成に失敗しました");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) return <ErrorState message="データの読み込みに失敗しました" onRetry={() => window.location.reload()} />;

  return (
    <>
      <PageHeader
        title="イベント作成"
        description="新しいイベントを作成します"
        breadcrumbs={[
          { label: "ダッシュボード", href: "/" },
          { label: "イベント一覧", href: "/events" },
          { label: "新規作成" },
        ]}
      />

      <Card className="max-w-2xl">
        <CardHeader><CardTitle className="text-base">イベント情報</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">イベント名 <span className="text-destructive">*</span></Label>
              <Input id="name" placeholder="例: 新年会2026" {...register("name")} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>グループ <span className="text-destructive">*</span></Label>
              <Select value={groupId || ""} onValueChange={(v) => setValue("group_id", v ?? "", { shouldValidate: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="グループを選択" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.group_id && <p className="text-sm text-destructive">{errors.group_id.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduled_at">候補日時 <span className="text-destructive">*</span></Label>
              <Input id="scheduled_at" type="datetime-local" {...register("scheduled_at")} />
              {errors.scheduled_at && <p className="text-sm text-destructive">{errors.scheduled_at.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="venue_name">場所（任意）</Label>
              <Input id="venue_name" placeholder="例: 鳥貴族 渋谷店" {...register("venue_name")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget_per_person">予算/人（任意）</Label>
              <div className="flex items-center gap-2">
                <Input id="budget_per_person" type="number" placeholder="3000" {...register("budget_per_person")} />
                <span className="text-sm text-muted-foreground shrink-0">円</span>
              </div>
              {errors.budget_per_person && <p className="text-sm text-destructive">{errors.budget_per_person.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="memo">メモ（任意）</Label>
              <Textarea id="memo" placeholder="補足情報を入力..." {...register("memo")} />
              {errors.memo && <p className="text-sm text-destructive">{errors.memo.message}</p>}
            </div>

            <div className="flex gap-3 pt-4">
              <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <Button type="button" disabled={submitting} onClick={() => setConfirmOpen(true)}>
                  {submitting && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
                  作成
                </Button>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>イベントを作成しますか？</AlertDialogTitle>
                    <AlertDialogDescription>入力内容を確認してください。作成後に編集も可能です。</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>キャンセル</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSubmit(onSubmit)}>作成する</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button type="button" variant="outline" onClick={() => router.push("/events")}>キャンセル</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
