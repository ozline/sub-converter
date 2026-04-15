"use client";

import { trpc } from "@/lib/trpc/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Copy, Download, ExternalLink, QrCode } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ExportPage() {
  const { data: users } = trpc.users.list.useQuery();
  const { data: subconverters } = trpc.subconverters.list.useQuery();
  const [qrUser, setQrUser] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState("");

  function getSubUrl(token: string) {
    return `${window.location.origin}/api/sub/${token}`;
  }

  function copyUrl(token: string) {
    navigator.clipboard.writeText(getSubUrl(token)).then(() => {
      toast.success("订阅链接已复制到剪贴板");
    });
  }

  function showQr(token: string, userName: string) {
    setQrUrl(getSubUrl(token));
    setQrUser(userName);
  }

  const enabledUsers = users?.filter((u) => u.enabled) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">订阅导出</h2>
        <p className="text-muted-foreground text-sm">
          为每个用户生成订阅链接，可直接导入到代理客户端
        </p>
      </div>

      {enabledUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Download className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无启用的用户</p>
          <p className="text-xs text-muted-foreground mt-1">请先在用户管理中添加并启用用户</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {enabledUsers.map((user) => {
            const sub = subconverters?.find((s) => s.id === user.subconverterId);
            const config = sub?.config as Record<string, unknown> | undefined;
            const subUrl = typeof window !== "undefined" ? getSubUrl(user.token) : "";

            return (
              <Card key={user.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-base">{user.name}</span>
                    <div className="flex gap-1">
                      {user.tags.length > 0
                        ? user.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))
                        : <span className="text-xs text-muted-foreground">所有节点</span>}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {sub && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>转换器:</span>
                      <Badge variant="outline" className="text-xs">
                        {sub.name} ({config?.target as string})
                      </Badge>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 p-2 bg-muted rounded-md">
                    <code className="text-xs flex-1 truncate font-mono">{subUrl}</code>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => copyUrl(user.token)}
                    >
                      <Copy className="h-3 w-3 mr-1.5" />
                      复制链接
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => showQr(user.token, user.name)}
                    >
                      <QrCode className="h-3 w-3 mr-1.5" />
                      二维码
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(subUrl, "_blank")}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* QR Code Dialog */}
      <Dialog open={!!qrUser} onOpenChange={(o) => !o && setQrUser(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{qrUser} 的订阅二维码</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrUrl)}`}
              alt="订阅二维码"
              className="w-48 h-48 rounded-lg border"
            />
            <code className="text-xs text-muted-foreground break-all text-center">{qrUrl}</code>
            <Button variant="outline" size="sm" onClick={() => {
              navigator.clipboard.writeText(qrUrl).then(() => toast.success("链接已复制"));
            }}>
              <Copy className="h-3 w-3 mr-1.5" />
              复制链接
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
