"use client";

import { Badge } from "@/components/ui/badge";

type StatusType = string;

const statusVariantMap: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  // Event statuses
  "計画中": "outline",
  "調整中": "secondary",
  "確定": "default",
  "完了": "default",
  "キャンセル": "destructive",
  // Group statuses
  "アクティブ": "default",
  "休止中": "outline",
  "アーカイブ": "secondary",
  // Settlement statuses
  "未精算": "destructive",
  "精算中": "secondary",
  "精算済み": "default",
  // Participant statuses
  "参加": "default",
  "不参加": "destructive",
  "未回答": "outline",
  // Payment statuses
  "支払い済み": "default",
  "未払い": "destructive",
};

export function StatusBadge({ status }: { status: StatusType }) {
  const variant = statusVariantMap[status] || "secondary";

  // 「完了」and 「精算済み」get a green-tinted custom style
  if (status === "完了" || status === "精算済み" || status === "アクティブ" || status === "参加" || status === "支払い済み") {
    return (
      <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-emerald-200">
        {status}
      </Badge>
    );
  }

  return <Badge variant={variant}>{status}</Badge>;
}
