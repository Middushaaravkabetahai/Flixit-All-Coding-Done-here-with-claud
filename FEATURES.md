# What Flixit does

Everything below was read off the code on 28 Dec 2026, not from memory. Where
something is switched off or unfinished it says so.

---

## The five screens that ship

### 1. Today — the landing screen

Opening the app lands here. Outfits drawn as square **album covers** you flick
sideways through, with the pieces listed underneath like a track listing.

- Each cover is a mosaic of your own clothes — the top takes a tall panel down
  the left, the rest stack beside it. It holds its shape whether the outfit has
  two pieces or five.
- The deck is **seeded on the day**, so it is the same set of covers every time
  you open the app until tomorrow. Today's options, not a reshuffle on every
  glance.
- Consecutive covers never repeat, so flicking always shows a change.
- A closet with only one possible outfit gets a deck of one, not the same cover
  eight times.
- **Wear this today** goes to the Planner; **My closet** goes to the Closet.
- Empty closet gets an explanation and a route into the Closet, not a blank screen.

### 2. Closet — your wardrobe

- Photograph an item, tag it **category / colour / brand**, save it.
- Grid of everything you own, each tile deletable.
- **Scan Closet**: one photo of a rail or a wardrobe, Claude vision picks out
  each garment, you review and fix what it got wrong, then bulk-save. Beats
  adding thirty things one at a time.
- Photos live in private Supabase storage and are fetched with signed URLs.

### 3. Planner — today's outfit

- Builds a full outfit from your own clothes: **top, bottom, outerwear, shoes,
  accessory**. Outerwear and accessory are optional since not everyone owns them.
- Seeded on your user id plus the **local** date, so it is stable all day and
  rolls over at local midnight. Local rather than UTC on purpose: a UTC day
  boundary falls mid-evening in California and would change the outfit while
  you are still wearing it.
- **Switch it up** re-rolls and is guaranteed to change something — every slot
  you own more than one of will differ.
- With one item per category there is nothing to swap to, so the button is
  replaced with a line telling you to add a second top or bottom rather than
  sitting there doing nothing.

### 4. Scan — scan and price match

- Photograph an item in a shop; Claude vision identifies it.
- Offers a real shopping search for whatever it found, with the brand added
  only when the description does not already name it.
- **Nearby stores** shows an honest "coming soon" block. That needs live
  inventory from retailers and no data source exists yet, so the app does not
  guess at local prices.

### 5. Profile

- Display name and style tags, both editable.
- Privacy policy link, sign out.
- **Delete account** behind a type-DELETE-to-confirm step. It clears your
  photos from storage first, then deletes the account, which cascades to your
  profile, wardrobe and swipe history. Storage goes first on purpose: if it
  fails the account still exists and you can retry, rather than leaving files
  nobody can reach.

---

## Accounts

- Email and password sign-up and sign-in.
- **Password reset** by email, landing on a deep link (`flixit://reset-password`).
  The confirmation wording is identical whether or not the address is
  registered, so the screen cannot be used to find out who has an account.
- First login asks for a display name and style tags.
- An app-wide **error screen** with a working *Try again*, so one unhandled
  error cannot leave a release build on a blank screen.

---

## Built, working, switched off for v1

Both of these work end to end. They are hidden because the catalogue behind
them is five invented products with real brand names and made-up prices, which
Apple rejects under guideline 2.1.

| Feature | What it does |
|---|---|
| **Flixnder** | Swipe left/right on clothes. Swipes persist and train a preference profile. |
| **Style FYP** | A feed that re-ranks by the categories you swipe right on. |

One line switches both back on: `SHOW_DEAL_FEEDS` in `src/config/features.ts`.
The routes stay registered either way, so nothing else changes. Flipping it
needs real listings in `src/data/mockDeals.ts` first, which needs an approved
affiliate account.

---

## Under the hood

- **React Native + Expo**, TypeScript, one codebase for iOS, Android and web.
- **Supabase** for Postgres, auth and photo storage. Three tables — `profiles`,
  `wardrobe_items`, `swipes` — each with row-level security on, so one account
  cannot read another's wardrobe.
- **Claude Haiku 4.5** does the vision. It runs inside a Supabase edge
  function, never in the app, so the API key never ships to a phone.
- Two edge functions: `identify-clothing-items` and `delete-account`.
- **13 tests**, all passing. No test framework and no build step — node runs
  the TypeScript directly, so `npm test` works on a clean clone.
- `npm run check` is typecheck + tests + an icon drift check.
- `npm run bundle:check` bundles both platforms, which is the fastest way to
  catch a build break before paying for an EAS queue.

---

## Not done

| | |
|---|---|
| **Edge functions not deployed** | Scanning and account deletion show an error until `supabase functions deploy` runs and `ANTHROPIC_API_KEY` is set. **A reviewer will tap Scan.** |
| **No affiliate feed** | Blocks Flixnder, the FYP, and real price comparison. Needs an account a parent has to open. |
| **Nearby-store pricing** | Needs retailer partnerships. The seam is built (`src/lib/localPricing.ts`); assign a provider and the UI lights up with no other changes. |
| **No real screenshots** | Everything in `website/screenshots/` and `brand/flyers/` uses colour swatches, not garments. |
| **Nothing submitted** | No Apple Developer account yet. See `LAUNCH.md`. |

---

## The one-liner, for when someone asks

> You know how you have a closet full of clothes and still feel like you have
> nothing to wear? Flixit fixes that.

And the line that settles the confusion:

> It's a closet app, not a shopping app. Most fashion apps exist to sell you
> more clothes. Flixit is the opposite — it's about getting more out of the
> ones you already bought.
