import { Participant } from "@/lib/types";

export const participants: Participant[] = [
  // evt-001 新年会2026
  { id: "prt-001", event_id: "evt-001", member_id: "mbr-001", member_name: "山田 太郎", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  { id: "prt-002", event_id: "evt-001", member_id: "mbr-002", member_name: "鈴木 花子", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  { id: "prt-003", event_id: "evt-001", member_id: "mbr-004", member_name: "高橋 美咲", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-004", event_id: "evt-001", member_id: "mbr-008", member_name: "中村 あかり", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  { id: "prt-005", event_id: "evt-001", member_id: "mbr-013", member_name: "井上 さくら", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-006", event_id: "evt-001", member_id: "mbr-018", member_name: "藤田 雄一", avatar_url: "", status: "不参加", payment_status: "支払い済み" },
  { id: "prt-007", event_id: "evt-001", member_id: "mbr-023", member_name: "石井 結衣", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  // evt-002 花見
  { id: "prt-008", event_id: "evt-002", member_id: "mbr-001", member_name: "山田 太郎", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-009", event_id: "evt-002", member_id: "mbr-002", member_name: "鈴木 花子", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-010", event_id: "evt-002", member_id: "mbr-004", member_name: "高橋 美咲", avatar_url: "", status: "未回答", payment_status: "未払い" },
  // evt-003 送別会
  { id: "prt-011", event_id: "evt-003", member_id: "mbr-003", member_name: "佐藤 健一", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-012", event_id: "evt-003", member_id: "mbr-005", member_name: "伊藤 健太", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-013", event_id: "evt-003", member_id: "mbr-010", member_name: "加藤 翔", avatar_url: "", status: "未回答", payment_status: "未払い" },
  { id: "prt-014", event_id: "evt-003", member_id: "mbr-014", member_name: "木村 拓也", avatar_url: "", status: "参加", payment_status: "未払い" },
  { id: "prt-015", event_id: "evt-003", member_id: "mbr-022", member_name: "橋本 陸", avatar_url: "", status: "不参加", payment_status: "未払い" },
  // evt-004 ランチ
  { id: "prt-016", event_id: "evt-004", member_id: "mbr-003", member_name: "佐藤 健一", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  { id: "prt-017", event_id: "evt-004", member_id: "mbr-005", member_name: "伊藤 健太", avatar_url: "", status: "参加", payment_status: "支払い済み" },
  { id: "prt-018", event_id: "evt-004", member_id: "mbr-014", member_name: "木村 拓也", avatar_url: "", status: "参加", payment_status: "支払い済み" },
];
