"use client";

import { trpc } from "@/lib/trpc/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Server, Users, Settings, Activity } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { data: nodes } = trpc.nodes.list.useQuery();
  const { data: users } = trpc.users.list.useQuery();
  const { data: subconverters } = trpc.subconverters.list.useQuery();

  const enabledNodes = nodes?.filter((n) => n.enabled).length ?? 0;
  const totalNodes = nodes?.length ?? 0;
  const enabledUsers = users?.filter((u) => u.enabled).length ?? 0;
  const totalUsers = users?.length ?? 0;

  const stats = [
    {
      title: "节点",
      value: `${enabledNodes} / ${totalNodes}`,
      desc: "启用 / 总计",
      icon: Server,
      href: "/nodes",
      color: "text-blue-500",
    },
    {
      title: "用户",
      value: `${enabledUsers} / ${totalUsers}`,
      desc: "启用 / 总计",
      icon: Users,
      href: "/users",
      color: "text-green-500",
    },
    {
      title: "转换器",
      value: subconverters?.length ?? 0,
      desc: "已配置",
      icon: Settings,
      href: "/subconverters",
      color: "text-purple-500",
    },
  ];

  // Collect all tags from nodes
  const allTags = Array.from(
    new Set(nodes?.flatMap((n) => n.tags) ?? [])
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">概览</h2>
        <p className="text-muted-foreground">节点订阅管理系统</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map(({ title, value, desc, icon: Icon, href, color }) => (
          <Link key={href} href={href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground mt-1">{desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {allTags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="h-4 w-4" />
              节点标签
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const count = nodes?.filter((n) => n.tags.includes(tag)).length ?? 0;
                return (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-xs font-medium"
                  >
                    {tag}
                    <span className="text-muted-foreground">({count})</span>
                  </span>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
