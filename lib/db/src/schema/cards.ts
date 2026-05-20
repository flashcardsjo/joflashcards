import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { cardSetsTable } from "./cardSets";

export const cardsTable = pgTable("cards", {
  id: serial("id").primaryKey(),
  setId: integer("set_id").notNull().references(() => cardSetsTable.id, { onDelete: "cascade" }),
  frontText: text("front_text").notNull(),
  backText: text("back_text").notNull(),
  cardType: text("card_type").notNull().default("flip"), // flip | fill_gap | match
  audioText: text("audio_text"),
  imageUrl: text("image_url"),
});

export const insertCardSchema = createInsertSchema(cardsTable).omit({ id: true });
export type InsertCard = z.infer<typeof insertCardSchema>;
export type Card = typeof cardsTable.$inferSelect;
