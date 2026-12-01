# Portfolio motion redesign — anime.js

Objective: redesign the portfolio shell, sections and motion system around anime.js v4.
Branch: master (delivered in the working tree; commits left to the user).
Tests: `npx vitest run` · build: `npm run build`.

## Specs

S1. Original request (verbatim):
> Con las skill incorporadas quiero que esta pagina sea mejorada en todos los aspectos el tema de movimientos, que sea mas moderno y que no parezca de una ia generica, Quiero que uses "ANIME.JS"

S2. Anime.js v4 is the only animation engine. Every animation is created inside a `createScope()` (or explicitly reverted), torn down with `scope.revert()` / `animation.revert()`, and `prefers-reduced-motion` sets final values with `utils.set()` instead of animating.

S3. Visual direction is editorial high-contrast dark: near-black canvas, acid-lime accent (`#d6ff4b`), Instrument Serif display type with italic accents, Inter body, JetBrains Mono micro-labels, hairline borders, film grain, no indigo/purple/pink gradients and no gradient CTA pills.

S4. Hero motion (after the preloader gate): masked line reveal for the title, staggered copy, scrambled availability label, magnetic CTAs, infinite marquee (WAAPI), scroll-linked grid parallax.

S5. Scroll choreography: `onScroll` reveals for section content, sticky horizontal showcase linked to scroll progress (desktop) with a live index counter and progress hairline, skill meters that grow into view, fixed scroll-progress rail, nav spy driven by scroll position.

S6. Every section restyled with the same system: nav + full-screen mobile menu + footer, Projects (GitHub data preserved), Showcase (same three projects), Skills (same data), Contact (same Formspree endpoint, validation and success state).

S7. Preserved behavior: TanStack Query GitHub feed, Lenis smooth scroll, preloader gate before hero motion, nav state, accessible focus states, `aria-*` labels, reduced-motion support, zoneless-safe signal state.

S8. Checks: `npx vitest run` green, `npm run build` green, no `gsap` import in `src/`, no console/page errors and no horizontal overflow in the production build.

S9. Original request (verbatim):
> Me agregas la imagen de perfil en el hero, que este a la derecha de FULLSTACK DEVELOPER, creo quye ese espacio va muy bien. O no
> La imagen esta en @public/assets/perfil/German.png

Acceptance: the portrait sits in the hero's right column next to the title on desktop, stacks after the CTAs below 860px, uses an optimized WebP (no 1.8 MB PNG in the LCP path), keeps `alt` text and reserved dimensions, and joins the hero choreography (clip + rise reveal, subtle idle float, color on hover) with a reduced-motion static state.

S10. Original request (verbatim):
> No esta alineado fullstack con desarrollador. Me gustaria que lo alinearas y que hagas una animacion muy copada que estoy viendo en animejs. Primera parte. Que la "D" Aparezca de arriba o desde la izquierda, al ponerse en su lugar hagas que, aparezcan las otras palabras con efecto de olas progresivo. Al finalizar, que el "Fullstack" aparezca despues pero como que se estubiera escribiendo. Que tal?

Acceptance: both title lines share the same left edge; the "D" drops from above into the mask, the remaining letters follow as a traveling wave, and "Full-Stack" is typed character by character with a caret that tracks the last character and blinks out; reduced motion keeps the static text.

## Tasks

| ID  | Specs    | Route  | Status | Evidence |
| --- | -------- | ------ | ------ | -------- |
| T1  | S3       | inline | done   | `src/styles.css` tokens/utilities, `src/index.html` fonts, `material-theme.scss` removed from build and tree |
| T2  | S2,S8    | inline | done   | `src/app/motion.ts` (EASE, magnetic, pad2, guards); `gsap` + `@types/gsap` uninstalled |
| T3  | S2,S5    | inline | done   | six directives rewritten on `animate`/`onScroll`/`createAnimatable`/`splitText` |
| T4  | S2,S4,S6 | inline | done   | `preloader/*` — counter, name/role, curtain lift, 1.8 s absolute-position timeline |
| T5  | S4,S6,S7 | inline | done   | `app/*` shell (header, scroll rail, menu, footer) + `home/*` hero and marquee |
| T6  | S5,S6    | inline | done   | `projects/*`, `showcase/*`, `skills/*`, `contact/*`, `browser-mockup` |
| T7  | S8       | inline | done   | suite, build and Playwright production probe (desktop/mobile/reduced motion) |
| T8  | S9       | inline | done   | `home/*` portrait column, `German-920.webp` (138 kB), spec assertion; verified 390–1440 |
| T9  | S10      | inline | done   | `home/*` title split (`splitText`), drop + wave + typewriter + caret; alignment verified at 390/1440 |

## Log

L1. (2026-12-01) User request quoted verbatim in S1.

L2. (2026-12-01) Decision: full redesign of layout + motion instead of only swapping the animation library. The generic look came from the indigo→purple→pink gradient system, Material cards and percentage bars; a library swap alone would not change that. Route: inline, single coherent design language (shared tokens), so parallel writers would collide.

L3. (2026-12-01) Decision: GSAP + ScrollTrigger removed from dependencies; Lenis kept for smooth scroll (it scrolls the window, so anime.js `onScroll` reads real scroll). `@angular/material` components removed from templates and the theme dropped from the build.

L4. (2026-12-01) Test-first exception: this change is presentational plus animation-engine replacement; deterministic behavior (rendered structure, form validation, data mapping) keeps its assertions and the specs were updated to the new structure. Verification is structural readback + suite + production build + browser probe, per the anime.js skill output contract.

L5. (2026-12-01) Discovered the app runs **zoneless** (no `zone.js`, no polyfills). Plain component fields did not re-render, so `activeSection`, `mobileMenuOpen`, `isSubmitting`, `showSuccess` and `showError` were converted to signals. `AnimationConfigService` now guards `window.matchMedia` (jsdom/SSR safe).

L6. (2026-12-01) Browser verification found and fixed: nav spy stuck on "Inicio" after jumps (scroll-based computation in DOM order), reveal thresholds firing late (`'bottom-=N% top'`), mobile showcase offset by the snap padding (`scroll-padding-inline`), reduced-motion showcase locking the last slide (`.showcase--static` + native scroll), header backdrop blur picking up the hero CTA (opacity 0.9), preloader running ~3.3 s (absolute ms positions → 1.8 s), showcase distance stale after resize (debounced scope rebuild).

L7. (2026-12-01) Final evidence: `npx vitest run` → 19 files / 83 tests green. `npm run build` → success (669 kB initial, 179 kB transfer). Production probe: content ready ≈2.5 s, zero console/page errors, `scrollWidth === innerWidth` at 1440 and 390, reduced motion static fallback, resize 1440→1200→900→1440 recomputes the horizontal travel. `git grep gsap src` → only project descriptions in the showcase data.

L8. (2026-12-01) Hero portrait: column split `1.18fr / 0.82fr` with the figure bottom-aligned in the right column, stacking under the CTAs below 860px. The 1.8 MB PNG is kept as the source asset but the page loads `German-920.webp` (138 kB, 920 px wide) with eager/high priority. Grayscale + bottom mask fade keeps the headline dominant; hover restores color. Anime.js: `y` + `clipPath` reveal inside the hero timeline, `y` float loop on the image, `utils.set` final state under reduced motion. Verified at 861/900/960/1024/1180/1440: title never clipped and never overlaps the portrait (gap 32–95 px); no horizontal overflow; only the WebP is fetched. Suite 19 files / 84 tests green; build green.

L9. (2026-12-01) Title choreography: removed the `padding-left` indent so "Desarrollador" and "Full-Stack" share the same left edge (verified `left1 === left2` at 390 and 1440). `splitText(..., { words: false, chars: true })` on both lines: the leading "D" drops from `-118%` with `outBack(2)`; once it lands the remaining letters rise through a `74% → -6% → 0%` keyframe wave with `stagger(22)`; then "Full-Stack" types with `opacity` steps every 62 ms while a caret steps over each character's `offsetLeft + offsetWidth` and blinks out. Supporting content waits for the title (portrait 620 ms, copy 1260, CTAs 1440, meta 1580). Reduced motion never splits the text (verified: 0 generated spans, full string present) and hides the caret.

L10. (2026-12-01) The Playwright suite was still asserting the old UI (`Habilidades`, `Trabajemos Juntos`, `Vista de los proyectos`, `.hamburger-btn`, `.mobile-menu-panel`), so CI failed after the redesign. Rewrote `e2e/tests/portfolio.spec.ts` against the new structure (11 tests: title, hero + portrait, nav + scroll spy, GitHub feed, showcase, skills, contact validation/submit, footer, mobile menu, runtime errors, preloader). The GitHub and Formspree endpoints are stubbed with fixtures for determinism. Reduced motion is applied per page with `page.emulateMedia` before navigation because the config `use.reducedMotion` did not reach the browser context in this runner; the preloader spec opts back into animations. Local run with the real dev server: 11/11 passed.

L11. (2026-12-01) Marquee regression: the strip only had two groups (1186 px each) while the viewport is wider, so before restarting there was a 254 px hole on the right, and the animation shifted by `-50%` of the whole track. Now the template ships one source group and `fillMarquee()` clones it until `trackWidth >= viewport + groupWidth`; the track animates `x: 0 → -groupWidth` in px (70 px/s) so the restart lands on an identical frame. Verified at 390/1440/1920/2560 px: 2–4 groups, cover ≥ 451 px, identical group text and width, seam gap equals the internal gap (88 px), no horizontal overflow; resize refills and late webfonts re-measure. Reduced motion fills the strip without animating.
