import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import auth from "./routes/auth";
import plotsRouter from "./routes/plots";
import crops from "./routes/crops";
import satellite from "./routes/satellite";

const app = new Hono();

app.use("*", cors());

app.route("/api/auth", auth);
app.route("/api/plots", plotsRouter);
app.route("/api/crops", crops);
app.route("/api/satellite", satellite);

app.get("/", (c) => c.json({ message: "Agroceo API" }));

const port = parseInt(process.env.PORT || "3000");

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Server running on http://localhost:${info.port}`);
});

export default app;
