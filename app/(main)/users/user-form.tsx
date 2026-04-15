"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { TagInput } from "@/components/tag-input";

const schema = z.object({
  name: z.string().min(1, "用户名不能为空"),
  tags: z.array(z.string()).default([]),
  subconverterId: z.string().nullable().default(null),
  enabled: z.boolean().default(true),
});

export type UserFormValues = z.infer<typeof schema>;

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>;
  subconverters: { id: string; name: string }[];
  onSubmit: (data: UserFormValues) => void;
  isLoading?: boolean;
}

const NO_SUBCONVERTER = "__none__";

export function UserForm({
  defaultValues,
  subconverters,
  onSubmit,
  isLoading,
}: UserFormProps) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      tags: [],
      subconverterId: null,
      enabled: true,
      ...defaultValues,
    },
  });

  function handleSubmit(data: UserFormValues) {
    onSubmit(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>用户名</FormLabel>
              <FormControl>
                <Input placeholder="张三" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>节点标签过滤</FormLabel>
              <FormControl>
                <TagInput
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="留空表示订阅所有启用节点"
                />
              </FormControl>
              <p className="text-xs text-muted-foreground">
                只有包含这些标签的节点才会出现在订阅中，留空则订阅所有启用节点
              </p>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="subconverterId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>订阅转换器</FormLabel>
              <Select
                onValueChange={(v) =>
                  field.onChange(v === NO_SUBCONVERTER ? null : v)
                }
                defaultValue={field.value ?? NO_SUBCONVERTER}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="不使用转换器（原始格式）" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={NO_SUBCONVERTER}>不使用转换器</SelectItem>
                  {subconverters.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="enabled"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <FormLabel>启用用户</FormLabel>
                <p className="text-xs text-muted-foreground">禁用后订阅链接将返回 404</p>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? "保存中..." : "保存"}
        </Button>
      </form>
    </Form>
  );
}
