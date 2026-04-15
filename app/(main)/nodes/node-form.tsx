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
import { Separator } from "@/components/ui/separator";

const NODE_TYPES = ["ss", "vmess", "vless", "trojan", "hysteria2"] as const;

const schema = z.object({
  name: z.string().min(1, "节点名称不能为空"),
  type: z.enum(NODE_TYPES),
  server: z.string().min(1, "服务器地址不能为空"),
  port: z.coerce.number().int().min(1).max(65535),
  tags: z.array(z.string()).default([]),
  enabled: z.boolean().default(true),
  // SS
  method: z.string().optional(),
  password: z.string().optional(),
  // VMess
  uuid: z.string().optional(),
  alterId: z.coerce.number().optional(),
  network: z.string().optional(),
  tls: z.string().optional(),
  path: z.string().optional(),
  host: z.string().optional(),
  // VLESS
  flow: z.string().optional(),
  sni: z.string().optional(),
  fingerprint: z.string().optional(),
  // Hysteria2
  obfs: z.string().optional(),
  obfsPassword: z.string().optional(),
});

export type NodeFormValues = z.infer<typeof schema>;

interface NodeFormProps {
  defaultValues?: Partial<NodeFormValues>;
  onSubmit: (data: NodeFormValues) => void;
  isLoading?: boolean;
}

export function NodeForm({ defaultValues, onSubmit, isLoading }: NodeFormProps) {
  const form = useForm<NodeFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      type: "ss",
      server: "",
      port: 443,
      tags: [],
      enabled: true,
      method: "aes-256-gcm",
      password: "",
      uuid: "",
      alterId: 0,
      network: "tcp",
      tls: "none",
      path: "",
      host: "",
      flow: "",
      sni: "",
      fingerprint: "",
      obfs: "",
      obfsPassword: "",
      ...defaultValues,
    },
  });

  const type = form.watch("type");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>节点名称</FormLabel>
                <FormControl>
                  <Input placeholder="香港 01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>协议类型</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {NODE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t.toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="server"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>服务器地址</FormLabel>
                <FormControl>
                  <Input placeholder="example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="port"
            render={({ field }) => (
              <FormItem>
                <FormLabel>端口</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="443" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Separator />

        {/* SS credentials */}
        {type === "ss" && (
          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>加密方式</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {["aes-128-gcm", "aes-256-gcm", "chacha20-ietf-poly1305", "2022-blake3-aes-128-gcm", "2022-blake3-aes-256-gcm", "2022-blake3-chacha20-poly1305"].map((m) => (
                        <SelectItem key={m} value={m}>{m}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>密码</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        {/* VMess credentials */}
        {type === "vmess" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="uuid"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>UUID</FormLabel>
                    <FormControl>
                      <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="alterId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>AlterID</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="network"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>传输协议</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["tcp", "ws", "grpc", "h2"].map((n) => (
                          <SelectItem key={n} value={n}>{n}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tls"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TLS</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? "none"}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">无</SelectItem>
                        <SelectItem value="tls">TLS</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="host"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Host</FormLabel>
                    <FormControl><Input placeholder="example.com" {...field} /></FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl><Input placeholder="/" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {/* VLESS credentials */}
        {type === "vless" && (
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="uuid"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>UUID</FormLabel>
                  <FormControl>
                    <Input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="flow"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flow</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? "none"}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">无</SelectItem>
                        <SelectItem value="xtls-rprx-vision">xtls-rprx-vision</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="network"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>传输协议</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? "tcp"}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {["tcp", "ws", "grpc", "h2"].map((n) => (
                          <SelectItem key={n} value={n}>{n}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tls"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>安全</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? "none"}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">无</SelectItem>
                        <SelectItem value="tls">TLS</SelectItem>
                        <SelectItem value="reality">Reality</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="sni"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SNI</FormLabel>
                    <FormControl><Input placeholder="example.com" {...field} /></FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fingerprint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fingerprint</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? ""}>
                      <FormControl><SelectTrigger><SelectValue placeholder="选择..." /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="chrome">chrome</SelectItem>
                        <SelectItem value="firefox">firefox</SelectItem>
                        <SelectItem value="safari">safari</SelectItem>
                        <SelectItem value="random">random</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl><Input placeholder="/" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {/* Trojan credentials */}
        {type === "trojan" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>密码</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sni"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SNI</FormLabel>
                    <FormControl><Input placeholder="example.com" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="network"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>传输协议</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? "tcp"}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        {["tcp", "ws", "grpc"].map((n) => (
                          <SelectItem key={n} value={n}>{n}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="path"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Path</FormLabel>
                    <FormControl><Input placeholder="/" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {/* Hysteria2 credentials */}
        {type === "hysteria2" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>密码</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sni"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SNI</FormLabel>
                    <FormControl><Input placeholder="example.com" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="obfs"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>混淆</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value ?? ""}>
                      <FormControl><SelectTrigger><SelectValue placeholder="无混淆" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">无</SelectItem>
                        <SelectItem value="salamander">salamander</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="obfsPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>混淆密码</FormLabel>
                    <FormControl><Input placeholder="••••••••" {...field} /></FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        <Separator />

        <FormField
          control={form.control}
          name="tags"
          render={({ field }) => (
            <FormItem>
              <FormLabel>标签</FormLabel>
              <FormControl>
                <TagInput value={field.value} onChange={field.onChange} placeholder="输入标签后按 Enter（如：hk, premium）" />
              </FormControl>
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
                <FormLabel>启用节点</FormLabel>
                <p className="text-xs text-muted-foreground">禁用后不会出现在订阅中</p>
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
