import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, pointsLogTable } from "@workspace/db";
import { eq, desc, gte, and } from "drizzle-orm";
import { computePlantStage } from "./auth";

const router = Router();

function todayJO(): string {
  const now = new Date();
  const joTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return joTime.toISOString().substring(0, 10);
}

function thisMonthJO(): string {
  const now = new Date();
  const joTime = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return joTime.toISOString().substring(0, 7); // YYYY-MM
}

async function buildLeaderboard(users: (typeof usersTable.$inferSelect)[], pointsMap: Map<number, number>) {
  return users
    .filter(u => u.role === "student" && u.isActive)
    .map(u => ({
      userId: u.id, name: u.name,
      points: pointsMap.get(u.id) ?? 0,
      plantStage: computePlantStage(u.totalPoints),
      badges: u.badges,
      rank: 0,
    }))
    .sort((a, b) => b.points - a.points)
    .map((u, i) => ({ ...u, rank: i + 1 }))
    .slice(0, 20);
}

// GET /api/leaderboard/daily
router.get("/leaderboard/daily", async (req, res) => {
  const today = todayJO();
  const startOfDay = new Date(today + "T00:00:00Z");

  const logs = await db.select().from(pointsLogTable)
    .where(gte(pointsLogTable.createdAt, startOfDay));

  const pointsMap = new Map<number, number>();
  for (const log of logs) {
    pointsMap.set(log.userId, (pointsMap.get(log.userId) ?? 0) + log.points);
  }

  const users = await db.select().from(usersTable);
  return res.json(await buildLeaderboard(users, pointsMap));
});

// GET /api/leaderboard/monthly
router.get("/leaderboard/monthly", async (req, res) => {
  const month = thisMonthJO();
  const startOfMonth = new Date(month + "-01T00:00:00Z");

  const logs = await db.select().from(pointsLogTable)
    .where(gte(pointsLogTable.createdAt, startOfMonth));

  const pointsMap = new Map<number, number>();
  for (const log of logs) {
    pointsMap.set(log.userId, (pointsMap.get(log.userId) ?? 0) + log.points);
  }

  const users = await db.select().from(usersTable);
  return res.json(await buildLeaderboard(users, pointsMap));
});

// GET /api/leaderboard/alltime
router.get("/leaderboard/alltime", async (req, res) => {
  const users = await db.select().from(usersTable);
  const pointsMap = new Map<number, number>();
  for (const u of users) {
    pointsMap.set(u.id, u.totalPoints);
  }
  return res.json(await buildLeaderboard(users, pointsMap));
});

export default router;
