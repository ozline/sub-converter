import { type NextRequest, NextResponse } from "next/server";
import { getDb } from "@/server/db";
import { nodes, users, subconverters } from "@/server/db/schema";
import { eq } from "drizzle-orm";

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
      const userinfo = Buffer.from(`${method}:${password}`).toString("base64");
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
      return `vmess://${Buffer.from(JSON.stringify(config)).toString("base64")}`;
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

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const db = await getDb();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.token, token))
    .limit(1);

  if (!user || !user.enabled) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const userTags = JSON.parse(user.tags) as string[];
  const allNodes = await db.select().from(nodes);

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

  const rawContent = Buffer.from(uris.join("\n")).toString("base64");

  // If user has a subconverter configured, redirect to it
  if (user.subconverterId) {
    const [sub] = await db
      .select()
      .from(subconverters)
      .where(eq(subconverters.id, user.subconverterId))
      .limit(1);

    if (sub) {
      const config = JSON.parse(sub.config) as Record<string, unknown>;
      const origin = req.nextUrl.origin;
      const rawUrl = `${origin}/api/sub/${token}?raw=1`;
      const params = new URLSearchParams({
        target: (config.target as string) ?? "clash",
        url: rawUrl,
        emoji: String(config.emoji ?? true),
        udp: String(config.udp ?? true),
        sort: String(config.sort ?? false),
      });
      const subUrl = `${sub.url}/sub?${params.toString()}`;
      return NextResponse.redirect(subUrl);
    }
  }

  // If ?raw=1 or no subconverter, return base64 encoded URIs
  return new NextResponse(rawContent, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${user.name}.txt"`,
      "Subscription-Userinfo": `upload=0; download=0; total=1099511627776; expire=0`,
    },
  });
}
