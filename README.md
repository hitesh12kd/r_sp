# A Surprise For You — New Year 2027 Interactive Experience

A personalized, minimalist, cinematic 9-stage romantic New Year 2027 website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase** (Database, Auth, RLS), and **Resend** (server-side email notifications), ready to deploy on **Vercel**.

---

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your credentials (see sections below):
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the 9-stage experience, and [http://localhost:3000/admin](http://localhost:3000/admin) for the private dashboard.

---

## 1. Personalization (Single Config File)

Edit **`src/config/website.ts`** to customize everything without touching any component:

- `herName`, `herNickname`, `senderName`
- `welcome`, `newYear`, `aboutHer` (compliments + 3–5 photo slots), `letter`
- `dateInvitation`, `datePlanner` (vibes: **Café, Movie, Dinner, Surprise** — no long-drive option)
- `celebration`, `confession`, `proposal` (question, thank-you message, respectful "I need some time" message)
- `backgrounds` (per-stage photographic backdrop paths)
- `music` (custom MP3 path or built-in ambient felt-piano fallback)

### Adding Her Real Photographs
1. Drop 3–5 real photos into `public/images/her/` (e.g., `photo-1.jpg`, `photo-2.jpg`).
2. Update `aboutHer.photos[].src` in `src/config/website.ts` from `null` to `"/images/her/photo-1.jpg"`, etc.

### Adding Custom Background Music
1. Drop a legally usable instrumental MP3 into `public/music/our-song.mp3`.
2. Update `music.src` in `src/config/website.ts` from `null` to `"/music/our-song.mp3"`.
3. While `music.src` is `null`, the site uses a soft built-in Web Audio API ambient piano prelude that respects autoplay rules and fades smoothly in/out.

---

## 2. Supabase Setup (Database + RLS + Admin Auth)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of **`supabase/schema.sql`**, and click **Run**.
   - Creates `date_responses`, `proposal_responses`, and `admin_users`.
   - Enables Row Level Security (RLS) so `anon` visitors can **never** read private responses.
   - Enforces `UNIQUE (submission_key)` idempotency to prevent duplicate submissions.
3. Create your private admin login in **Authentication → Users → Add user → Create new user** (email + strong password).
4. Register that user as an admin in the SQL Editor (replace with your email):
   ```sql
   insert into public.admin_users (user_id, email)
   select id, email from auth.users where email = 'you@example.com'
   on conflict (user_id) do nothing;
   ```
5. Copy these values from **Project Settings → API** into `.env.local` (and Vercel Environment Variables):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose publicly!)*
   - `ADMIN_EMAILS=you@example.com`

---

## 3. Resend Email Notifications

1. Create an account and API key at [resend.com](https://resend.com).
2. Set in `.env.local` (and Vercel):
   - `RESEND_API_KEY=re_...`
   - `RESEND_FROM_EMAIL=New Year Surprise <onboarding@resend.dev>` *(or your verified domain)*
   - `NOTIFICATION_TO_EMAIL=you@example.com`
   - `INTERNAL_NOTIFICATION_SECRET=<random-32-char-secret>`
3. Separate HTML + plain-text emails are sent server-side after confirmed database saves for:
   - **Date Planner submissions**
   - **Final Proposal responses**
4. If Resend fails or isn't configured yet, the database submission is **never lost**.

---

## 4. Deploy to Vercel

1. Push this project to a private GitHub repository.
2. Import the repository into [vercel.com](https://vercel.com).
3. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy!

---

## Verification Checklist

- [x] `npm run typecheck`
- [x] `npm run lint`
- [x] `npm run build`
- [ ] Configure real Supabase + Resend env vars before sharing the link with her
- [ ] Replace `[HER NAME]`, letter, compliments, and `public/images/her/` photos
