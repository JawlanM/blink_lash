# Blink Lash

A booking and operations platform for a lash studio — client booking, staff scheduling, and business administration in one app. Live at [blinklash.org](https://blinklash.org).

## What it does

**For clients** — book an appointment in a few taps: pick a service, see a calendar with availability highlighted, choose an artist and time slot, and get a confirmation email. No account password, no phone call.

**For staff** — see upcoming and past shifts, mark bookings complete or no-show, and check off deposits and payments.

**For the studio owner** — a full admin console:
- Manage services (pricing, duration, images)
- Manage staff: invite by email, set weekly availability, activate/deactivate
- View and filter all bookings, update statuses, mark paid
- Client directory with booking history
- Revenue, no-show rate, and staff ranking on a live dashboard
- Site content (hero copy, hours, address, socials) editable without a redeploy

**Automated in the background** — booking confirmations, staff notifications, 24-hour reminder emails, and GST invoices are sent automatically; no manual follow-up.

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router, Server Actions, Turbopack)
- **TypeScript** end to end
- **PostgreSQL** via **[Prisma](https://www.prisma.io)**, hosted on **[Supabase](https://supabase.com)**
- **[NextAuth v5](https://authjs.dev)** — passwordless email (magic link) auth via **[Resend](https://resend.com)**
- **Supabase Storage** for service/hero images
- **Tailwind CSS v4** with a small custom design system (`components/ui`)
- Deployed on **[Vercel](https://vercel.com)**, DNS on **Cloudflare**

## Local development

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL, AUTH_SECRET, AUTH_RESEND_KEY, etc.
npx prisma migrate deploy
npm run dev
```

App runs at `http://localhost:3000`.

Useful scripts:

```bash
npm run build   # runs pending migrations, then builds for production
npm run lint
```

## Project structure

```
app/
  (public)         client-facing home page, booking wizard
  admin/            owner dashboard — services, staff, clients, shifts, settings
  staff/            staff shift view
  client/           client's own appointments
  api/               route handlers (admin CRUD, cron)
components/
  ui/                shared design-system primitives (Button, Card, Calendar, icons, ...)
lib/                 availability logic, email, invoicing, timezone helpers
prisma/              schema and migrations
```

## Deployment

Auto-deploys from `main` via Vercel. A daily cron job (`vercel.json`) hits `/api/cron/reminders` to send 24-hour appointment reminders, authenticated with `CRON_SECRET`.
