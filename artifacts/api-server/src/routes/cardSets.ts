import { Router } from "express";
import { db } from "@workspace/db";
import { cardSetsTable, chaptersTable, subjectsTable, cardsTable, userPurchasesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

// GET /api/chapters/:chapterId/sets
router.get("/chapters/:chapterId/sets", async (req, res) => {
  const chapterId = parseInt(req.params.chapterId);
  const userId = (req.session as any).userId;
  const sets = await db.select().from(cardSetsTable).where(eq(cardSetsTable.chapterId, chapterId));

  let ownedSetIds: Set<number> = new Set();
  if (userId) {
    const purchases = await db.select().from(userPurchasesTable)
      .where(eq(userPurchasesTable.userId, userId));
    ownedSetIds = new Set(purchases.filter(p => p.isActive && p.isRedeemed).map(p => p.setId));
  }

  return res.json(sets.map(s => ({ ...s, isOwned: ownedSetIds.has(s.id) })));
});

// POST /api/chapters/:chapterId/sets
router.post("/chapters/:chapterId/sets", requireAdmin, async (req, res) => {
  const chapterId = parseInt(req.params.chapterId);
  const { name, price } = req.body;
  if (!name) return res.status(400).json({ error: "اسم المجموعة مطلوب" });
  const [set] = await db.insert(cardSetsTable).values({ chapterId, name, price: price ?? 0, cardCount: 0 }).returning();
  return res.status(201).json({ ...set, isOwned: false });
});

// GET /api/sets - all sets with subject/chapter info
router.get("/sets", async (req, res) => {
  const userId = (req.session as any).userId;
  const sets = await db.select().from(cardSetsTable);

  let ownedSetIds: Set<number> = new Set();
  if (userId) {
    const purchases = await db.select().from(userPurchasesTable)
      .where(eq(userPurchasesTable.userId, userId));
    ownedSetIds = new Set(purchases.filter(p => p.isActive && p.isRedeemed).map(p => p.setId));
  }

  const result = await Promise.all(sets.map(async (s) => {
    const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, s.chapterId));
    const [subject] = chapter ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, chapter.subjectId)) : [null];
    return {
      ...s,
      isOwned: ownedSetIds.has(s.id),
      chapterName: chapter?.name ?? "",
      subjectName: subject?.name ?? "",
    };
  }));
  return res.json(result);
});

// DELETE /api/admin/sets/:id
router.delete("/admin/sets/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(cardSetsTable).where(eq(cardSetsTable.id, id));
  return res.json({ message: "تم الحذف" });
});

// DELETE /api/admin/chapters/:id
router.delete("/admin/chapters/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const { chaptersTable } = await import("@workspace/db");
  await db.delete(chaptersTable).where(eq(chaptersTable.id, id));
  return res.json({ message: "تم الحذف" });
});

export default router;
