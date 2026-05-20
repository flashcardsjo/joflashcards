import { Router } from "express";
import { db } from "@workspace/db";
import { userPurchasesTable, cardSetsTable, chaptersTable, subjectsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any).userId) return res.status(401).json({ error: "غير مصرح" });
  next();
}
function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

function generateSeal(): string {
  return Math.random().toString(36).substring(2, 5).toUpperCase();
}

function generateSerial(userId: number, setId: number, chapterId: number, seal: string): string {
  const userCode = `${userId.toString(36).toUpperCase().padStart(3, "0")}`;
  const setCode = setId.toString().padStart(2, "0");
  const chapterCode = chapterId.toString().padStart(2, "0");
  const setCode2 = (setId * 3 + 7).toString().padStart(2, "0");
  return `${userCode}-${setCode}-${chapterCode}-${setCode2}-${seal}`;
}

// POST /api/purchases/generate (admin)
router.post("/purchases/generate", requireAdmin, async (req, res) => {
  const { setId, userId } = req.body;
  if (!setId || !userId) return res.status(400).json({ error: "بيانات ناقصة" });

  const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, setId));
  if (!set) return res.status(404).json({ error: "المجموعة غير موجودة" });

  const [chapter] = await db.select().from(chaptersTable).where(eq(chaptersTable.id, set.chapterId));

  const seal = generateSeal();
  const serial = generateSerial(userId, setId, chapter?.id ?? 0, seal);

  // Check for duplicate
  const [existing] = await db.select().from(userPurchasesTable)
    .where(eq(userPurchasesTable.serialNumber, serial));
  if (existing) {
    const newSeal = generateSeal();
    const newSerial = generateSerial(userId, setId, chapter?.id ?? 0, newSeal);
    await db.insert(userPurchasesTable).values({
      userId, setId, serialNumber: newSerial, seal: newSeal, isActive: true, isRedeemed: false,
    });
    return res.status(201).json({ serial: newSerial, setId, setName: set.name });
  }

  await db.insert(userPurchasesTable).values({
    userId, setId, serialNumber: serial, seal, isActive: true, isRedeemed: false,
  });
  return res.status(201).json({ serial, setId, setName: set.name });
});

// POST /api/purchases/redeem
router.post("/purchases/redeem", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const { serial } = req.body;
  if (!serial) return res.status(400).json({ error: "الرقم التسلسلي مطلوب" });

  const [purchase] = await db.select().from(userPurchasesTable)
    .where(eq(userPurchasesTable.serialNumber, serial.trim().toUpperCase()));

  if (!purchase) return res.status(400).json({ error: "رقم تسلسلي غير صالح" });
  if (!purchase.isActive) return res.status(400).json({ error: "هذا الرقم معطل" });
  if (purchase.isRedeemed) return res.status(400).json({ error: "تم استخدام هذا الرقم مسبقاً" });

  // Check that it was generated for this user
  const parts = serial.trim().toUpperCase().split("-");
  const expectedUserCode = userId.toString(36).toUpperCase().padStart(3, "0");
  if (parts[0] !== expectedUserCode) {
    return res.status(400).json({ error: "هذا الرقم ليس لحسابك" });
  }

  await db.update(userPurchasesTable)
    .set({ isRedeemed: true, userId })
    .where(eq(userPurchasesTable.id, purchase.id));

  const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, purchase.setId));
  if (!set) return res.status(404).json({ error: "المجموعة غير موجودة" });

  return res.json({ ...set, isOwned: true });
});

// GET /api/purchases/my
router.get("/purchases/my", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const purchases = await db.select().from(userPurchasesTable)
    .where(and(eq(userPurchasesTable.userId, userId), eq(userPurchasesTable.isRedeemed, true), eq(userPurchasesTable.isActive, true)));

  const result = await Promise.all(purchases.map(async (p) => {
    const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, p.setId));
    const [chapter] = set ? await db.select().from(chaptersTable).where(eq(chaptersTable.id, set.chapterId)) : [null];
    const [subject] = chapter ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, chapter.subjectId)) : [null];
    return {
      setId: p.setId,
      setName: set?.name ?? "",
      cardCount: set?.cardCount ?? 0,
      purchaseDate: p.purchaseDate?.toISOString() ?? "",
      subjectName: subject?.name ?? "",
      chapterName: chapter?.name ?? "",
    };
  }));
  return res.json(result);
});

// Admin serials
router.get("/admin/serials", requireAdmin, async (req, res) => {
  const serials = await db.select().from(userPurchasesTable);
  const result = await Promise.all(serials.map(async (s) => {
    const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, s.setId));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, s.userId));
    return {
      id: s.id, serial: s.serialNumber, setId: s.setId, userId: s.userId,
      setName: set?.name ?? "", userName: user?.name ?? "",
      isActive: s.isActive, isRedeemed: s.isRedeemed,
      createdAt: s.purchaseDate?.toISOString() ?? "",
    };
  }));
  return res.json(result);
});

router.patch("/admin/serials/:id/disable", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const [serial] = await db.update(userPurchasesTable).set({ isActive: false }).where(eq(userPurchasesTable.id, id)).returning();
  const [set] = await db.select().from(cardSetsTable).where(eq(cardSetsTable.id, serial.setId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, serial.userId));
  return res.json({
    id: serial.id, serial: serial.serialNumber, setId: serial.setId, userId: serial.userId,
    setName: set?.name ?? "", userName: user?.name ?? "",
    isActive: serial.isActive, isRedeemed: serial.isRedeemed,
    createdAt: serial.purchaseDate?.toISOString() ?? "",
  });
});

export default router;
