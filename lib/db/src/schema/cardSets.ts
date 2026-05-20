import { pgTable, serial, text, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { chaptersTable } from "./chapters";

export const cardSetsTable = pgTable("card_sets", {
  id: serial("id").primaryKey(),
  chapterId: integer("chapter_id").notNull().references(() => chaptersTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  price: real("price").notNull().default(0),
  cardCount: integer("card_count").notNull().default(0),
});

export const insertCardSetSchema = createInsertSchema(cardSetsTable).omit({ id: true });
export type InsertCardSet = z.infer<typeof insertCardSetSchema>;
export type CardSet = typeof cardSetsTable.$inferSelect;
