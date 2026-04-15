"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Server, Users, Settings, Download, LayoutDashboard } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "概览", icon: LayoutDashboard },
  { href: "/nodes", label: "节点管理", icon: Server },
  { href: "/users", label: "用户管理", icon: Users },
  { href: "/subconverters", label: "转换器", icon: Settings },
  { href: "/export", label: "订阅导出", icon: Download },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r bg-muted/10 flex flex-col">
      <div className="px-6 py-5 border-b">
        <h1 className="text-lg font-bold tracking-tight">Sub-Converter</h1>
        <p className="text-xs text-muted-foreground mt-0.5">节点订阅管理</p>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="px-6 py-4 border-t">
        <p className="text-xs text-muted-foreground">v0.1.0</p>
      </div>
    </aside>
  );
}
