import { Router } from "express";
import { db } from "@workspace/db";
import { cardsTable, cardSetsTable, userPurchasesTable, usersTable, pointsLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { computePlantStage } from "./auth";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any).userId) return res.status(401).json({ error: "غير مصرح" });
  next();
}
function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

// GET /api/sets/:setId/cards
router.get("/sets/:setId/cards", requireAuth, async (req, res) => {
  const setId = parseInt(req.params.setId);
  const userId = (req.session as any).userId;

  // Check if user owns this set
  const [purchase] = await db.select().from(userPurchasesTable)
    .where(eq(userPurchasesTable.userId, userId));
  const owned = purchase !== undefined;
  // Admin can see all
  if ((req.session as any).role !== "admin" && !owned) {
    // Check more carefully
    const purchases = await db.select().from(userPurchasesTable)
      .where(eq(userPurchasesTable.userId, userId));
    const isOwned = purchases.some(p => p.setId === setId && p.isRedeemed && p.isActive);
    if (!isOwned) return res.status(403).json({ error: "لا تملك هذه المجموعة" });
  }

  const cards = await db.select().from(cardsTable).where(eq(cardsTable.setId, setId));
  return res.json(cards);
});

// POST /api/sets/:setId/cards/bulk
router.post("/sets/:setId/cards/bulk", requireAdmin, async (req, res) => {
  const setId = parseInt(req.params.setId);
  const { rawText, cardType } = req.body;
  if (!rawText) return res.status(400).json({ error: "النص مطلوب" });

  const lines = rawText.split("\n").filter((l: string) => l.trim());
  const newCards = [];

  for (const line of lines) {
    if (cardType === "match") {
      // Format: q1 -> a1 | q2 -> a2
      const pairs = line.split("|").map((p: string) => p.trim());
      for (const pair of pairs) {
        const parts = pair.split("->").map((p: string) => p.trim());
        if (parts.length === 2) {
          newCards.push({ setId, frontText: parts[0], backText: parts[1], cardType: "match" });
        }
      }
    } else {
      // flip or fill_gap: front TAB back
      const parts = line.split("\t").map((p: string) => p.trim());
      if (parts.length >= 2) {
        newCards.push({ setId, frontText: parts[0], backText: parts[1], cardType: cardType ?? "flip" });
      } else {
        // try two spaces as separator
        const spaceParts = line.split(/  +/).map((p: string) => p.trim());
        if (spaceParts.length >= 2) {
          newCards.push({ setId, frontText: spaceParts[0], backText: spaceParts[1], cardType: cardType ?? "flip" });
        }
      }
    }
  }

  if (newCards.length === 0) return res.status(400).json({ error: "لا توجد بطاقات صالحة" });

  const created = await db.insert(cardsTable).values(newCards).returning();
  // Update card count
  const allCards = await db.select().from(cardsTable).where(eq(cardsTable.setId, setId));
  await db.update(cardSetsTable).set({ cardCount: allCards.length }).where(eq(cardSetsTable.id, setId));

  return res.status(201).json(created);
});

// POST /api/cards/answer
router.post("/cards/answer", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const { cardId, isCorrect } = req.body;

  if (!isCorrect) {
    return res.json({ pointsEarned: 0, totalPoints: 0, plantStage: 0, message: "حاول مرة أخرى!" });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(401).json({ error: "المستخدم غير موجود" });

  const newTotal = user.totalPoints + 2;
  const [updated] = await db.update(usersTable).set({ totalPoints: newTotal }).where(eq(usersTable.id, userId)).returning();
  await db.insert(pointsLogTable).values({ userId, points: 2, source: "إجابة صحيحة" });

  const newStage = computePlantStage(newTotal);
  let message = "أحسنت! +2 نقطة 🌱";

  // Check badge: 1000 points
  let badgeEarned = null;
  if (newTotal >= 1000 && user.totalPoints < 1000) {
    badgeEarned = "gold_medal";
    const badges = JSON.parse(user.badges ?? "[]");
    badges.push("gold_medal");
    await db.update(usersTable).set({ badges: JSON.stringify(badges) }).where(eq(usersTable.id, userId));
    message = "مبروك! حصلت على الميدالية الذهبية 🏅";
  }

  return res.json({ pointsEarned: 2, totalPoints: newTotal, plantStage: newStage, message, badgeEarned });
});

// POST /api/sets/:setId/complete
router.post("/sets/:setId/complete", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const setId = parseInt(req.params.setId);

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(401).json({ error: "المستخدم غير موجود" });

  const newTotal = user.totalPoints + 5;
  const [updated] = await db.update(usersTable).set({ totalPoints: newTotal }).where(eq(usersTable.id, userId)).returning();
  await db.insert(pointsLogTable).values({ userId, points: 5, source: "إنهاء مجموعة بطاقات" });

  const newStage = computePlantStage(newTotal);
  let message = "أنهيت المجموعة! +5 نقاط. نبتتك أكبر! 🌳";

  if (newStage === 4 && computePlantStage(user.totalPoints) < 4) {
    message = "نبتتك اكتملت! يمكنك زراعة نبتة جديدة في مكان آخر 🌸";
  }

  return res.json({ pointsEarned: 5, totalPoints: newTotal, plantStage: newStage, message, badgeEarned: null });
});

export default router;
