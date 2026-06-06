import { Hono } from "hono";
import { authMiddleware, Variables } from "../middleware/auth";
import { db } from "../db";
import { plots, cropZones } from "../db/schema";
import { eq } from "drizzle-orm";

const plotsRouter = new Hono<{ Variables: Variables }>();

plotsRouter.use("*", authMiddleware);

plotsRouter.get("/", async (c) => {
  const userId = c.get("userId");
  const userPlots = await db
    .select()
    .from(plots)
    .where(eq(plots.userId, parseInt(userId)));

  return c.json(userPlots);
});

plotsRouter.post("/", async (c) => {
  const userId = c.get("userId");
  const { name, perimeter } = await c.req.json();

  if (!name || !perimeter) {
    return c.json({ error: "Name and perimeter are required" }, 400);
  }

  const [plot] = await db
    .insert(plots)
    .values({ userId: parseInt(userId), name, perimeter })
    .returning();

  return c.json(plot, 201);
});

plotsRouter.get("/:id", async (c) => {
  const userId = c.get("userId");
  const id = parseInt(c.req.param("id"));

  const [plot] = await db
    .select()
    .from(plots)
    .where(eq(plots.id, id))
    .limit(1);

  if (!plot || plot.userId !== parseInt(userId)) {
    return c.json({ error: "Not found" }, 404);
  }

  return c.json(plot);
});

plotsRouter.post("/:id/zones", async (c) => {
  const userId = c.get("userId");
  const plotId = parseInt(c.req.param("id"));

  const [plot] = await db
    .select()
    .from(plots)
    .where(eq(plots.id, plotId))
    .limit(1);

  if (!plot || plot.userId !== parseInt(userId)) {
    return c.json({ error: "Plot not found" }, 404);
  }

  const { name, polygon, cropName } = await c.req.json();

  if (!name || !polygon) {
    return c.json({ error: "Name and polygon are required" }, 400);
  }

  const [zone] = await db
    .insert(cropZones)
    .values({ plotId, name, polygon, cropName })
    .returning();

  return c.json(zone, 201);
});

plotsRouter.get("/:id/zones", async (c) => {
  const userId = c.get("userId");
  const plotId = parseInt(c.req.param("id"));

  const [plot] = await db
    .select()
    .from(plots)
    .where(eq(plots.id, plotId))
    .limit(1);

  if (!plot || plot.userId !== parseInt(userId)) {
    return c.json({ error: "Plot not found" }, 404);
  }

  const zones = await db
    .select()
    .from(cropZones)
    .where(eq(cropZones.plotId, plotId));

  return c.json(zones);
});

export default plotsRouter;
