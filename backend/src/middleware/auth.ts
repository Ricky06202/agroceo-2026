import { Context, Next } from "hono";
import { verify } from "hono/jwt";

export type Variables = {
  userId: string;
};

const JWT_SECRET = "agroceo-secret-key-2026";

export async function authMiddleware(c: Context<{ Variables: Variables }>, next: Next) {
  const authHeader = c.req.header("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const token = authHeader.slice(7);

  try {
    const payload = await verify(token, JWT_SECRET, "HS256");
    c.set("userId", payload.sub as string);
    await next();
  } catch {
    return c.json({ error: "Invalid token" }, 401);
  }
}
