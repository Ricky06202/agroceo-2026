import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth";
import { searchCrop, getCropMetadata } from "../services/trefle";
import { db } from "../db";
import { cropMetadata } from "../db/schema";

const crops = new Hono();

crops.use("*", authMiddleware);

crops.get("/", async (c) => {
  const all = await db.select().from(cropMetadata);
  return c.json(all);
});

crops.get("/:name", async (c) => {
  const name = c.req.param("name");
  const metadata = await getCropMetadata(name);

  if (!metadata) {
    return c.json({ error: "Crop not found" }, 404);
  }

  return c.json(metadata);
});

crops.post("/search", async (c) => {
  const { query } = await c.req.json();

  if (!query) {
    return c.json({ error: "Query is required" }, 400);
  }

  try {
    const result = await searchCrop(query);
    if (!result) {
      return c.json({ error: "No crop found" }, 404);
    }
    return c.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to search crop";
    return c.json({ error: message }, 502);
  }
});

export default crops;
