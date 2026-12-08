# Design Brief — Portfolio German Giorgio

## 1. The product in one breath

| Field | Answer |
|---|---|
| What it is | A one-page portfolio that proves a full-stack developer can ship real products and gets him qualified work conversations. |
| Who it is for | Tech leads, CTOs and founders in Spanish-speaking markets (Argentina first) looking for a full-stack + AI developer; plus recruiters screening him. |
| The job they hire it for | When I need a developer who can own web and AI work, I want to see real shipped things and how he works, so I can start a conversation without a call. |
| Business goal for this piece of work | Conversion: qualified contact (form, WhatsApp, LinkedIn) and credibility in under two minutes of reading. |
| Market & audience locale | Argentina / LatAm · Spanish (es-AR) · desktop-first evaluation, high mobile share · local conventions: WhatsApp as a primary channel, Córdoba/GMT-3 base, no fake client logos. |
| Primary language | `es` — `<html lang="es">` already correct |
| Platform(s) | Web marketing page, Angular 21 SSR, static-hosted on Vercel |
| Expression register | **R3 Expressive** — because the visitor decides on craft and taste as much as on stack, and the asset budget (real portrait, three real live products) supports it. |
| Interaction depth | **I2 Functional** — contact form with validation and a success state. A signature "brief builder" interaction is identified as the next step; it is not added in this pass (see DESIGN.md "Next"). |
| Design language | Editorial dark, measured below; departing from the category on `type` only. |
| Mode | Standard |
| Surface type | Hybrid: landing + editorial proof + form |
| Scope of this engagement | Redesign of sections 02–04 and craft/accessibility repair; direction preserved |

## 2. The memorable thing

> "Construye cosas reales y las puede mostrar funcionando."

Every decision serves that: the three live products lead the page, the screenshots are real, and nothing is claimed that
is not clickable.

## 3. Constraints (real ones)

- **Existing design system?** Yes — a working CSS custom-property token layer in `src/styles.css`, adopted as-is. No
  second visual language, no parallel DTCG source.
- **Visual assets available:** one real portrait (WebP, 138 kB), three real product screenshots in the repo. No stock
  photography, no invented clients.
- **Brand assets that are fixed:** acid lime `#d6ff4b`, Instrument Serif + Inter + JetBrains Mono, near-black canvas.
- **Tech stack:** Angular 21 (standalone, zoneless, signals), Tailwind v4 for reset/utilities, anime.js v4 for motion,
  Lenis for scroll, TanStack Query for the GitHub feed, Formspree for the form.
- **Accessibility target:** WCAG 2.2 AA, verified with `contrast.py`; reduced motion path required.
- **Localization:** Spanish only; no RTL.
- **Performance / device floor:** low-end Android over 4G; the LCP image must be eager and the page must not overflow
  horizontally at 390 px.
- **Legal / regulated content:** none.
- **Timeline & fidelity expected:** production code in the repo, reviewed at 1440 and 390.

## 4. Users

| Proto-persona | Context of use | Top 3 tasks | Top frustration today | What "good" feels like |
|---|---|---|---|---|
| Tech lead hiring | 2 minutes between meetings, desktop | See shipped work, judge stack, find contact | Portfolios that show to-do apps and 90% skill bars | "This one has three things live I can click" |
| Founder needing a build | Phone, from a referral | Understand what he does, check fit, write once | Having to book a call to know if he does AI | "I already know what to ask him" |
| Recruiter | Desktop, screening 20 profiles | Confirm seniority, location, availability | Vague summaries | Fast scan: role, base, status |

## 5. Reference landscape

See `design/DESIGN.md` §1 for the annotated table (≥5 references, each with what was taken). The measured market
fingerprint lives there too, next to the departures it buys.
