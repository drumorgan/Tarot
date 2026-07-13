# Cartomante

A tarot reading app powered by real, physical cards and a cold-reading AI engine.
You shuffle and draw your own deck; the app guides you position by position, the
reader interprets each card and asks a question, and a final synthesis ties the
whole reading together.

**Live:** cartomante.girovagabondo.com
**Stack:** Vanilla JS + Vite · Supabase (Auth + Postgres + Edge Function) · GitHub Actions FTP → InMotion cPanel

## How it works

```
auth → setup → shuffle → reading → responding → [loop] → synthesis → complete
```

- **setup** — pick a reader personality and a spread
- **shuffle** — intro quote + opening question (first context, before any cards)
- **reading** — ghost-card slot + card picker (suit filter, search, orientation)
- **responding** — interpretation + optional reply, then advance
- **synthesis** — final call over the full conversation
- **complete** — full summary + synthesis

The conversation (`messages`) is the product. The reader personalities use
cold-reading methodology: universal truths early, the querent's own shared
details fed back through the cards later. The exact prompts live in
`src/data/personalities.js`.

Every turn is saved to Supabase, so a refresh or accidental close resumes the
reading where you left off.

## Local development

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

## Setup & deployment

**See [SETUP.md](SETUP.md)** — the complete browser-only walkthrough (Supabase
project, database, email-OTP auth, Anthropic key, GitHub secrets, InMotion
subdomain + FTP). No local CLI needed anywhere.

Once configured, pushes to `main` trigger two GitHub Actions workflows:
`deploy.yml` (Vite build → FTP to InMotion) and `supabase.yml` (Edge Function
deploy). Both can also be run manually from the Actions tab.

## Notes for the developer

- **No DevTools.** All errors surface via `showToast(msg, 'error')` — never
  console-only. See `src/toast.js`.
- **No card is used twice** in a reading — the picker filters out drawn cards.
- **Always end positive** — the personalities are instructed to close on uplift.

Not in Phase 1: credits/payment, shareable links, reading history, photo
(vision) interpretation.
