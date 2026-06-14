# Captain's Log

**A sovereign AI-assisted journaling and thought organization system.**

> Because Privacy is Very Important. Your keys. Your data. Your choice.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Environment variables

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `OPENAI_API_KEY` | OpenAI API key |

### 3. Database setup

Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.

### 4. Dev server

```bash
npm run dev
```

---

## Privacy Model

Journal entries are AES-256-GCM encrypted in the browser before transmission.
The passphrase and derived key never leave the browser.

> **If you lose your passphrase, your encrypted data cannot be recovered.**

---

## Pages

| Route | Description |
|---|---|
| `/` | Landing page |
| `/login` | Sign in / Sign up |
| `/dashboard` | Journal entry list |
| `/log/new` | New journal entry |
| `/log/[id]` | View / edit entry + AI reflection |
| `/memory` | Memory map |
| `/import` | Import AI memory |
| `/settings/privacy` | Privacy info |
| `/settings/export` | Export data |
| `/settings/delete` | Delete account |
| `/about` | About |
| `/privacy` | Privacy policy |
| `/roadmap` | Sovereignty roadmap |

---

## Security Notes

- Zero plaintext journal storage on server
- RLS policies on all Supabase tables
- AI routes: auth required + rate limit (20 req/hour/user)
- Security headers in next.config.ts

---

## Roadmap Tiers

1. Cloud-hosted encrypted journal (current)
2. Bring-your-own-storage
3. Self-hosted
4. Local AI processing
5. Sovereign network sync + decentralized identity
