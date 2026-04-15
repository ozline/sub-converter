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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MoreHorizontal, Plus, Users, Copy, RefreshCw } from "lucide-react";
import { UserForm, type UserFormValues } from "./user-form";

export default function UsersPage() {
  const router = useRouter();
  const { data: users, isLoading } = trpc.users.list.useQuery();
  const { data: subconverters } = trpc.subconverters.list.useQuery();
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<NonNullable<typeof users>[0] | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = trpc.users.create.useMutation({
    onSuccess: () => {
      toast.success("用户已创建");
      setShowCreate(false);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.users.update.useMutation({
    onSuccess: () => {
      toast.success("用户已更新");
      setEditUser(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.users.delete.useMutation({
    onSuccess: () => {
      toast.success("用户已删除");
      setDeleteId(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const toggleMutation = trpc.users.toggleEnabled.useMutation({
    onSuccess: () => router.refresh(),
    onError: (e) => toast.error(e.message),
  });

  const regenerateTokenMutation = trpc.users.regenerateToken.useMutation({
    onSuccess: () => {
      toast.success("订阅 Token 已重新生成");
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  function copySubUrl(token: string) {
    const url = `${window.location.origin}/api/sub/${token}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("订阅链接已复制");
    });
  }

  const subconverterList = subconverters?.map((s) => ({ id: s.id, name: s.name })) ?? [];

  if (isLoading) {
    return <div className="text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">用户管理</h2>
          <p className="text-muted-foreground text-sm">共 {users?.length ?? 0} 个用户</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          添加用户
        </Button>
      </div>

      {users?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无用户，点击右上角添加</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users?.map((user) => {
            const sub = subconverters?.find((s) => s.id === user.subconverterId);
            return (
              <div
                key={user.id}
                className="flex items-center gap-4 p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
              >
                <Switch
                  checked={user.enabled}
                  onCheckedChange={(enabled) =>
                    toggleMutation.mutate({ id: user.id, enabled })
                  }
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{user.name}</span>
                    {!user.enabled && (
                      <span className="text-xs text-muted-foreground">(禁用)</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded truncate max-w-xs">
                      {user.token}
                    </code>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copySubUrl(user.token)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>复制订阅链接</TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {user.tags.length > 0 ? (
                      user.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-xs text-muted-foreground">所有节点</span>
                    )}
                    {sub && (
                      <Badge variant="outline" className="text-xs">
                        转换器: {sub.name}
                      </Badge>
                    )}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditUser(user)}>
                      编辑
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => copySubUrl(user.token)}>
                      <Copy className="h-3 w-3 mr-2" />
                      复制订阅链接
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => regenerateTokenMutation.mutate(user.id)}
                    >
                      <RefreshCw className="h-3 w-3 mr-2" />
                      重新生成 Token
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteId(user.id)}
                    >
                      删除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>添加用户</DialogTitle>
          </DialogHeader>
          <UserForm
            subconverters={subconverterList}
            onSubmit={(data) => createMutation.mutate(data)}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editUser} onOpenChange={(o) => !o && setEditUser(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>编辑用户</DialogTitle>
          </DialogHeader>
          {editUser && (
            <UserForm
              defaultValues={{
                name: editUser.name,
                tags: editUser.tags,
                subconverterId: editUser.subconverterId,
                enabled: editUser.enabled,
              }}
              subconverters={subconverterList}
              onSubmit={(data) =>
                updateMutation.mutate({ id: editUser.id, ...data })
              }
              isLoading={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              此操作不可撤销，用户及其订阅链接将被永久删除。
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
