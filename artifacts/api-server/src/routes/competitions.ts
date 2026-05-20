import { Router } from "express";
import { db } from "@workspace/db";
import { dailyChallengeTable, competitionsTable, cardSetsTable, subjectsTable, chaptersTable, usersTable, pointsLogTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { computePlantStage } from "./auth";

const router = Router();

function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

function todayJO(): string {
  // Jordan time (UTC+3)
  const now = new Date();
  const joTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return joTime.toISOString().substring(0, 10);
}

// GET /api/competitions/daily
router.get("/competitions/daily", async (req, res) => {
  const today = todayJO();
  const [challenge] = await db.select().from(dailyChallengeTable).where(eq(dailyChallengeTable.date, today));
  if (!challenge) return res.json(null);

  const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, challenge.setId));
  if (!set) return res.json(null);

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, set.chapterId));
  const [subject] = chapter ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, chapter.subjectId)) : [null];

  return res.json({
    id: challenge.id, setId: challenge.setId, date: challenge.date,
    setName: set.name, cardCount: set.cardCount, subjectName: subject?.name ?? "",
  });
});

// GET /api/competitions/history
router.get("/competitions/history", async (req, res) => {
  const competitions = await db.select().from(competitionsTable).orderBy(desc(competitionsTable.id));
  const result = await Promise.all(competitions.slice(0, 20).map(async (c) => {
    const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, c.setId));
    return { id: c.id, setId: c.setId, date: c.date, setName: set?.name ?? "", winnerIds: c.winnerIds };
  }));
  return res.json(result);
});

// POST /api/admin/daily-challenge
router.post("/admin/daily-challenge", requireAdmin, async (req, res) => {
  const { setId } = req.body;
  if (!setId) return res.status(400).json({ error: "يجب اختيار مجموعة" });

  const today = todayJO();

  // Upsert: remove old for today
  const existing = await db.select().from(dailyChallengeTable).where(eq(dailyChallengeTable.date, today));
  if (existing.length > 0) {
    await db.delete(dailyChallengeTable).where(eq(dailyChallengeTable.date, today));
  }

  const [challenge] = await db.insert(dailyChallengeTable).values({ setId, date: today }).returning();
  const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, setId));
  const [chapter] = set ? await db.select().from(chaptersTable).where(eq(chaptersTable.id, set.chapterId)) : [null];
  const [subject] = chapter ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, chapter.subjectId)) : [null];

  return res.json({
    id: challenge.id, setId: challenge.setId, date: challenge.date,
    setName: set?.name ?? "", cardCount: set?.cardCount ?? 0, subjectName: subject?.name ?? "",
  });
});

export default router;
