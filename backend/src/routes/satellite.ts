import { Hono } from "hono";
import { authMiddleware } from "../middleware/auth";

const satellite = new Hono();

satellite.use("*", authMiddleware);

satellite.get("/health", (c) => {
  return c.json({ status: "ok", message: "Satellite module ready" });
});

satellite.post("/alert", async (c) => {
  const body = await c.req.json();
  const { plotId, precipitation, temperature } = body;

  const alerts: string[] = [];

  if (precipitation !== undefined) {
    if (precipitation > 100) {
      alerts.push(`High precipitation: ${precipitation}mm — possible flooding risk`);
    } else if (precipitation < 5) {
      alerts.push(`Low precipitation: ${precipitation}mm — drought risk`);
    }
  }

  if (temperature !== undefined) {
    if (temperature > 40) {
      alerts.push(`Extreme heat: ${temperature}°C — heat stress likely`);
    } else if (temperature < 0) {
      alerts.push(`Freezing: ${temperature}°C — frost risk`);
    }
  }

  return c.json({
    plotId,
    alerts,
    timestamp: new Date().toISOString(),
  });
});

export default satellite;
