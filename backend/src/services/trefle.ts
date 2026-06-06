import { db } from "../db";
import { cropMetadata } from "../db/schema";
import { eq } from "drizzle-orm";

const TREFLE_TOKEN = "usr-gYCAOnVwjiYNsHmgcI9yjTS4QCdFiu9G6bnO6rscrVM";
const TREFLE_API = "https://trefle.io/api/v1";

interface TreflePlant {
  id: number;
  common_name: string;
  scientific_name: string;
  growth: {
    minimum_temperature?: { deg_c: number };
    maximum_temperature?: { deg_c: number };
    minimum_precipitation?: { mm: number };
    maximum_precipitation?: { mm: number };
    minimum_depth?: { cm: number };
    maximum_depth?: { cm: number };
    minimum_ph?: number;
    maximum_ph?: number;
  };
}

export async function searchCrop(query: string) {
  const url = `${TREFLE_API}/plants/search?token=${TREFLE_TOKEN}&q=${encodeURIComponent(query)}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Trefle error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const plants: TreflePlant[] = data.data;

  if (plants.length === 0) {
    return null;
  }

  const plant = plants[0];
  const growth = plant.growth || {};

  const existing = await db
    .select()
    .from(cropMetadata)
    .where(eq(cropMetadata.name, plant.common_name || query))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const [inserted] = await db
    .insert(cropMetadata)
    .values({
      name: plant.common_name || query,
      scientificName: plant.scientific_name,
      minTemperature: growth.minimum_temperature?.deg_c ?? null,
      maxTemperature: growth.maximum_temperature?.deg_c ?? null,
      minPh: growth.minimum_ph ?? null,
      maxPh: growth.maximum_ph ?? null,
      minPrecipitation: growth.minimum_precipitation?.mm ?? null,
      maxPrecipitation: growth.maximum_precipitation?.mm ?? null,
      minDepth: growth.minimum_depth?.cm ?? null,
      maxDepth: growth.maximum_depth?.cm ?? null,
      rawData: JSON.stringify(plant),
    })
    .returning();

  return inserted;
}

export async function getCropMetadata(name: string) {
  const results = await db
    .select()
    .from(cropMetadata)
    .where(eq(cropMetadata.name, name))
    .limit(1);

  return results[0] || null;
}
