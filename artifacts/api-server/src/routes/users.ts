import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, pointsLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { computePlantStage } from "./auth";

const router = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any).userId) return res.status(401).json({ error: "غير مصرح" });
  next();
}

// PATCH /api/users/plant
router.patch("/users/plant", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const { plantX, plantY } = req.body;
  if (plantX === undefined || plantY === undefined) {
    return res.status(400).json({ error: "يجب تحديد الموقع" });
  }
  const [user] = await db.update(usersTable).set({ plantX, plantY }).where(eq(usersTable.id, userId)).returning();
  return res.json({
    id: user.id, name: user.name, email: user.email, phone: user.phone,
    role: user.role, totalPoints: user.totalPoints, plantStage: computePlantStage(user.totalPoints),
    plantX: user.plantX, plantY: user.plantY, consecutiveDays: user.consecutiveDays,
    badges: user.badges, isActive: user.isActive,
  });
});

// PATCH /api/users/profile
router.patch("/users/profile", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const { name, email, password } = req.body;
  const updateData: any = {};
  if (name) updateData.name = name;
  if (email) updateData.email = email;
  if (password) updateData.password = await bcrypt.hash(password, 10);

  const [user] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, userId)).returning();
  return res.json({
    id: user.id, name: user.name, email: user.email, phone: user.phone,
    role: user.role, totalPoints: user.totalPoints, plantStage: computePlantStage(user.totalPoints),
    plantX: user.plantX, plantY: user.plantY, consecutiveDays: user.consecutiveDays,
    badges: user.badges, isActive: user.isActive,
  });
});

// GET /api/users/settings
router.get("/users/settings", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  return res.json({
    menuSide: user.menuSide ?? "right",
    animationIntensity: user.animationIntensity ?? "medium",
    defaultCardOpacity: user.defaultCardOpacity ?? 0.85,
  });
});

// PATCH /api/users/settings
router.patch("/users/settings", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const { menuSide, animationIntensity, defaultCardOpacity } = req.body;
  const updateData: any = {};
  if (menuSide !== undefined) updateData.menuSide = menuSide;
  if (animationIntensity !== undefined) updateData.animationIntensity = animationIntensity;
  if (defaultCardOpacity !== undefined) updateData.defaultCardOpacity = defaultCardOpacity;

  await db.update(usersTable).set(updateData).where(eq(usersTable.id, userId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  return res.json({
    menuSide: user.menuSide, animationIntensity: user.animationIntensity, defaultCardOpacity: user.defaultCardOpacity,
  });
});

// GET /api/users/points-log
router.get("/users/points-log", requireAuth, async (req, res) => {
  const userId = (req.session as any).userId;
  const logs = await db.select().from(pointsLogTable).where(eq(pointsLogTable.userId, userId));
  return res.json(logs.map(l => ({
    id: l.id, points: l.points, source: l.source, createdAt: l.createdAt?.toISOString(),
  })));
});

// GET /api/users/all-plants
router.get("/users/all-plants", async (req, res) => {
  const users = await db.select().from(usersTable)
    .where(eq(usersTable.isActive, true));
  const plants = users
    .filter(u => u.plantX !== null && u.plantY !== null && u.role === "student")
    .map(u => ({
      userId: u.id, name: u.name,
      plantStage: computePlantStage(u.totalPoints),
      plantX: u.plantX!, plantY: u.plantY!,
      totalPoints: u.totalPoints,
    }));
  return res.json(plants);
});

export default router;
