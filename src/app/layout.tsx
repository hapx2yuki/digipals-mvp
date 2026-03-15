import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CommandPalette } from "@/components/shared/command-palette";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ツナガル",
  description: "AI社交調整管理ダッシュボード",
  openGraph: {
    title: "ツナガル",
    description: "AI社交調整管理ダッシュボード",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TooltipProvider>
          <SidebarProvider>
            <AppSidebar />
            <SidebarInset className="min-h-svh flex-1 min-w-0">
              <div className="bg-amber-50 border-b border-amber-200 px-4 py-1.5 text-center text-xs text-amber-700 flex items-center justify-center gap-2">
                <span>デモ版です — 実際のデータではありません</span>
                <span className="text-amber-500">|</span>
                <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-amber-100 px-1.5 font-mono text-[10px] font-medium text-amber-700 border-amber-300">
                  <span className="text-xs">⌘</span>K
                </kbd>
                <span className="text-amber-600 text-[10px]">で検索</span>
              </div>
              <main className="flex-1 p-4 md:p-6">{children}</main>
            </SidebarInset>
          </SidebarProvider>
        </TooltipProvider>
        <CommandPalette />
        <Toaster />
      </body>
    </html>
  );
}
