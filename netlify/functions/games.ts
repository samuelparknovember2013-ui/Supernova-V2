import type { Config, Context } from "@netlify/functions";
import { desc, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../../db/index.js";
import { games } from "../../db/schema.js";

const publicFields = {
  id: games.id,
  title: games.title,
  url: games.url,
  emoji: games.emoji,
  tagline: games.tagline,
  plays: games.plays,
  createdAt: games.createdAt,
};

const bad = (msg: string, status = 400) => Response.json({ error: msg }, { status });

function cleanUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let value = raw.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = "https://" + value;
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export default async (req: Request, context: Context) => {
  const id = context.params.id ? Number(context.params.id) : null;
  const action = context.params.action;

  if (req.method === "GET" && id === null) {
    const rows = await db.select(publicFields).from(games).orderBy(desc(games.createdAt));
    return Response.json(rows);
  }

  if (req.method === "POST" && id === null) {
    let body: any;
    try {
      body = await req.json();
    } catch {
      return bad("Invalid JSON");
    }
    const title = typeof body.title === "string" ? body.title.trim().slice(0, 60) : "";
    const url = cleanUrl(body.url);
    const emoji = typeof body.emoji === "string" && body.emoji.trim() ? [...body.emoji.trim()].slice(0, 4).join("") : "🎮";
    const tagline = typeof body.tagline === "string" ? body.tagline.trim().slice(0, 100) : "";
    if (!title) return bad("Give your game a name!");
    if (!url) return bad("That link doesn't look like a website.");
    const deleteToken = randomUUID();
    const [row] = await db
      .insert(games)
      .values({ title, url, emoji, tagline, deleteToken })
      .returning(publicFields);
    return Response.json({ ...row, deleteToken }, { status: 201 });
  }

  if (id === null || !Number.isInteger(id)) return bad("Not found", 404);

  if (req.method === "POST" && action === "play") {
    await db.update(games).set({ plays: sql`${games.plays} + 1` }).where(eq(games.id, id));
    return new Response(null, { status: 204 });
  }

  if (req.method === "DELETE") {
    const token = req.headers.get("x-delete-token");
    const [row] = await db.select({ deleteToken: games.deleteToken }).from(games).where(eq(games.id, id));
    if (!row) return bad("Not found", 404);
    if (!token || token !== row.deleteToken) return bad("Only the browser that added this game can remove it.", 403);
    await db.delete(games).where(eq(games.id, id));
    return new Response(null, { status: 204 });
  }

  return bad("Method not allowed", 405);
};

export const config: Config = {
  path: ["/api/games", "/api/games/:id", "/api/games/:id/:action"],
};
