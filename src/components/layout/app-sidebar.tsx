"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Users,
  UserCircle,
  Utensils,
  Wallet,
  Settings,
  LogOut,
  ChevronRight,
  Search,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { PRODUCT_NAME } from "@/lib/constants";

const mainNavItems = [
  { label: "ダッシュボード", icon: LayoutDashboard, path: "/" },
  { label: "イベント", icon: Calendar, path: "/events" },
];

const manageNavItems = [
  { label: "グループ", icon: Users, path: "/groups" },
  { label: "メンバー", icon: UserCircle, path: "/members" },
  { label: "レストラン", icon: Utensils, path: "/venues" },
];

const financeNavItems = [
  { label: "精算", icon: Wallet, path: "/settlements" },
];

const systemNavItems = [
  { label: "設定", icon: Settings, path: "/settings" },
];

export function AppSidebar() {
  const pathname = usePathname();

  const isActive = (path: string) =>
    path === "/" ? pathname === "/" : pathname.startsWith(path);

  const renderNavItem = (item: { label: string; icon: React.ElementType; path: string }) => (
    <SidebarMenuItem key={item.path}>
      <SidebarMenuButton isActive={isActive(item.path)} render={<Link href={item.path} />}>
        <item.icon className="h-4 w-4" aria-hidden="true" />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
            ツ
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-tight">{PRODUCT_NAME}</span>
            <span className="text-[10px] text-muted-foreground leading-tight">
              AI社交調整管理
            </span>
          </div>
        </div>
      </SidebarHeader>

      <Separator className="mx-4" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>メイン</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{mainNavItems.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Collapsible defaultOpen className="group/collapsible">
          <SidebarGroup>
            <CollapsibleTrigger render={<SidebarGroupLabel className="cursor-pointer" />}>
              管理
              <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu>{manageNavItems.map(renderNavItem)}</SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>

        <SidebarGroup>
          <SidebarGroupLabel>会計</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{financeNavItems.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>システム</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{systemNavItems.map(renderNavItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-2 py-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton className="w-full" />}>
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">管</AvatarFallback>
                </Avatar>
                <div className="flex flex-col text-left text-xs leading-tight">
                  <span className="font-medium">管理者</span>
                  <span className="text-muted-foreground">admin@tsunagaru.jp</span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuItem onClick={() => { /* ログアウト処理 */ }}>
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                  ログアウト
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
