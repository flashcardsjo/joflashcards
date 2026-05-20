import { Router } from "express";
import { db } from "@workspace/db";
import { subjectsTable, chaptersTable, cardSetsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

// GET /api/subjects
router.get("/subjects", async (req, res) => {
  const subjects = await db.select().from(subjectsTable);
  const result = await Promise.all(subjects.map(async (s) => {
    const chapters = await db.select().from(chaptersTable).where(eq(chaptersTable.subjectId, s.id));
    return { ...s, chapterCount: chapters.length };
  }));
  return res.json(result);
});

// POST /api/subjects
router.post("/subjects", requireAdmin, async (req, res) => {
  const { name, imageUrl } = req.body;
  if (!name) return res.status(400).json({ error: "اسم المادة مطلوب" });
  const [subject] = await db.insert(subjectsTable).values({ name, imageUrl: imageUrl ?? null }).returning();
  return res.status(201).json({ ...subject, chapterCount: 0 });
});

// DELETE /api/subjects/:id
router.delete("/subjects/:id", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  await db.delete(subjectsTable).where(eq(subjectsTable.id, id));
  return res.json({ message: "تم الحذف" });
});

// GET /api/subjects/:subjectId/chapters
router.get("/subjects/:subjectId/chapters", async (req, res) => {
  const subjectId = parseInt(req.params.subjectId);
  const chapters = await db.select().from(chaptersTable).where(eq(chaptersTable.subjectId, subjectId));
  const result = await Promise.all(chapters.map(async (c) => {
    const sets = await db.select().from(cardSetsTable).where(eq(cardSetsTable.chapterId, c.id));
    return { ...c, setCount: sets.length };
  }));
  return res.json(result);
});

// POST /api/subjects/:subjectId/chapters
router.post("/subjects/:subjectId/chapters", requireAdmin, async (req, res) => {
  const subjectId = parseInt(req.params.subjectId);
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: "اسم الفصل مطلوب" });
  const [chapter] = await db.insert(chaptersTable).values({ subjectId, name }).returning();
  return res.status(201).json({ ...chapter, setCount: 0 });
});

export default router;
