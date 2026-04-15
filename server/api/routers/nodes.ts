import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { nodes } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export const NodeCredentialsSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("ss"),
    method: z.string(),
    password: z.string(),
  }),
  z.object({
    type: z.literal("vmess"),
    uuid: z.string(),
    alterId: z.number().default(0),
    network: z.string().default("tcp"),
    tls: z.boolean().default(false),
    path: z.string().default(""),
    host: z.string().default(""),
  }),
  z.object({
    type: z.literal("vless"),
    uuid: z.string(),
    flow: z.string().default(""),
    network: z.string().default("tcp"),
    tls: z.string().default("none"),
    sni: z.string().default(""),
    fingerprint: z.string().default(""),
    path: z.string().default(""),
    host: z.string().default(""),
  }),
  z.object({
    type: z.literal("trojan"),
    password: z.string(),
    sni: z.string().default(""),
    network: z.string().default("tcp"),
    path: z.string().default(""),
    host: z.string().default(""),
  }),
  z.object({
    type: z.literal("hysteria2"),
    password: z.string(),
    sni: z.string().default(""),
    obfs: z.string().default(""),
    obfsPassword: z.string().default(""),
  }),
]);

const NodeInputSchema = z.object({
  name: z.string().min(1, "节点名称不能为空"),
  type: z.enum(["ss", "vmess", "vless", "trojan", "hysteria2"]),
  server: z.string().min(1, "服务器地址不能为空"),
  port: z.number().int().min(1).max(65535),
  credentials: NodeCredentialsSchema,
  tags: z.array(z.string()).default([]),
  enabled: z.boolean().default(true),
});

export const nodesRouter = createTRPCRouter({
  list: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.select().from(nodes).orderBy(nodes.createdAt);
    return result.map((n) => ({
      ...n,
      tags: JSON.parse(n.tags) as string[],
      credentials: JSON.parse(n.credentials),
    }));
  }),

  create: publicProcedure.input(NodeInputSchema).mutation(async ({ ctx, input }) => {
    const id = randomUUID();
    await ctx.db.insert(nodes).values({
      id,
      name: input.name,
      type: input.type,
      server: input.server,
      port: input.port,
      credentials: JSON.stringify(input.credentials),
      tags: JSON.stringify(input.tags),
      enabled: input.enabled,
    });
    return { id };
  }),

  update: publicProcedure
    .input(NodeInputSchema.extend({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await ctx.db
        .update(nodes)
        .set({
          name: data.name,
          type: data.type,
          server: data.server,
          port: data.port,
          credentials: JSON.stringify(data.credentials),
          tags: JSON.stringify(data.tags),
          enabled: data.enabled,
        })
        .where(eq(nodes.id, id));
    }),

  delete: publicProcedure.input(z.string()).mutation(async ({ ctx, input }) => {
    await ctx.db.delete(nodes).where(eq(nodes.id, input));
  }),

  toggleEnabled: publicProcedure
    .input(z.object({ id: z.string(), enabled: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(nodes)
        .set({ enabled: input.enabled })
        .where(eq(nodes.id, input.id));
    }),
});
