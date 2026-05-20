import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { cardSetsTable } from "./cardSets";

export const dailyChallengeTable = pgTable("daily_challenge", {
  id: serial("id").primaryKey(),
  setId: integer("set_id").notNull().references(() => cardSetsTable.id),
  date: text("date").notNull(), // YYYY-MM-DD
});

export const competitionsTable = pgTable("competitions", {
  id: serial("id").primaryKey(),
  setId: integer("set_id").notNull().references(() => cardSetsTable.id),
  date: text("date").notNull(),
  winnerIds: text("winner_ids"), // JSON array
  pointsAwarded: integer("points_awarded"),
});

export const insertDailyChallengeSchema = createInsertSchema(dailyChallengeTable).omit({ id: true });
export type InsertDailyChallenge = z.infer<typeof insertDailyChallengeSchema>;

export const insertCompetitionSchema = createInsertSchema(competitionsTable).omit({ id: true });
export type InsertCompetition = z.infer<typeof insertCompetitionSchema>;
