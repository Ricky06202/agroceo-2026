import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const plots = sqliteTable("plots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  perimeter: text("perimeter").notNull(),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const cropZones = sqliteTable("crop_zones", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  plotId: integer("plot_id").notNull().references(() => plots.id),
  name: text("name").notNull(),
  polygon: text("polygon").notNull(),
  cropName: text("crop_name"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export const cropMetadata = sqliteTable("crop_metadata", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  scientificName: text("scientific_name"),
  minTemperature: real("min_temperature"),
  maxTemperature: real("max_temperature"),
  minPh: real("min_ph"),
  maxPh: real("max_ph"),
  minPrecipitation: real("min_precipitation"),
  maxPrecipitation: real("max_precipitation"),
  minDepth: real("min_depth"),
  maxDepth: real("max_depth"),
  rawData: text("raw_data"),
  createdAt: text("created_at").notNull().$defaultFn(() => new Date().toISOString()),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Plot = typeof plots.$inferSelect;
export type NewPlot = typeof plots.$inferInsert;
export type CropZone = typeof cropZones.$inferSelect;
export type NewCropZone = typeof cropZones.$inferInsert;
export type CropMetadata = typeof cropMetadata.$inferSelect;
export type NewCropMetadata = typeof cropMetadata.$inferInsert;
