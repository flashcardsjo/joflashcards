import { pgTable, serial, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  password: text("password").notNull(),
  role: text("role").notNull().default("student"), // student | admin
  plantStage: integer("plant_stage").notNull().default(0),
  plantX: real("plant_x"),
  plantY: real("plant_y"),
  totalPoints: integer("total_points").notNull().default(0),
  consecutiveDays: integer("consecutive_days").notNull().default(0),
  lastLogin: timestamp("last_login"),
  badges: text("badges"), // JSON array string
  isActive: boolean("is_active").notNull().default(true),
  menuSide: text("menu_side").notNull().default("right"),
  animationIntensity: text("animation_intensity").notNull().default("medium"),
  defaultCardOpacity: real("default_card_opacity").notNull().default(0.85),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
