# Portfolio design pass — no-slop-design

Objective: improve the existing portfolio using the `no-slop-design` skill, keeping the editorial dark direction and fixing the content, repetition and accessibility defects found in the audit.
Branch: `design/no-slop-pass` (created from `master`). Delivery: work-unit commits on the branch; push/PR left to the user.
Tests: `npx vitest run` · build `npm run build` · e2e `npx playwright test`.

## Specs

S1. Original request (verbatim):
> Quiero que uses la skill noslop-desing, analices la pagina y la mejores

S2. User decision (verbatim option chosen):
> Liderar con los 3 sitios reales (Recomendado) — "WLOP, ClimaProject y BrawlStats pasan a ser casos (captura + qué resolviste + stack + link) usando las descripciones reales que ya tenés en el showcase. El feed de GitHub queda como tira compacta y filtrada: sin forks, sin el repo de perfil, sin 'Descripción no disponible'. Mantenés la API viva pero deja de ser la vidriera."

S3. Design direction is preserved, not replaced: near-black canvas, acid-lime accent `#d6ff4b` derived from the brand hue, Instrument Serif display with italic accents, Inter body, JetBrains Mono micro-labels, hairline borders, film grain. No gradient text, no glow blobs, no purple/indigo, no fabricated proof.

S4. Work proof. Sections "02 — Proyectos" (GitHub feed) and "03 — Visual" (showcase) merge into one section `02 — Trabajo`:
   - Primary device: the three real production sites (WLOP Landing Page, ClimaProject, BrawlStats) rendered as cases with browser mockup, a description taken from the project's own existing copy, stack chips and a live link. No long scroll pin; no sibling slide text chopped at the viewport edges.
   - Secondary device: a compact live GitHub strip at the end of the same section. Filters: no forks, no repo whose name equals the GitHub username, no repo whose URL matches a case's URL. Never renders "Descripción no disponible"; stars/forks render only when greater than zero.
   - The TanStack Query GitHub integration stays live (prior S7 requirement).

S5. Navigation reflects the real structure: four anchors — 01 Inicio, 02 Trabajo, 03 Stack, 04 Contacto. The scroll spy list and the footer label use the same four. Duplicated hero facts are removed: "Córdoba, AR" appears once (portrait caption), "Abierto a proyectos" appears once (eyebrow).

S6. Skills lose the fake precision: no numeric "level" anywhere in data, markup, CSS or tests. Each group keeps its name, its count and a plain list of technologies (tools keep their icons). No card is left with dead space.

S7. Accessibility floor (WCAG 2.2 AA), measured with the skill's `contrast.py`:
   - Every text token used for small text reaches ≥ 4.5:1 on the surface it sits on.
   - Form inputs keep a visible focus indicator under keyboard focus (`:focus-visible`), while mouse focus may style the underline only.
   - Keyboard order, `aria-*`, skip link, 44 px targets and the reduced-motion path stay intact.

S8. Craft defects fixed: no `backdrop-filter` glass on the header; the first case screenshot loads eagerly with `fetchpriority="high"` and the rest lazily; no half-viewport of dead space beside a panel; no section whose height is several screens of pinned scroll for static content.

S9. No fabricated proof: case descriptions reuse the site's own existing text; repo metrics are shown only when real and non-zero; nothing is invented about clients, results or performance.

S10. Checks: `npx vitest run` green, `npm run build` green, `npx playwright test` green after rewriting the e2e spec to the new structure, no horizontal overflow at 390 px, `slop_lint.py` grade ≥ B, contrast pairs recorded in `design/contrast-pairs.txt`.

## Tasks

| ID | Specs | Route | Status | Evidence |
| --- | --- | --- | --- | --- |
| T1 | S3, S10 | inline | done | `design/brief.md`, `design/DESIGN.md`, `design/assets.md`, `design/contrast-pairs.txt`, `design/design-log.json`; `design_log.py plan` 0 warnings |
| T2 | S4, S5, S8 | inline | done | `9bd136a` — `src/app/work/*` (134 + 106 + 317 + 141 lines), `projects/` and `showcase/` deleted, nav 5→4, e2e rewritten |
| T3 | S6 | inline | done | `4380f00` — `Skills.groups` without levels, `.stack-row` ledger, spec asserts no `.skill__fill` |
| T4 | S5, S7, S8 | inline | done | `43f1994` + follow-up — `--faint` 3.22:1 → 5.03:1, `:focus:not(:focus-visible)`, header glass removed, duplicated hero facts, contact aside dead space, disabled primary action |
| T5 | S10 | inline | done | vitest 85/85, build green, Playwright 11/11, `slop_lint` C→B, `contrast.py --pairs` 12/12 AA+, 1440/390 renders with no overflow, review of record in `design/DESIGN.md` §5 |

## Log

L1. (2026-12-07) User request quoted verbatim in S1.

L2. (2026-12-07) User chose the work-proof strategy quoted verbatim in S2, after the audit surfaced that `sort=updated&per_page=6` returned 5 of 6 repos with no description and `★ 0 ⑂ 0` (including the profile repo and a login practice repo).

L3. (2026-12-07) Audit evidence: `slop_lint.py` → grade C (5 high, 8 medium, 5 low). `contrast.py "#5c635d" "#08090a" --size 11` → 3.22:1 FAIL, used for the smallest labels. `contact.css:89` kills the focus ring with `outline: none` on `:focus`. `showcase.html` first image is `loading="lazy"`. Desktop showcase pin measured at ≈3.4 viewport heights with 78vw slides, so the neighbouring slide's body text bleeds in chopped at both edges. Header uses `backdrop-filter: blur(18px)` with no imagery behind it.

L4. (2026-12-07) Decision: merging 02 and 03 rather than making 02 lead with the same three projects, because that would show the same three names twice, two screens apart. Keeping two components with distinct devices (cases + live strip) inside one section avoids deleting the live GitHub requirement while giving each section one device.

L5. (2026-12-07) Decision: the existing CSS custom-property layer in `src/styles.css` is adopted as the token system. It is not duplicated into DTCG JSON + `build_tokens.py`, because the project already ships a working, consumed token layer and a second source of truth would be introduced the same day (`existing-design-system.md` §adopt wins over the template).

L6. (2026-12-07) Route: inline, single coherent design language across sections, so parallel writers would collide on `styles.css` and the shared chrome.

L7. (2026-12-07) Measured after the build with `shoot.py --profile http://localhost:4322/`:
`dark;achromatic;serif;airy;square;photo;left;functional;solid`, opening `h-left;panel-none;img-right` (matches the
market opening). The declared line was corrected to the measured `chroma` and `controls` words; `motion` keeps
`choreographed` because the profile render runs without the page's scripts. `slop_lint.py src` C → **B**
(high findings gone; the only patterns left are the kept marquee and the missing signature interaction).
`contrast.py --pairs design/contrast-pairs.txt` → 12/12 AA or better.

L8. (2026-12-07) Review evidence: vitest 18 files / 85 tests green, `npm run build` green (675.65 kB initial /
181.62 kB transfer), Playwright 11/11 green, full-page renders at 1440 and 390 with `scrollWidth === clientWidth`,
zero console/page errors, a wheel-scroll sequence that leaves no element at opacity 0, and a cold `#skills` deep link
that renders every row. Desktop height 8207 → 5691 px. Gate 14 score 22/30; the missing signature interaction stays
on record as the next step.

L9. (2026-12-08) Follow-up request (verbatim): "Cierto, quiero que actualices las fotos de wlop y clima project".
Recaptured both from the live sites at 1920×891 with Playwright: WLOP's hero as it renders now, and ClimaProject
after searching Córdoba so the capture shows a real reading instead of the "AWAITING A READING" empty state. The three
case captures were re-encoded to WebP (3.4 MB → 295 kB) and the dead `wlop-screenshot1.png` (7.4 MB) was removed.
While verifying, found and fixed a real layout bug: the flipped case row reordered the children instead of swapping the
grid tracks, so the ClimaProject capture rendered at 345 px instead of 719 px. Verified: all three images render
719×334 at 1440 and 350 px wide stacked at 390, no overflow, no failed requests; vitest 85/85, build green,
Playwright 11/11.
