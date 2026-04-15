import { createTRPCRouter } from "@/server/api/trpc";
import { nodesRouter } from "@/server/api/routers/nodes";
import { usersRouter } from "@/server/api/routers/users";
import { subconvertersRouter } from "@/server/api/routers/subconverters";
import { exportRouter } from "@/server/api/routers/export";

export const appRouter = createTRPCRouter({
  nodes: nodesRouter,
  users: usersRouter,
  subconverters: subconvertersRouter,
  export: exportRouter,
});

export type AppRouter = typeof appRouter;
