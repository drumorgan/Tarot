# Cartomante — Foundational Setup

Everything here is done from a **browser** (iPad-friendly). No local CLI is
required anywhere: GitHub Actions deploys both the site (FTP → InMotion) and
the Supabase Edge Function.

Work through the sections in order. Each produces one or more values — collect
them as you go; Section 5 is where they all get entered as GitHub secrets.

---

## 1. Supabase — create the project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Name: `cartomante`. Pick a region near you. Set a strong **database password**
   (save it in a password manager — you won't need it for this setup, but you
   will if you ever run migrations from CI).
3. Once the project is provisioned, open **Project Settings → API** and collect:
   - **Project URL** → this is `VITE_SUPABASE_URL` (e.g. `https://abcdefgh.supabase.co`)
   - **anon / public key** → this is `VITE_SUPABASE_ANON_KEY`
   - The **project ref** is the subdomain part of the URL (`abcdefgh`) → this is `SUPABASE_PROJECT_REF`

## 2. Database — run the migration

1. Dashboard → **SQL Editor** → **New query**.
2. Paste the entire contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   and click **Run**.
3. Verify: **Table Editor** should now show `readings` and `user_credits`,
   both with RLS enabled (shield icon).

## 3. Auth — email OTP (the 6-digit code flow)

The app signs users in with a **6-digit code**, not a magic-link redirect
(redirects drop iPad Safari sessions). Two things to configure:

1. **Enable the provider:** Dashboard → **Authentication → Providers → Email**.
   Make sure **Email** is enabled. "Confirm email" can stay on.
2. **Put the code in the email** ⚠️ *the one everyone misses*:
   Dashboard → **Authentication → Email Templates → Magic Link**.
   The default template only contains a link (`{{ .ConfirmationURL }}`).
   Replace the body with something like:

   ```html
   <h2>Your Cartomante code</h2>
   <p>Enter this code to sign in:</p>
   <h1>{{ .Token }}</h1>
   <p>It expires in one hour. If you didn't request this, ignore this email.</p>
   ```

   `{{ .Token }}` is the 6-digit OTP. Without it in the template, users get an
   email with no code and can never log in.
3. Optional: **Authentication → Settings** — check the OTP expiry (default 1
   hour is fine).

> **Rate-limit note:** Supabase's built-in email sender is limited to a
> handful of emails per hour — fine for testing, not for real users. Before
> sharing the app, plug in custom SMTP (**Project Settings → Auth → SMTP**);
> a free [Resend](https://resend.com) or Brevo account works.

## 4. Anthropic — API key → Edge Function secret

1. Get an API key at [console.anthropic.com](https://console.anthropic.com) →
   **API Keys** (`sk-ant-...`).
2. Dashboard → **Edge Functions → Secrets** (or Project Settings → Edge
   Functions) → add:

   | Name | Value |
   |---|---|
   | `ANTHROPIC_API_KEY` | `sk-ant-...` |
   | `CARTOMANTE_MODEL` *(optional)* | e.g. `claude-sonnet-5` — omit to use the default `claude-sonnet-4-6` |

   Secrets are available to the function as soon as it's deployed — no
   redeploy needed to change them later.

## 5. GitHub — repository secrets

Repo → **Settings → Secrets and variables → Actions → New repository secret**.
Create all of these:

| Secret | Value | From |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://<ref>.supabase.co` | Section 1 |
| `VITE_SUPABASE_ANON_KEY` | anon public key | Section 1 |
| `SUPABASE_PROJECT_REF` | `<ref>` (subdomain only) | Section 1 |
| `SUPABASE_ACCESS_TOKEN` | personal access token | [supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens) → **Generate new token** |
| `FTP_SERVER` | FTP hostname | Section 6 |
| `FTP_USERNAME` | FTP account user | Section 6 |
| `FTP_PASSWORD` | FTP account password | Section 6 |
| `FTP_SERVER_DIR` | `./` (see Section 6) | Section 6 |

The first four power the site build and the Edge Function deploy; the last
four power the FTP upload to InMotion.

## 6. InMotion cPanel — subdomain + FTP account

1. **Subdomain:** cPanel → **Domains** (or **Subdomains**) → create
   `cartomante` under `girovagabondo.com`. Note the **document root** it
   assigns (e.g. `public_html/cartomante.girovagabondo.com` or
   `public_html/cartomante`). If the domain's DNS is hosted at InMotion, the
   subdomain resolves automatically — nothing else to do. Give it a few
   minutes to propagate.
2. **FTP account:** cPanel → **FTP Accounts** → create a new account, e.g.
   `deploy@girovagabondo.com`, and — important — set its **directory** to the
   subdomain's document root from step 1. Scoping the account to that folder
   means:
   - `FTP_SERVER_DIR` is simply `./`
   - a leaked key can only ever touch the Cartomante folder
3. Values for Section 5:
   - `FTP_SERVER`: usually `ftp.girovagabondo.com` (cPanel shows the exact
     hostname under FTP Accounts → Configure FTP Client)
   - `FTP_USERNAME`: the full user, e.g. `deploy@girovagabondo.com`
   - `FTP_PASSWORD`: what you set
   - `FTP_SERVER_DIR`: `./`
4. **HTTPS:** InMotion's AutoSSL usually covers new subdomains automatically
   within an hour. Check cPanel → **SSL/TLS Status**; run AutoSSL manually if
   the subdomain shows as uncovered. (Supabase requires the app be served
   over HTTPS for auth to behave.)

## 7. First deploy

Both workflows trigger on pushes to `main`:

- **Deploy** (`deploy.yml`) — builds the site with Vite and FTPs `dist/` to InMotion.
- **Supabase Edge Functions** (`supabase.yml`) — deploys `cartomante-read`.

So: merge the feature branch into `main` (open a PR from
`claude/vibrant-thompson-jwujac` or merge it directly), then watch the
**Actions** tab. Both workflows can also be run manually from the Actions tab
via **Run workflow** — useful for redeploying without a code change.

## 8. Smoke test

Open `https://cartomante.girovagabondo.com` and walk through:

1. **Auth:** enter your email → code arrives → code logs you in.
   *(No email? → Section 3 step 2, the `{{ .Token }}` template.)*
2. **Reading:** pick a reader + Single Card spread → Begin. If this errors,
   the toast will say why (usually the readings table / RLS — Section 2).
3. **Card interpretation:** pick any card → "Read the Message". This exercises
   the full chain: site → Edge Function → Anthropic. An error toast here
   means the function isn't deployed (Section 7) or `ANTHROPIC_API_KEY`
   isn't set (Section 4).
4. **Resume:** mid-reading, reload the page — it should drop you back where
   you were.
5. **Synthesis:** finish the reading → synthesis appears → "The Full Reading".

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Missing Supabase config" toast | `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` secrets absent at build time — set them, re-run Deploy |
| OTP email never arrives | Built-in sender rate limit (wait an hour) or wrong template; check Authentication → Logs |
| Code arrives but "Token has expired or is invalid" | Template is sending `{{ .ConfirmationURL }}`'s hash instead of `{{ .Token }}`, or the code was typed after expiry |
| "Reader unreachable (HTTP 404)" toast | Edge Function not deployed — run the Supabase workflow from the Actions tab |
| "Anthropic error 401" toast | `ANTHROPIC_API_KEY` secret missing/wrong in Supabase Edge Function secrets |
| Deploy workflow green but site is old | `FTP_SERVER_DIR` pointing at the wrong folder — verify the FTP account's directory matches the subdomain document root |
| Site loads without styles/JS | Files landed in a subfolder — same `FTP_SERVER_DIR` check |
