import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { subconverters } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

const SubconverterInputSchema = z.object({
  name: z.string().min(1, "转换器名称不能为空"),
  url: z.string().url("请输入有效的 URL"),
  config: z
    .object({
      target: z.string().default("clash"),
      emoji: z.boolean().default(true),
      udp: z.boolean().default(true),
      sort: z.boolean().default(false),
    })
    .default({ target: "clash", emoji: true, udp: true, sort: false }),
});

export const subconvertersRouter = createTRPCRouter({
  list: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db
      .select()
      .from(subconverters)
      .orderBy(subconverters.createdAt);
    return result.map((s) => ({
      ...s,
      config: JSON.parse(s.config),
    }));
  }),

  create: publicProcedure
    .input(SubconverterInputSchema)
    .mutation(async ({ ctx, input }) => {
      const id = randomUUID();
      await ctx.db.insert(subconverters).values({
        id,
        name: input.name,
        url: input.url,
        config: JSON.stringify(input.config),
      });
      return { id };
    }),

  update: publicProcedure
    .input(SubconverterInputSchema.extend({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await ctx.db
        .update(subconverters)
        .set({
          name: data.name,
          url: data.url,
          config: JSON.stringify(data.config),
        })
        .where(eq(subconverters.id, id));
    }),

  delete: publicProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(subconverters)
        .where(eq(subconverters.id, input));
    }),
});
