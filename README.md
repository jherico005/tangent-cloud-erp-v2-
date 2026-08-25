# Tangent — ERP Starter

A fresh start, built with Next.js 14 (App Router) + Supabase, from the ground up.

## Design identity
"Tangent" is taken literally: a straight line touching a curve at exactly one
point — the moment planning meets the field. That mark (`components/TangentMark.tsx`)
is reused as the logo, stat-card accents, and login hero, instead of a generic
dashboard template. Palette: graphite ground, warm chalk text, copper as the one
working accent, verdigris for live/positive signals. Type: Space Grotesk for
headers, Inter for body, IBM Plex Mono for data/timestamps.

## What's inside
- `app/` — Dashboard, Dispatching, Audit logs, eFSR viewer, IMS logs, POSPrep logs,
  Pending summary, Support logs, Inventory, Directory, Messages, Login (App Router)
- `app/dispatching/` — queue tabs (pending/dispatched/completed/all), search, and
  bulk "dispatch selected" over `service_requests`, all realtime
- `components/LogTable.tsx` / `StatusBadge.tsx` — shared table + status pill used
  across the six log-style modules, so each page is just column config, not repeated markup
- `lib/supabase/` — client.ts (browser), server.ts (RSC/Server Actions, cookie-based),
  middleware.ts (session refresh), admin.ts (service-role, server-only)
- `hooks/` — useMessages (realtime chat), useInventory (realtime stock)
- `sql/schema.sql` — tables, RLS policies, realtime publication, auth-sync trigger, seed data
- `middleware.ts` — keeps auth session alive across every request (the thing most
  starter kits skip, causing "logged in on client, logged out on server" bugs)

## Setup

1. **Install**
   ```
   npm install
   ```

2. **Env vars** — copy `.env.local.example` to `.env.local` and fill in your
   Supabase project's URL + keys. On Vercel, set the same three vars in
   Project Settings → Environment Variables (Production + Preview + Development),
   then redeploy — Vercel does not hot-apply new vars to an existing deployment.

3. **Database** — paste `sql/schema.sql` into the Supabase SQL Editor and run it.
   This creates all tables, enables RLS with demo-permissive policies, adds
   `messages`/`products`/`jobs`/`users` to the realtime publication, and wires
   up the `auth.users → public.users` sync trigger.

4. **Run**
   ```
   npm run dev
   ```

## Notes for going past demo
- RLS policies are currently `using (true)` for a working demo. Before real
  users touch this, scope them with `auth.uid()` checks (e.g. a user can only
  update their own row; jobs are scoped to an org/team).
- Login uses Supabase magic-link auth (`signInWithOtp`). Swap in
  password/OAuth if you'd rather.
