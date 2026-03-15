"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Users,
  UserCircle,
  Utensils,
  Wallet,
  Settings,
  LayoutDashboard,
  Search,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

const navCommands = [
  { label: "ダッシュボード", icon: LayoutDashboard, path: "/" },
  { label: "イベント一覧", icon: Calendar, path: "/events" },
  { label: "イベント作成", icon: Calendar, path: "/events/new" },
  { label: "グループ一覧", icon: Users, path: "/groups" },
  { label: "メンバー一覧", icon: UserCircle, path: "/members" },
  { label: "レストラン一覧", icon: Utensils, path: "/venues" },
  { label: "精算一覧", icon: Wallet, path: "/settlements" },
  { label: "設定", icon: Settings, path: "/settings" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      setOpen((prev) => !prev);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const navigateTo = (path: string) => {
    router.push(path);
    setOpen(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="ページを検索..." />
      <CommandList>
        <CommandEmpty>見つかりませんでした</CommandEmpty>
        <CommandGroup heading="ナビゲーション">
          {navCommands.map((cmd) => (
            <CommandItem
              key={cmd.path}
              onSelect={() => navigateTo(cmd.path)}
              className="cursor-pointer"
            >
              <cmd.icon className="mr-2 h-4 w-4" aria-hidden="true" />
              <span>{cmd.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="ヒント">
          <CommandItem disabled>
            <Search className="mr-2 h-4 w-4" aria-hidden="true" />
            <span className="text-muted-foreground">
              Ctrl+K でいつでもこのパレットを開けます
            </span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
