import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, cardSetsTable, userPurchasesTable, pointsLogTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { computePlantStage } from "./auth";

const router = Router();

function requireAdmin(req: any, res: any, next: any) {
  if ((req.session as any).role !== "admin") return res.status(403).json({ error: "ممنوع" });
  next();
}

// GET /api/admin/students
router.get("/admin/students", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  return res.json(users.filter(u => u.role === "student").map(u => ({
    id: u.id, name: u.name, email: u.email, phone: u.phone,
    totalPoints: u.totalPoints, plantStage: computePlantStage(u.totalPoints),
    isActive: u.isActive, consecutiveDays: u.consecutiveDays,
    lastLogin: u.lastLogin?.toISOString() ?? null,
  })));
});

// PATCH /api/admin/students/:id/toggle
router.patch("/admin/students/:id/toggle", requireAdmin, async (req, res) => {
  const id = parseInt(req.params.id);
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) return res.status(404).json({ error: "المستخدم غير موجود" });

  const [updated] = await db.update(usersTable).set({ isActive: !user.isActive }).where(eq(usersTable.id, id)).returning();
  return res.json({
    id: updated.id, name: updated.name, email: updated.email, phone: updated.phone,
    totalPoints: updated.totalPoints, plantStage: computePlantStage(updated.totalPoints),
    isActive: updated.isActive, consecutiveDays: updated.consecutiveDays,
    lastLogin: updated.lastLogin?.toISOString() ?? null,
  });
});

// GET /api/admin/stats
router.get("/admin/stats", requireAdmin, async (req, res) => {
  const users = await db.select().from(usersTable);
  const students = users.filter(u => u.role === "student");
  const activeStudents = students.filter(u => u.isActive);
  const sets = await db.select().from(cardSetsTable);
  const serials = await db.select().from(userPurchasesTable);
  const totalPoints = students.reduce((sum, u) => sum + u.totalPoints, 0);

  const topStudents = students
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, 10)
    .map((u, i) => ({
      userId: u.id, name: u.name, points: u.totalPoints,
      plantStage: computePlantStage(u.totalPoints), rank: i + 1, badges: u.badges,
    }));

  return res.json({
    totalStudents: students.length,
    activeStudents: activeStudents.length,
    totalSets: sets.length,
    totalSerials: serials.length,
    totalPoints,
    topStudents,
  });
});

export default router;
