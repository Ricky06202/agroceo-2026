import { Hono } from "hono";
import { sign } from "hono/jwt";
import { db } from "../db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const JWT_SECRET = "agroceo-secret-key-2026";
const auth = new Hono();

auth.post("/register", async (c) => {
  const { name, email, password } = await c.req.json();

  if (!name || !email || !password) {
    return c.json({ error: "Name, email and password are required" }, 400);
  }

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return c.json({ error: "Email already registered" }, 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [user] = await db
    .insert(users)
    .values({ name, email, password: hashedPassword })
    .returning();

  const token = await sign({ sub: user.id.toString(), email: user.email }, JWT_SECRET);

  return c.json({ token, user: { id: user.id, name: user.name, email: user.email } }, 201);
});

auth.post("/login", async (c) => {
  const { email, password } = await c.req.json();

  if (!email || !password) {
    return c.json({ error: "Email and password are required" }, 400);
  }

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  const token = await sign({ sub: user.id.toString(), email: user.email }, JWT_SECRET);

  return c.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

export default auth;
