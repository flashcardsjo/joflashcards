import express, { type Express } from "express";
import cors from "cors";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";

const PgSession = connectPgSimple(session);

const app: Express = express();

// Trust the Replit reverse proxy so secure cookies work over HTTPS
app.set("trust proxy", 1);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const isProduction = process.env.NODE_ENV === "production";

// Replit always serves over HTTPS (both dev preview and deployed).
// Use secure + sameSite:none so cookies work inside the Replit preview iframe
// (browsers treat iframe cookies as third-party and block them without sameSite:none).
const isReplit = !!process.env.REPL_ID;

app.use(
  session({
    store: new PgSession({
      conString: process.env.DATABASE_URL,
      tableName: "session",
      // Table is pre-created via migration — do NOT use createTableIfMissing
      // because esbuild bundles only JS, not the table.sql file that option needs
    }),
    secret: process.env.SESSION_SECRET ?? "edugrove-secret-2025",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isReplit || isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      sameSite: isReplit || isProduction ? "none" : "lax",
    },
  }),
);

app.use("/api", router);

export default app;
