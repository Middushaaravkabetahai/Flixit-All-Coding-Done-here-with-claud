# Deploying the two edge functions

**Do this before you submit to the App Store.** Until it is done, Scan and
Delete Account both fail with an error, and a reviewer tapping Scan is a
rejection rather than a bug report.

Ten minutes, once. You never have to do it again unless the function code
changes.

---

## What you need first

- The Supabase project that the app already uses
- An Anthropic API key from **console.anthropic.com** — a separate, paid
  account from Supabase. Each scan costs a fraction of a cent.

---

## The commands

```bash
# 1. Install the CLI (once per machine)
npm install -g supabase

# 2. Sign in — opens a browser
supabase login

# 3. Link this folder to your project.
#    The ref is the string in your dashboard URL:
#    https://supabase.com/dashboard/project/REF_IS_THIS_BIT
supabase link --project-ref <your-project-ref>

# 4. Give the functions the Anthropic key
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

# 5. Deploy both functions
supabase functions deploy identify-clothing-items
supabase functions deploy delete-account
```

Run these from the repo root — the folder with `supabase/` in it — not from
inside `supabase/functions/`.

---

## Check it worked

```bash
supabase secrets list       # ANTHROPIC_API_KEY should be listed
supabase functions list     # both functions, status ACTIVE
```

Then the real test, which is the only one that counts:

1. Open the app, go to **Scan**, photograph any item of clothing.
2. It should name the garment. If it shows an error instead, the function is
   not reachable or the key is wrong — read the logs:
   ```bash
   supabase functions logs identify-clothing-items
   ```

---

## Three things that will waste your time

**Do not set `SUPABASE_URL`, `SUPABASE_ANON_KEY` or `SUPABASE_SERVICE_ROLE_KEY`.**
The `SUPABASE_` prefix is reserved and those three are injected into every
function automatically. Trying to set one is rejected. `delete-account` reads
the service role key from the injected value — it is already there.

**`ANTHROPIC_API_KEY` is the only secret you need to set.** `CLAUDE_MODEL` is
optional; without it the function uses `claude-haiku-4-5-20251001`, which is
what you want.

**Never put the key in `.env`, `app.json` or any committed file.** It belongs
only in `supabase secrets set`. A key in the repo is a key on GitHub, and
Anthropic will revoke it.

---

## If you change a function later

Just redeploy that one:

```bash
supabase functions deploy identify-clothing-items
```

Secrets persist. You do not need to set the key again.

---

## What each function does

| Function | Called from | Why it exists |
|---|---|---|
| `identify-clothing-items` | Scan tab, Scan Closet | Runs the Claude vision call **server-side**, so the API key never ships inside the app where anyone could pull it out of the bundle. |
| `delete-account` | Profile → Delete account | Identifies you from your login token, never from the request body, so nobody can delete someone else's account. Clears your photos first, then the account row. |
