import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable, pointsLogTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody, AdminLoginBody } from "@workspace/api-zod";

const router = Router();

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin@123";

function computePlantStage(points: number): number {
  if (points >= 80) return 4;
  if (points >= 60) return 3;
  if (points >= 40) return 2;
  if (points >= 20) return 1;
  return 0;
}

function formatUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    totalPoints: u.totalPoints,
    plantStage: computePlantStage(u.totalPoints),
    plantX: u.plantX,
    plantY: u.plantY,
    consecutiveDays: u.consecutiveDays,
    badges: u.badges,
    isActive: u.isActive,
  };
}

// POST /api/auth/register
router.post("/auth/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }
  const { name, email, password, phone } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const hashed = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    name, email, password: hashed, phone: phone ?? null, role: "student",
  }).returning();

  await db.insert(pointsLogTable).values({ userId: user.id, points: 0, source: "تسجيل جديد" });

  (req.session as any).userId = user.id;
  (req.session as any).role = user.role;

  return res.status(201).json({ user: formatUser(user) });
});

// POST /api/auth/login
router.post("/auth/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const { email, password } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) return res.status(401).json({ error: "بيانات غير صحيحة" });
  if (!user.isActive) return res.status(401).json({ error: "الحساب محظور" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: "بيانات غير صحيحة" });

  // Update consecutive days
  const now = new Date();
  const lastLogin = user.lastLogin;
  let consecutive = user.consecutiveDays;
  let bonusPoints = 0;

  if (lastLogin) {
    const diffMs = now.getTime() - lastLogin.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      consecutive += 1;
      if (consecutive >= 5 && consecutive % 5 === 0) {
        bonusPoints = 10;
      }
    } else if (diffDays > 1) {
      consecutive = 1;
    }
  } else {
    consecutive = 1;
  }

  let updatedUser = user;
  if (bonusPoints > 0) {
    const [u] = await db.update(usersTable).set({
      lastLogin: now, consecutiveDays: consecutive,
      totalPoints: user.totalPoints + bonusPoints,
    }).where(eq(usersTable.id, user.id)).returning();
    updatedUser = u;
    await db.insert(pointsLogTable).values({ userId: user.id, points: bonusPoints, source: "مكافأة 5 أيام متواصلة" });
  } else {
    const [u] = await db.update(usersTable).set({ lastLogin: now, consecutiveDays: consecutive }).where(eq(usersTable.id, user.id)).returning();
    updatedUser = u;
  }

  (req.session as any).userId = user.id;
  (req.session as any).role = user.role;

  return res.json({ user: formatUser(updatedUser) });
});

// POST /api/auth/admin-login
router.post("/auth/admin-login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  if (parsed.data.password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "كلمة السر غير صحيحة" });
  }

  // Create or find admin user
  let [admin] = await db.select().from(usersTable).where(eq(usersTable.role, "admin"));
  if (!admin) {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
    [admin] = await db.insert(usersTable).values({
      name: "Admin", email: "admin@edugrove.jo", password: hashed, role: "admin",
    }).returning();
  }

  (req.session as any).userId = admin.id;
  (req.session as any).role = "admin";

  return res.json({ user: formatUser(admin) });
});

// POST /api/auth/logout
router.post("/auth/logout", (req, res) => {
  req.session.destroy(() => {});
  return res.json({ message: "تم تسجيل الخروج" });
});

// GET /api/auth/me
router.get("/auth/me", async (req, res) => {
  const userId = (req.session as any).userId;
  if (!userId) return res.status(401).json({ error: "غير مصرح" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) return res.status(401).json({ error: "المستخدم غير موجود" });

  return res.json(formatUser(user));
});

export { computePlantStage, formatUser };
export default router;
