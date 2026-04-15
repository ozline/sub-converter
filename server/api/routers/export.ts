import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";
import { nodes, users, subconverters } from "@/server/db/schema";
import { eq } from "drizzle-orm";

// Convert a node to raw URI format
function nodeToUri(node: {
  type: string;
  name: string;
  server: string;
  port: number;
  credentials: Record<string, unknown>;
}): string {
  const creds = node.credentials;
  const name = encodeURIComponent(node.name);

  switch (node.type) {
    case "ss": {
      const method = creds.method as string;
      const password = creds.password as string;
      const userinfo = btoa(`${method}:${password}`);
      return `ss://${userinfo}@${node.server}:${node.port}#${name}`;
    }
    case "vmess": {
      const config = {
        v: "2",
        ps: node.name,
        add: node.server,
        port: String(node.port),
        id: creds.uuid,
        aid: String(creds.alterId ?? 0),
        net: creds.network ?? "tcp",
        type: "none",
        host: creds.host ?? "",
        path: creds.path ?? "",
        tls: creds.tls ? "tls" : "",
      };
      return `vmess://${btoa(JSON.stringify(config))}`;
    }
    case "vless": {
      const params = new URLSearchParams();
      if (creds.flow) params.set("flow", creds.flow as string);
      if (creds.network) params.set("type", creds.network as string);
      if (creds.tls && creds.tls !== "none") params.set("security", creds.tls as string);
      if (creds.sni) params.set("sni", creds.sni as string);
      if (creds.fingerprint) params.set("fp", creds.fingerprint as string);
      if (creds.path) params.set("path", creds.path as string);
      if (creds.host) params.set("host", creds.host as string);
      return `vless://${creds.uuid}@${node.server}:${node.port}?${params.toString()}#${name}`;
    }
    case "trojan": {
      const params = new URLSearchParams();
      if (creds.sni) params.set("sni", creds.sni as string);
      if (creds.network && creds.network !== "tcp") params.set("type", creds.network as string);
      if (creds.path) params.set("path", creds.path as string);
      if (creds.host) params.set("host", creds.host as string);
      return `trojan://${creds.password}@${node.server}:${node.port}?${params.toString()}#${name}`;
    }
    case "hysteria2": {
      const params = new URLSearchParams();
      if (creds.sni) params.set("sni", creds.sni as string);
      if (creds.obfs) params.set("obfs", creds.obfs as string);
      if (creds.obfsPassword) params.set("obfs-password", creds.obfsPassword as string);
      return `hysteria2://${creds.password}@${node.server}:${node.port}?${params.toString()}#${name}`;
    }
    default:
      return "";
  }
}

export const exportRouter = createTRPCRouter({
  // Get subscription content for a user by token
  getSubscription: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.token, input.token))
        .limit(1);

      if (!user || !user.enabled) {
        return null;
      }

      const userTags = JSON.parse(user.tags) as string[];
      const allNodes = await ctx.db.select().from(nodes);

      // Filter nodes by tags
      const matchedNodes = allNodes.filter((n) => {
        if (!n.enabled) return false;
        if (userTags.length === 0) return true;
        const nodeTags = JSON.parse(n.tags) as string[];
        return userTags.some((t) => nodeTags.includes(t));
      });

      const uris = matchedNodes
        .map((n) =>
          nodeToUri({
            ...n,
            credentials: JSON.parse(n.credentials),
          })
        )
        .filter(Boolean);

      // If user has a subconverter, return subconverter URL
      if (user.subconverterId) {
        const [sub] = await ctx.db
          .select()
          .from(subconverters)
          .where(eq(subconverters.id, user.subconverterId))
          .limit(1);

        if (sub) {
          const config = JSON.parse(sub.config);
          const rawContent = btoa(uris.join("\n"));
          return {
            type: "subconverter" as const,
            user: { id: user.id, name: user.name },
            nodeCount: matchedNodes.length,
            subconverterUrl: sub.url,
            subconverterConfig: config,
            rawContent,
          };
        }
      }

      return {
        type: "raw" as const,
        user: { id: user.id, name: user.name },
        nodeCount: matchedNodes.length,
        content: btoa(uris.join("\n")),
      };
    }),

  // Build the subscription URL for a user
  buildSubscriptionUrl: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const [user] = await ctx.db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (!user) return null;

      const baseUrl =
        typeof window !== "undefined" ? window.location.origin : "";
      return `${baseUrl}/api/sub/${user.token}`;
    }),
});
