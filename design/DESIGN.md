# Portfolio German Giorgio — DESIGN.md

The design record for the page: what was decided, from what evidence, and what it departs from.

## 0. Status

| Field | Value |
|---|---|
| Version | 1.0.0 |
| Owner | German Giorgio |
| Last reviewed | 2026-12-07 |
| Applies to | Web, one-page portfolio |
| Market & audience | Argentina / LatAm · Spanish (es-AR) · WhatsApp-first contact |
| Primary language | `es` (`<html lang="es">`) |
| Surface mode | Persuade |
| **Expression register** | **R3 Expressive** — the hire decision is craft-led and the asset budget (real portrait + three live products) supports it |
| **Interaction depth** | **I2 Functional** — form with validation and a success state; a scoped brief builder is the identified next step |
| **Design language** | `dark;achromatic;serif;airy;square;photo;left;choreographed;solid` |
| Mode | Standard |
| Token source | The existing CSS custom-property layer in `src/styles.css` (adopted; not duplicated into DTCG JSON) |
| Build | `npm run build` |

## 1. Foundations of intent

**The memorable thing:** he builds real things and can show them working.

| We are | We are not | Visual consequence |
|---|---|---|
| Precise, editorial, technical | A Dribbble concept, a template, an "AI-generated" page | Hairlines and mono micro-labels do the structure; one big serif carries voice |
| Proof-led | Claim-led | Three live products lead section 02; no invented metrics, no skill percentages |
| Warm but not cute | Playful gradients, mascots, glow blobs | B/W portrait that returns to colour on hover; one acid accent used only where action or emphasis is real |

**Direction: "Editorial proof"** — a Swiss-grid reading surface (hairline rules, numbered index labels, mono metadata)
carrying a single expressive voice (Instrument Serif display with italic accents) and one photographic anchor (the
portrait), where the work itself — three live products — is the loudest thing on the page.

**Design language** (`design-language.md` §4): `dark;achromatic;serif;airy;square;photo;left;choreographed;solid`

```
Market: dark;low;grotesk;medium;square;none;left;functional;hairline — from 4 pages:
        https://brittanychiang.com https://leerob.io https://midu.dev https://rauno.me
Splits: surface (dark×2 / light×2) · chroma (low×3 / achromatic×1) · density (medium×2 / tight×1 / airy×1) ·
        radius (square×2 / round×2) · imagery (none / illustration / photo / type — all four differ) ·
        layout (left×2 / grid / asymmetric) · motion (functional×3 / choreographed×1) · controls (hairline×3 / solid×1)
Departs on: type (serif — the only unanimous axis of the category is grotesk; the serif is the page's voice and the
        reason it is not the fourth minimalist grotesk portfolio in a row)
        motion (choreographed — R3 was chosen for the craft-led hire decision; the 1:3 split still lists one page
        in the category that moves, so the departure is small)
        chroma (achromatic + one accent — a 3:1 split; the lime covers under 5% of pixels, so the page reads
        achromatic with an accent rather than "low chroma everywhere")
Market opening: h-left;panel-none;img-right · Opening: h-left;panel-none;img-right (matches)
Measured after the build (`shoot.py --profile`): dark;achromatic;serif;airy;square;photo;left;functional;solid
Nearest calibration point: "quiet editorial", turned dark — the departure from its untouched default is that the
        anchor is real photography and the only saturated value is a brand hue (#d6ff4b), not the reflex cream page.
```

Differences between the declared and the measured line, and which one is right: `motion` reads `functional` in the
automated profile because the measurement renders the page without its scripts, while the page runs anime.js
reveals, a preloader gate and Lenis smooth scroll; `choreographed` is the true value and is kept. `controls` and
`chroma` were corrected to the measured words (`solid`, `achromatic`), because the primary button really is filled
and the accent really is a spot colour, not a low-chroma wash.

**References** (each with what was taken):

| # | Source | Type | Taken | Serves |
|---|---|---|---|---|
| R1 | https://midu.dev | Local market (Spanish-language dev) | Numbered mono index labels, dark low-chroma surface with one accent, generous type scale | Label system, section index |
| R2 | https://brittanychiang.com | Global dev portfolio | Heading-left opening, project list as the first proof, restrained chrome | Opening skeleton, work-first order |
| R3 | https://leerob.io | Global dev portfolio | Reading measure and quiet secondary text hierarchy | Ledger density, muted text roles |
| R4 | https://rauno.me | Interaction craft | Detail spent on behaviour, not decoration | Hover and reveal discipline |
| R5 | Müller-Brockmann, *Grid Systems in Graphic Design* (1981) | Non-UI (print) | Hairline grid, numbered sections, one dominant column | Page grid, section rhythm |
| R6 | Peter Lindbergh B&W editorial portraiture | Non-UI (photography) | Grayscale figure against a dark field, colour returned only on interaction | Hero portrait treatment |

Gap, stated rather than hidden: only one page in the sample is from the Spanish-language market. The sample is thin
there, so the local conventions come from the brief (WhatsApp-first contact, Córdoba/GMT-3 base) rather than from a
second measured Spanish-language page.

**Anchor type:** photograph (the portrait) + product (the three case screenshots). The page does not need stock imagery;
the only photographic asset is the real one.

**Alternative considered — "Developer tool"** (`dark;achromatic;grotesk;medium;soft;product;centered;choreographed`):
a black page, Inter, one terminal screenshot and a monospace feature grid. One register away, cheaper to build, and
exactly the calibrated default of the category. Rejected because it erases the person, which is the only thing this
page has that a GitHub profile does not.

## 2. Art direction

- **Portrait:** real photo, grayscale + slight contrast, bottom-masked into the canvas; colour returns on hover/focus.
  One image, three-match tested: shows the person, matches the editorial direction, and matches the honest-content rule
  (it is really him).
- **Product:** the three live sites in browser chrome, real screenshots from `public/assets/showcase/`, no mock data.
  First one eager (`fetchpriority="high"`), the rest lazy.
- **Type:** Instrument Serif only for display and project names; Inter for reading; JetBrains Mono for labels, indices
  and metadata. No serif body copy.
- **Colour:** near-black canvas, one acid lime accent (`#d6ff4b`) reserved for action, the availability dot, the active
  nav index and italic emphasis in section titles. Neutrals tinted toward the accent hue, not neutral grey.
- **Rules:** 1px hairlines are the primary structural device. They separate, they do not decorate.

## 3. Layout

- Container 1240 px, four sections (Inicio · Trabajo · Stack · Contacto) + footer.
- Section 02 is the page's centre of gravity: three cases as full-width rows with the device alternating sides, each
  row a screenshot on one side and the case record (name, what it does, stack, live link) on the other.
- The live GitHub feed is demoted to a compact list at the end of section 02, under a "más repositorios" label: rows,
  not cards, so the two devices do not compete.
- Section 03 (Stack) is a ledger: group name in serif, count in mono, technologies as a plain inline list. No meters.

## 4. Components & states

- Buttons: `hairline` by default, `solid` for the one primary action per region; hover moves the arrow, focus keeps a
  2 px ring.
- Links: underline hairline that turns accent on hover.
- Form: underline fields, label above, error text below; `:focus-visible` keeps the global ring.
- GitHub strip: loading skeleton → list → empty statement → error with retry.

## 5. Review of record (Standard)

Filled at the end of the pass (see `## Review` below).
