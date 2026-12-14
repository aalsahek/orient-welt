# Orient Welt website: handoff

Last updated: 14 Dec 2026. Live: https://aalsahek.github.io/orient-welt/ (GitHub Pages builds from `main`).

## Where things stand

Everything is on `main` (last design commit `4f7aab8`). There is no other branch; Pages publishes `main`.

Done and live:
- **Home** (`index.html`): "شريككم في تجارة المواد الغذائية" (traced-border heading, three icon cards) and
  "شراكة تفهم تجارتكم" (dark copy box, three steps with icons instead of 01–03, "تواصلوا معنا" button).
  Faint star grid behind the whole page below the hero.
- **Orient Welt** (`about.html`): "رحلة موثوقة من الشرق إلى أوروبا" centred, with a three-stop route
  (anchor, ship, truck): a glowing light travels the dashed line and each stop's wreath grows as it arrives.
  New closing card above the footer.
- **Contact** (`contact.html`): warm hero and team photos, team portrait placeholders
  (`assets/images/team/placeholder.svg`), phone and email on separate lines, map section with an address card.
- **Products** (`products.html`, `products-de.html`): below the carousel only. Star grid, traced heading panel
  with subtitle (en/de/ar in `js/translations.js`), gold filter pills with icons, gold weight tags, closing card.
  The product cards themselves were deliberately left as they were (Mustafa's call).
- **Shared**: warm golden glass navbar, gold buttons (`.btn-light`, `.btn-light-outline`), gold ring on the
  selected language.

## Next up (Mustafa's list)

1. Translate the Products page into Arabic (design first, then translation).
2. "More things to be updated and improved": not specified yet; ask.
3. Optional ideas raised but not done: Products closing card has no WhatsApp button or invitation line
   (would need new text in en/de/ar); product cards could move to the dark-glass style (preview exists, see
   below); "Send Inquiry" (green) and card "Details" buttons are not gold.
4. Real team photos: send square, face-centred photos and swap `placeholder.svg` per person in `contact.html`.

## The design language (keep to it)

- **Brand colours only** (from `Orient-Welt-Brand-Brief.pdf`): gold `#f7be49`, blue `#177bb2`, green `#88c345`,
  mint `#AFE1AF`. Text on dark glass: cream `#f5ede1` and gold. No red/terracotta.
- **Patterns** are CSS variables in `css/style.css` (block starting `body[data-page="home"], …contact, …about,
  …products {`): `--ow-lattice` (eight-point star grid, background only, opacity .12, faded at left/right),
  `--ow-disc`, `--ow-frame` (wreath fallback), `--ow-divider` (two slender wheat ears), `--ow-sprout`
  (horizontal leaf sprig). Mustafa rejected Islamic stars as ornaments (fine as the faint background), kilim
  motifs, mixed leaf-and-grain vines, bold shapes and vertical leaves.
- **Growing wreath**: `initWreaths()` in `js/main.js` injects an inline SVG (`OW_WREATH`) into
  `.home-partner .contact-reach-icon`, `.home-commitment-number`, `.map-address-icon`. Stems draw up, grains and
  leaves sprout in order. Start delay per element is `--wd` in CSS. Generator:
  scratch script `wreath_anim.py` (not in the repo; rebuild from the `--ow-frame` geometry if needed).
- **Scroll reveal**: `initScrollReveal()` adds `.in-view`, threshold .2 with `rootMargin: 0px 0px -30% 0px`
  (Mustafa wanted animations to start once ~30% up the screen).
- **Motion taste**: overlapping, eased, alive; never step-by-step or linear. Reduced-motion fallbacks exist for
  every animation.

## Working notes

- Preview locally with a no-cache server on port 8765 (a cached page once hid changes from Mustafa).
- Bump `css/style.css?v=`, `js/main.js?v=` and `js/translations.js?v=` in all five HTML files after changes
  (now v=63, v=43, v=2).
- Mustafa reviews on localhost before every push; push only on his explicit OK. Large image pushes may need
  `git -c http.postBuffer=157286400 push`.
- `css/style.css` still holds unused old rules (`.why-*`, `.partnership*`, `.contact-signal*`); safe to clean up.
- Products card redesign preview (not built): Claude artifact
  https://claude.ai/artifact/29msdRFQ6eDmKqrePBSRY1
