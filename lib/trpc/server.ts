import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { appRouter } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc";
import { cache } from "react";

export const createCaller = createCallerFactory(appRouter);

export const createServerClient = cache(async () => {
  const ctx = await createTRPCContext();
  return createCaller(ctx);
});
