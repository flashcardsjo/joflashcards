# EduGrove — إيدوغروف

منصة تعليمية تفاعلية مستوحاة من أطلال أم قيس الرومانية في شمال الأردن. يزرع كل طالب نبتة افتراضية على الخريطة تنمو مع تقدمه التعليمي عبر نظام بطاقات الدراسة.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000/8080)
- `pnpm --filter @workspace/edugrove run dev` — run the frontend (Vite)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + TailwindCSS + shadcn/ui
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec → React Query hooks)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/edugrove/` — React + Vite frontend (path: `/`)
- `artifacts/api-server/` — Express API server (path: `/api`)
- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI spec
- `lib/api-client-react/src/generated/` — auto-generated hooks (do NOT edit manually)
- `lib/db/src/schema.ts` — Drizzle ORM schema (source of truth for DB)

## Architecture decisions

- Contract-first API: OpenAPI spec drives both server validation (Zod) and client hooks (React Query via Orval)
- Card flip page (`/flip/:setId`) is fullscreen — no student sidebar — to allow the Canvas map to show through behind the card with opacity slider
- Plant growth system: 5 stages based on total points (0→seed, 20→sprout, 40→small, 60→medium, 80→full bloom)
- Serial number format: `USERCODE-SETID-CHAPTERID-SETCODE2-SEAL` — generated server-side by admin
- Admin auth via separate `/api/auth/admin-login` with password (env: `ADMIN_PASSWORD`)

## Product

### Student Features
- Umm Qais Canvas map — interactive SVG canvas showing all students' plants; click to place your plant on first login
- Plant growth — visual growth through 5 stages as student earns points (reviewing cards correctly)
- Card flipper — full-screen card review with opacity slider (see map/plant through the card)
- Serial number store — enter serial codes from teacher to unlock card sets
- Competitions — daily challenge + daily/monthly/alltime leaderboards
- Progress page — plant growth timeline, points log, stats
- Profile — edit name/email/password, view badges
- Settings — menu side, animation intensity, default card opacity

### Admin Features (at `/admin/login`)
- Dashboard — stats (students, sets, serials, points), top 10 leaderboard
- Cards management — create chapters/sets, add bulk cards (tab-separated format)
- Students — view all students, toggle active/disabled
- Serials — generate serial codes per set+user, disable unused ones
- Daily challenge — set which card set is today's challenge

## Test Accounts
- Student: `student@test.com` / `Test@123` (7 sets redeemed: IDs 1,2,3,7,8,9,10)
- Admin: `/admin/login` — use the `ADMIN_PASSWORD` env var (default: `Admin@123`)

## Seeded Data (as of 2026-05-20)
- Subject 5: التاريخ → chapters 3,4 → sets 1 (14 cards), 2 (13 cards), 3 (11 cards)
- Subject 12: اللغة العربية → chapters 9,10 → sets 7 (8 cards), 8 (7 cards)
- Subject 13: اللغة الإنجليزية → chapter 11 → set 9 (10 cards)
- Subject 14: التربية الإسلامية → chapter 13 → set 10 (8 cards)
- Daily challenge: set 1 (أعمدة أم قيس والمعابد)

## User preferences

- Arabic RTL interface throughout
- Umm Qais / ancient Jordan ruins aesthetic
- Teal (#26A69A) primary, warm amber accent for points

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change
- Serials are generated per user (userId) + setId — each serial is tied to a specific student
- The Canvas map is drawn via HTML5 Canvas API (not SVG) with a requestAnimationFrame loop
- Always set SESSION_SECRET in env before deploying
- Admin login doesn't use email — it only uses a shared password

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
