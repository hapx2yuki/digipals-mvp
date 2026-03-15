"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { toast } from "sonner";

const settingsSchema = z.object({
  service_name: z.string().min(1, "サービス名を入力してください"),
  timezone: z.string().min(1, "タイムゾーンを選択してください"),
  notifications: z.boolean(),
  line_bot_token: z.string().optional(),
  tabelog_api_key: z.string().optional(),
});

type SettingsFormData = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const [loading] = useState(false);
  const [loadError] = useState(false);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SettingsFormData>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      service_name: "ツナガル",
      timezone: "Asia/Tokyo",
      notifications: true,
      line_bot_token: "",
      tabelog_api_key: "",
    },
  });

  const timezone = watch("timezone");
  const notifications = watch("notifications");

  const onSubmit = async () => {
    setSaving(true);
    // Simulate save
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSaving(false);
    toast.success("設定を保存しました");
  };

  if (loading) return <SettingsSkeleton />;
  if (loadError) return <ErrorState message="設定の読み込みに失敗しました" onRetry={() => window.location.reload()} />;

  return (
    <>
      <PageHeader
        title="設定"
        description="アプリケーションの設定を変更できます"
        breadcrumbs={[{ label: "ダッシュボード", href: "/" }, { label: "設定" }]}
      />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader><CardTitle className="text-base">一般設定</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service_name">サービス名</Label>
              <Input id="service_name" {...register("service_name")} />
              {errors.service_name && <p className="text-sm text-destructive">{errors.service_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>タイムゾーン</Label>
              <Select value={timezone} onValueChange={(v) => v && setValue("timezone", v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Asia/Tokyo">Asia/Tokyo (JST)</SelectItem>
                  <SelectItem value="UTC">UTC</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>通知</Label>
                <p className="text-sm text-muted-foreground">イベント通知を受け取る</p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={(checked) => setValue("notifications", checked)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">API連携</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="line_bot_token">LINE Bot Token</Label>
              <Input id="line_bot_token" type="password" placeholder="トークンを入力..." {...register("line_bot_token")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tabelog_api_key">食べログ API Key</Label>
              <Input id="tabelog_api_key" type="password" placeholder="APIキーを入力..." {...register("tabelog_api_key")} />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          {saving && <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
          保存
        </Button>
      </form>
    </>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div className="space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-8 w-48" /></div>
      <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent className="space-y-4">{Array.from({length:3}).map((_,i)=>(<Skeleton key={i} className="h-10 w-full" />))}</CardContent></Card>
      <Card><CardHeader><Skeleton className="h-4 w-24" /></CardHeader><CardContent className="space-y-4">{Array.from({length:2}).map((_,i)=>(<Skeleton key={i} className="h-10 w-full" />))}</CardContent></Card>
    </div>
  );
}
