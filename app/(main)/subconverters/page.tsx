"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Plus, Settings } from "lucide-react";

const schema = z.object({
  name: z.string().min(1, "名称不能为空"),
  url: z.string().url("请输入有效的 URL"),
  target: z.string().default("clash"),
  emoji: z.boolean().default(true),
  udp: z.boolean().default(true),
  sort: z.boolean().default(false),
});

type FormValues = z.infer<typeof schema>;

const TARGET_OPTIONS = [
  { value: "clash", label: "Clash / Mihomo" },
  { value: "singbox", label: "sing-box" },
  { value: "v2ray", label: "V2Ray" },
  { value: "surge", label: "Surge" },
  { value: "quantumultx", label: "Quantumult X" },
  { value: "loon", label: "Loon" },
  { value: "shadowrocket", label: "Shadowrocket" },
  { value: "mixed", label: "Mixed (原始)" },
];

function SubconverterForm({
  defaultValues,
  onSubmit,
  isLoading,
}: {
  defaultValues?: Partial<FormValues>;
  onSubmit: (data: FormValues) => void;
  isLoading?: boolean;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      url: "",
      target: "clash",
      emoji: true,
      udp: true,
      sort: false,
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>名称</FormLabel>
              <FormControl>
                <Input placeholder="我的转换器" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>服务地址</FormLabel>
              <FormControl>
                <Input placeholder="https://sub.example.com" {...field} />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                subconverter 服务的根地址，不含路径
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="target"
          render={({ field }) => (
            <FormItem>
              <FormLabel>目标格式</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TARGET_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-2">
          {[
            { name: "emoji" as const, label: "启用 Emoji", desc: "在节点名称前添加地区 emoji" },
            { name: "udp" as const, label: "启用 UDP", desc: "开启 UDP 转发支持" },
            { name: "sort" as const, label: "排序节点", desc: "按名称字母顺序排序节点" },
          ].map(({ name, label, desc }) => (
            <FormField
              key={name}
              control={form.control}
              name={name}
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <FormLabel>{label}</FormLabel>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value as boolean} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          ))}
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "保存中..." : "保存"}
        </Button>
      </form>
    </Form>
  );
}

export default function SubconvertersPage() {
  const router = useRouter();
  const { data: subconverters, isLoading } = trpc.subconverters.list.useQuery();
  const [showCreate, setShowCreate] = useState(false);
  const [editItem, setEditItem] = useState<NonNullable<typeof subconverters>[0] | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const createMutation = trpc.subconverters.create.useMutation({
    onSuccess: () => {
      toast.success("转换器已创建");
      setShowCreate(false);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.subconverters.update.useMutation({
    onSuccess: () => {
      toast.success("转换器已更新");
      setEditItem(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.subconverters.delete.useMutation({
    onSuccess: () => {
      toast.success("转换器已删除");
      setDeleteId(null);
      router.refresh();
    },
    onError: (e) => toast.error(e.message),
  });

  function toInput(data: FormValues) {
    return {
      name: data.name,
      url: data.url,
      config: {
        target: data.target,
        emoji: data.emoji,
        udp: data.udp,
        sort: data.sort,
      },
    };
  }

  if (isLoading) {
    return <div className="text-muted-foreground">加载中...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">订阅转换器</h2>
          <p className="text-muted-foreground text-sm">
            配置 subconverter 服务，将节点转换为各客户端格式
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4 mr-2" />
          添加转换器
        </Button>
      </div>

      {subconverters?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Settings className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">暂无转换器配置</p>
          <p className="text-xs text-muted-foreground mt-1">
            不配置转换器时，订阅将返回 Base64 编码的原始 URI 格式
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {subconverters?.map((item) => {
            const config = item.config as Record<string, unknown>;
            const target = TARGET_OPTIONS.find((t) => t.value === config.target);
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 p-4 border rounded-lg bg-card hover:shadow-sm transition-shadow"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{item.name}</span>
                    <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-700">
                      {target?.label ?? config.target as string}
                    </span>
                  </div>
                  <code className="text-xs text-muted-foreground font-mono">{item.url}</code>
                  <div className="flex gap-2 mt-1.5 text-xs text-muted-foreground">
                    {config.emoji && <span>Emoji ✓</span>}
                    {config.udp && <span>UDP ✓</span>}
                    {config.sort && <span>排序 ✓</span>}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setEditItem(item)}>
                      编辑
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setDeleteId(item.id)}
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
            <DialogTitle>添加转换器</DialogTitle>
          </DialogHeader>
          <SubconverterForm
            onSubmit={(data) => createMutation.mutate(toInput(data))}
            isLoading={createMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>编辑转换器</DialogTitle>
          </DialogHeader>
          {editItem && (
            <SubconverterForm
              defaultValues={{
                name: editItem.name,
                url: editItem.url,
                target: (editItem.config as Record<string, unknown>).target as string,
                emoji: (editItem.config as Record<string, unknown>).emoji as boolean,
                udp: (editItem.config as Record<string, unknown>).udp as boolean,
                sort: (editItem.config as Record<string, unknown>).sort as boolean,
              }}
              onSubmit={(data) =>
                updateMutation.mutate({ id: editItem.id, ...toInput(data) })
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
              删除后，已绑定该转换器的用户将改用原始格式订阅。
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
