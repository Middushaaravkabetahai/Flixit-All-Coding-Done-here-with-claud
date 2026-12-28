# App Store listing

Every field App Store Connect asks for, in the order the form asks for it.
Paste straight in. The Play Store copy is at the bottom — iOS ships first.

Character counts below were **counted by script, not estimated**. App Store
Connect's own validation is still the authority: if it disagrees, it wins.

---

## 1. App name — 30 max

```
Flixit: Your Closet, Sorted
```
`27 characters`

> Deliberately not "Flixit" alone. Apple indexes the name heavily for search
> and nobody searches a brand they have never heard of. The words after the
> colon are what someone types when they have the problem.

## 2. Subtitle — 30 max

```
Outfits from clothes you own
```
`28 characters`

Alternative, if you want "daily" in there — it is exactly on the cap, so check
it renders before committing:

```
Daily outfits from your closet
```
`30 characters`

## 3. Promotional text — 170 max

```
Scan your closet once. Every morning Flixit builds you a finished outfit from clothes you already own, and checks the price online before you buy anything new.
```
`159 characters`

> **This is the only field you can change without shipping a new build.** Use
> it for anything time-sensitive — a launch note, a press mention. It does not
> affect search ranking, so do not stuff keywords into it.

## 4. Description — 4000 max

```
You have a closet full of clothes and still feel like you have nothing to wear.

Flixit fixes that. Photograph your wardrobe once, and every morning it hands you
a finished outfit built from clothes you already own.

HOW IT WORKS

Open to today's outfits
Flixit opens on a row of outfits laid out like album covers. Flick sideways
through them, see every piece in each one, and pick the one you want to wear.

Scan your closet
Photograph your closet or a rack of clothes and Flixit picks out the individual
items, so you are not adding things one at a time. Review what it found, fix
anything it got wrong, and it saves to your wardrobe.

Get a daily outfit
Flixit builds a full outfit from your own clothes: top, bottom, outerwear,
shoes, accessory. Not feeling it? Switch it up and get another.

Check the price before you buy
See something you like in a shop? Scan it and Flixit identifies it, then helps
you check what it costs online before you pay full price.

WHY IT IS DIFFERENT

Most fashion apps exist to sell you more clothes. Flixit is the opposite. It is
about getting more out of the ones you already bought.

The average person wears about a fifth of what they own. The rest sits there
because getting dressed is a three-minute decision made half asleep, and it is
easier to reach for the same thing again.

Your wardrobe photos are private. They are stored against your account only,
never shown to other users, and never sold. There are no ads.

Built by two students in Fremont, California.

Privacy policy: https://flixit.info/privacy/
Questions: flixitteam@gmail.com
```
`1586 characters`

> Short on purpose. Almost nobody taps "more" — the first three lines are what
> actually gets read, so the hook sits there and the detail comes after.

## 5. Keywords — 100 max, comma separated, no spaces

```
wardrobe,outfit,style,organizer,planner,capsule,ootd,fashion,what to wear,stylist,dressed
```
`89 characters`

> Rules that shape this list:
> - **Never repeat a word from the name or subtitle.** Apple indexes those
>   separately, so "closet", "outfits" and "clothes" would be wasted here.
> - No spaces after commas. A space costs a character and buys nothing.
> - It may be a 100-**byte** limit rather than 100 characters. All-ASCII here,
>   so it makes no difference — but it would if you ever localise.
> - No competitor or brand names. Apple rejects for it.

## 6. URLs

| Field | Value |
|---|---|
| Support URL | `https://flixit.info` |
| Marketing URL | `https://flixit.info` |
| Privacy Policy URL | `https://flixit.info/privacy/` |

> Support URL is **required**. It must resolve and look like somewhere a person
> could get help; flixit.info has the team address on it, which is enough.

## 7. Category

- **Primary:** Lifestyle
- **Secondary:** Shopping

> Not Utilities, even though it behaves like one. Lifestyle is where people
> browse for this and the comparison set is friendlier.

## 8. Copyright

```
2026 Shaarav Jain and Maahit Anand
```

> No © symbol — App Store Connect adds it.

## 9. Age rating

**4+.** The questionnaire answers are all "None" / "No": no violence, no mature
themes, no gambling, no contests, no user-generated content shown to others, no
ads, no unrestricted web access.

> If the FYP and Flixnder are ever switched on, **retake the questionnaire**.
> Affiliate links pointing at third-party shops change the answers.

## 10. App Privacy

Must match `legal/privacy-policy.md` and the live page **exactly**. A mismatch
is a rejection.

| Data | Collected | Linked to identity | Used for tracking | Why |
|---|---|---|---|---|
| Email address | Yes | Yes | No | Account sign-in |
| Name (display name) | Yes | Yes | No | Shown in your profile |
| Photos (wardrobe) | Yes | Yes | No | Your closet and outfit suggestions |
| Product interaction | Yes | Yes | No | Ordering your own feed |
| Location | **No** | — | — | Not requested at all |
| Contacts | **No** | — | — | — |
| Payment info | **No** | — | — | — |
| Device ID / advertising ID | **No** | — | — | No ads, no analytics |

> Answer **no third-party analytics** only while that stays true. The moment
> analytics, crash reporting or affiliate click tracking is added, these answers
> and the privacy policy change in the same commit.

## 11. App Review Information

```
Flixit requires an account because the whole app is a personal wardrobe: there
is nothing to show without one.

Demo account for review:
  email: <FILL THIS IN>
  password: <FILL THIS IN>

This account already has clothing items saved, so the Today, Closet and Planner
tabs all have content on first open.

The Scan tab sends a photo to our own server function, which calls Anthropic's
Claude API to identify the clothing in it. That service does not store the
image.

This version contains no shopping feed and no affiliate links. Those screens
exist in the codebase but are switched off.

Account deletion is in the Profile tab, behind a type-DELETE-to-confirm step.
It removes the account, the wardrobe rows and the stored photos.
```

> **The demo account is not optional.** An account-gated app a reviewer cannot
> sign into is one of the most common rejections there is. Create a real one,
> put 10–15 items in it, and check you can sign in from a fresh device before
> you submit.

## 12. Screenshots

**6.9" iPhone is the primary size now** — 1320 × 2868 portrait. Apple scales a
6.9" set down for smaller devices, so one set usually covers you. A 6.5" set
(1284 × 2778) is only needed if you supply no 6.9" set. Specs move; the
uploader tells you exactly what is missing, so trust it over this table.

**You no longer need iPad screenshots.** `supportsTablet` is now `false`, which
also takes the iPad layout out of review scope.

Take these four, in this order. The first is the only one most people see.

1. **Today** — the album-cover row, filled with real clothes. The product in one picture.
2. **Planner** — a complete outfit.
3. **Closet** — a filled grid, 8–12 real items.
4. **Scan** — mid-result, with an item identified.

> Shoot on a real phone with real clothes. The ones in `website/screenshots/`
> and `brand/flyers/` are colour swatches, not garments, and cannot be used here.

## 13. Build settings already handled

- **Export compliance:** `ITSAppUsesNonExemptEncryption` is `false` in
  `app.json`. The app only makes HTTPS calls, which is the standard exemption.
  Without this you are asked the encryption question on **every** upload.
- **Sign in with Apple:** **not required.** Guideline 4.8 only triggers if you
  offer a third-party or social login. Flixit is email and password only.
- **Account deletion:** required by guideline 5.1.1(v), and already built.

---

## Before you hit submit

- [ ] Demo account created, filled with items, credentials pasted into §11
- [ ] Four screenshots at 1320 × 2868
- [ ] Both edge functions deployed and `ANTHROPIC_API_KEY` set — **otherwise
      the reviewer taps Scan and gets an error**
- [ ] Signed in once on a real device to confirm the demo account works

---

## Play Store (second, after iOS)

Everything above carries over except:

**Short description** — 80 max, Play only:
```
Photograph your closet. Get a daily outfit from clothes you already own.
```
`72 characters`

**Full description:** same as §4.

**Data safety form:** same table as §10, different wording on the form.

> Play needs at least two phone screenshots. It also needs the
> 12-testers-for-14-days closed test before production — see `LAUNCH.md`.
