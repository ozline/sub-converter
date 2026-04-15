"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Server } from "lucide-react";
import { NodeForm, type NodeFormValues } from "./node-form";

type NodeType = "ss" | "vmess" | "vless" | "trojan" | "hysteria2";

const TYPE_COLORS: Record<NodeType, string> = {
  ss: "bg-blue-100 text-blue-700",
  vmess: "bg-purple-100 text-purple-700",
  vless: "bg-indigo-100 text-indigo-700",
  trojan: "bg-orange-100 text-orange-700",
  hysteria2: "bg-pink-100 text-pink-700",
};

function formValuesToInput(data: NodeFormValues) {
  let credentials: Record<string, unknown> = {};

  switch (data.type) {
    case "ss":
      credentials = { type: "ss", method: data.method ?? "aes-256-gcm", password: data.password ?? "" };
      break;
    case "vmess":
      credentials = {
        type: "vmess",
        uuid: data.uuid ?? "",
        alterId: data.alterId ?? 0,
        network: data.network ?? "tcp",
        tls: data.tls === "tls",
        path: data.path ?? "",
        host: data.host ?? "",
      };
      break;
    case "vless":
      credentials = {
        type: "vless",
        uuid: data.uuid ?? "",
        flow: data.flow === "none" ? "" : (data.flow ?? ""),
        network: data.network ?? "tcp",
        tls: data.tls ?? "none",
        sni: data.sni ?? "",
        fingerprint: data.fingerprint ?? "",
        path: data.path ?? "",
        host: data.host ?? "",
      };
      break;
    case "trojan":
      credentials = {
        type: "trojan",
        password: data.password ?? "",
        sni: data.sni ?? "",
        network: data.network ?? "tcp",
        path: data.path ?? "",
        host: data.host ?? "",
      };
      break;
    case "hysteria2":
      credentials = {
        type: "hysteria2",
        password: data.password ?? "",
        sni: data.sni ?? "",
        obfs: data.obfs === "none" ? "" : (data.obfs ?? ""),
        obfsPassword: data.obfsPassword ?? "",
      };
      break;
  }

  return {
    name: data.name,
    type: data.type,
    server: data.server,
    port: data.port,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    credentials: credentials as any,
    tags: data.tags,
    enabled: data.enabled,
  };
}

export default function NodesPage() {
  const router = useRouter();
  const { data: nodes, isLoading } = trpc.nodes.list.useQuery();
  const [showCreate, setShowCreate] = useState(false);
  const [editNode, setEditNode] = useState<(typeof nodes)[0] | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = trpc.nodes.create.useMutation({
    onSuccess: () => {
      toast.success("节点已创建");
      setShowCreate(false);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.nodes.update.useMutation({
    onSuccess: () => {
      toast.success("节点已更新");
      setEditNode(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.nodes.delete.useMutation({
    onSuccess: () => {
      toast.success("节点已删除");
      setDeleteId(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = trpc.nodes.toggleEnabled.useMutation({
    onSuccess: () => router.refresh(),
    onError: (e) => toast.error(e.message),
  });

  function getEditDefaults(node: NonNullable<typeof nodes>[0]): Partial<NodeFormValues> {
    const creds = node.credentials as Record<string, unknown>;
    return {
      name: node.name,
      type: node.type as NodeFormValues["type"],
      server: node.server,
      port: node.port,
      tags: node.tags,
      enabled: node.enabled,
      method: (creds.method as string) ?? "aes-256-gcm",
      password: (creds.password as string) ?? "",
      uuid: (creds.uuid as string) ?? "",
      alterId: (creds.alterId as number) ?? 0,
      network: (creds.network as string) ?? "tcp",
      tls: creds.tls === true ? "tls" : (creds.tls as string) ?? "none",
      path: (creds.path as string) ?? "",
      host: (creds.host as string) ?? "",
      flow: (creds.flow as string) ?? "",
      sni: (creds.sni as string) ?? "",
      fingerprint: (creds.fingerprint as string) ?? "",
      obfs: (creds.obfs as string) ?? "",
      obfsPassword: (creds.obfsPassword as string) ?? "",
    };
  }

  if (isLoading) {
    return <div className="text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">节点管理</h2>
          <p className="text-muted-foreground text-sm">共 {nodes?.length ?? 0} 个节点</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          添加节点
        </Button>
      </div>

      {nodes?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Server className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无节点，点击右上角添加</p>
        </div>
      ) : (
        <div className="space-y-2">
          {nodes?.map((node) => (
            <div
              key={node.id}
              className="flex items-center gap-4 p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
            >
              <Switch
                checked={node.enabled}
                onCheckedChange={(enabled) =>
                  toggleMutation.mutate({ id: node.id, enabled })
                }
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium truncate">{node.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs font-mono font-medium ${
                      TYPE_COLORS[node.type as NodeType] ?? "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {node.type.toUpperCase()}
                  </span>
                  {!node.enabled && (
                    <span className="text-xs text-muted-foreground">(禁用)</span>
                  )}
                </div>
                <div className="text-sm text-muted-foreground font-mono">
                  {node.server}:{node.port}
                </div>
                {node.tags.length > 0 && (
                  <div className="flex gap-1 mt-1.5 flex-wrap">
                    {node.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setEditNode(node)}>
                    编辑
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => setDeleteId(node.id)}
                  >
                    删除
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>添加节点</DialogTitle>
          </DialogHeader>
          <NodeForm
            onSubmit={(data) => createMutation.mutate(formValuesToInput(data))}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editNode} onOpenChange={(o) => !o && setEditNode(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑节点</DialogTitle>
          </DialogHeader>
          {editNode && (
            <NodeForm
              defaultValues={getEditDefaults(editNode)}
              onSubmit={(data) =>
                updateMutation.mutate({ id: editNode.id, ...formValuesToInput(data) })
              }
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              此操作不可撤销，节点将被永久删除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
            >
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
