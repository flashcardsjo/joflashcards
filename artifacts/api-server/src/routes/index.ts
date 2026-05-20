import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import subjectsRouter from "./subjects";
import cardSetsRouter from "./cardSets";
import cardsRouter from "./cards";
import purchasesRouter from "./purchases";
import competitionsRouter from "./competitions";
import leaderboardRouter from "./leaderboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(subjectsRouter);
router.use(cardSetsRouter);
router.use(cardsRouter);
router.use(purchasesRouter);
router.use(competitionsRouter);
router.use(leaderboardRouter);
router.use(adminRouter);

export default router;
