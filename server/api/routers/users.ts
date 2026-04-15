import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { users } from "@/server/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { randomBytes } from "crypto";

const UserInputSchema = z.object({
  name: z.string().min(1, "用户名不能为空"),
  tags: z.array(z.string()).default([]),
  subconverterId: z.string().nullable().default(null),
  enabled: z.boolean().default(true),
});

export const usersRouter = createTRPCRouter({
  list: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.select().from(users).orderBy(users.createdAt);
    return result.map((u) => ({
      ...u,
      tags: JSON.parse(u.tags) as string[],
    }));
  }),

  create: publicProcedure
    .input(UserInputSchema)
    .mutation(async ({ ctx, input }) => {
      const id = randomUUID();
      const token = randomBytes(16).toString("hex");
      await ctx.db.insert(users).values({
        id,
        name: input.name,
        token,
        tags: JSON.stringify(input.tags),
        subconverterId: input.subconverterId,
        enabled: input.enabled,
      });
      return { id, token };
    }),

  update: publicProcedure
    .input(UserInputSchema.extend({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;
      await ctx.db
        .update(users)
        .set({
          name: data.name,
          tags: JSON.stringify(data.tags),
          subconverterId: data.subconverterId,
          enabled: data.enabled,
        })
        .where(eq(users.id, id));
    }),

  regenerateToken: publicProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      const token = randomBytes(16).toString("hex");
      await ctx.db
        .update(users)
        .set({ token })
        .where(eq(users.id, input));
      return { token };
    }),

  delete: publicProcedure
    .input(z.string())
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(users).where(eq(users.id, input));
    }),

  toggleEnabled: publicProcedure
    .input(z.object({ id: z.string(), enabled: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .update(users)
        .set({ enabled: input.enabled })
        .where(eq(users.id, input.id));
    }),
});
