# Flyers

Three pieces, same brand, different jobs. Edit the `.html`, re-render, done.

| File | Size | Where it goes | Contact details |
|---|---|---|---|
| `flixit-instagram-post.png` | 2160×2700 | Instagram feed (4:5) | none |
| `flixit-instagram-story.png` | 2160×3840 | Instagram story (9:16) | none |
| `flixit-print-flyer.png` | 2550×3300 | US Letter, hand-out | flixit.info + email |

**Neither Instagram piece carries a personal name, address or URL.** No name
or address because they are public posts. No URL because a link printed in an
image is not tappable — on Instagram the account itself is the attribution and
the bio carries the link. The print flyer is the opposite: paper has no bio, so
it needs the URL, and it uses `flixitteam@gmail.com` rather than a founder's own
address. Swap that if you want a different one; change it in
`print-flyer.html`, not in the PNG.

## Re-rendering

Everything is plain HTML and CSS. Open an `.html` in a browser to preview.
To regenerate the PNGs, screenshot each at the size in the table above at 2x.

## Three things that will bite you

**Fonts must stay inlined.** `fonts.css` carries Archivo, Bodoni Moda, Space
Mono and Work Sans as base64. That is not belt-and-braces: headless Chrome
silently ignores a Google Fonts `<link>` and falls back to DejaVu, which is how
brand exports have gone out in the wrong typefaces before. If you swap in a
`<link>`, check by measuring — render a string in the intended family and in a
deliberately nonexistent one and compare widths. Equal widths mean it did not
load.

**One saturated colour per piece.** Indigo `#3346e0` carries the headline
accent and the URL. The brand has exactly one saturated element; a second
competes with it.

**"Coming soon · iOS" is deliberate.** No hard launch date is printed on any of
these. A date on a flyer that is already in someone's hand cannot be corrected,
and the site's own date has slipped twice. Put a date on only once the build is
actually in App Store review.

## Screenshots

`shot-*.png` are from the real app. The clothing tiles are flat colour swatches
because the sandbox had no Supabase credentials — the layout, labels and counts
are real, the garments are not. **Retake these with real clothes before any
print run**; they are the one thing on the flyer that is standing in for
something.
