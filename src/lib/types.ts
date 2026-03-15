// ツナガル MVP - Type Definitions

export interface Event {
  id: string;
  name: string;
  group_id: string;
  group_name: string;
  venue_id: string | null;
  venue_name: string | null;
  scheduled_at: string;
  status: EventStatus;
  budget_per_person: number | null;
  participant_count: number;
  memo: string;
  created_at: string;
  updated_at: string;
}

export type EventStatus = "計画中" | "調整中" | "確定" | "完了" | "キャンセル";

export interface Group {
  id: string;
  name: string;
  description: string;
  member_count: number;
  event_count: number;
  last_event_at: string | null;
  status: GroupStatus;
  created_at: string;
}

export type GroupStatus = "アクティブ" | "休止中" | "アーカイブ";

export interface Member {
  id: string;
  name: string;
  email: string;
  avatar_url: string;
  group_ids: string[];
  group_names: string[];
  attendance_rate: number;
  total_paid: number;
  event_count: number;
  last_attended_at: string | null;
  created_at: string;
}

export interface Venue {
  id: string;
  name: string;
  category: VenueCategory;
  area: string;
  address: string;
  phone: string;
  price_range: string;
  rating: number;
  usage_count: number;
  tabelog_url: string;
  created_at: string;
}

export type VenueCategory = "居酒屋" | "イタリアン" | "和食" | "中華" | "カフェ" | "フレンチ" | "焼肉" | "寿司" | "その他";

export interface Coordination {
  id: string;
  event_id: string;
  event_name: string;
  action_type: CoordinationType;
  result: string;
  ai_suggestion: string;
  created_at: string;
}

export type CoordinationType = "日程提案" | "場所提案" | "予約確認" | "リマインド" | "精算通知";

export interface Settlement {
  id: string;
  event_id: string;
  event_name: string;
  group_name: string;
  total_amount: number;
  per_person: number;
  participant_count: number;
  status: SettlementStatus;
  settled_at: string | null;
  created_at: string;
}

export type SettlementStatus = "未精算" | "精算中" | "精算済み";

export interface Participant {
  id: string;
  event_id: string;
  member_id: string;
  member_name: string;
  avatar_url: string;
  status: ParticipantStatus;
  payment_status: PaymentStatus;
}

export type ParticipantStatus = "参加" | "不参加" | "未回答";
export type PaymentStatus = "支払い済み" | "未払い";

export interface ActivityItem {
  id: string;
  timestamp: string;
  action: string;
  group_name: string;
  event_name: string;
}

export interface DashboardStats {
  events_this_month: number;
  events_trend: number;
  active_groups: number;
  groups_trend: number;
  coordination_success_rate: number;
  rate_trend: number;
  total_settlement: number;
  settlement_this_month: number;
}

export interface TimeseriesData {
  date: string;
  count: number;
}

export interface CategoryData {
  name: string;
  value: number;
}

// API Response Types
export interface ApiListResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface ApiSingleResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
