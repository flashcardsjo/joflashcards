import { pgTable, serial, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { cardSetsTable } from "./cardSets";

export const userPurchasesTable = pgTable("user_purchases", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  setId: integer("set_id").notNull().references(() => cardSetsTable.id, { onDelete: "cascade" }),
  serialNumber: text("serial_number").notNull().unique(),
  seal: text("seal").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  isRedeemed: boolean("is_redeemed").notNull().default(false),
  purchaseDate: timestamp("purchase_date").notNull().defaultNow(),
});

export const insertPurchaseSchema = createInsertSchema(userPurchasesTable).omit({ id: true, purchaseDate: true });
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type UserPurchase = typeof userPurchasesTable.$inferSelect;
