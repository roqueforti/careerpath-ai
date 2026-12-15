# Design System Specification (`design.md`)
## CareerPath AI-Assisted Mentoring — Qwyse Editorial SaaS Layout × Ruangguru Palette

- **Structural & Theme Reference:** `https://www.qwyse.com/` (measured via live Chrome DevTools inspection)
- **Color & Surface Reference:** `https://www.ruangguru.com/` (measured via live CSS inspection, WCAG AA verified via `contrast-check.py`)
- **Business Logic Boundary:** Preserves all existing CareerPath AI workflows (`ASSESS -> MAP -> DEVELOP -> PROVE -> MATCH`, AI Career Mentor, Human Mentoring, L1–L4 Career Maturity, Onboarding, Account Management, and Login-Gated Landing Access).

---

## 1. `:root` Design Tokens (Measured & WCAG AA Verified)

```css
:root {
  /* Base Surfaces (Qwyse light editorial rhythm + Ruangguru soft cool tints) */
  --bg-canvas: #F6F7F9;
  --bg-surface: #FFFFFF;
  --bg-band-alt: #F2F5FA;
  --bg-showcase-tint: #E0EEFA;
  --bg-showcase-aqua: #DEF3F5;
  --bg-banner-institution: #DDF0F5;
  --bg-callout-warm: #FAF4E0;

  /* Ruangguru Brand Core (Teal & Sky Blue) */
  --brand-teal: #0F7680;         /* WCAG AA 5.35:1 with #FFFFFF text */
  --brand-teal-hover: #0C6068;
  --brand-teal-vivid: #13939E;   /* Large display text, icons, underlines (3.69:1 vs white) */
  --brand-aqua: #20A4B0;         /* Decorative strokes, grid accents, borders */
  --brand-sky: #0E9BDF;          /* Interactive secondary highlights */
  --brand-sky-active: #1480D8;   /* Active segmented tab text & 1px border */
  --brand-navy: #0A2540;         /* Dark footer & high-contrast ink */

  /* Ruangguru Conversion CTA Accent (Warm Orange) */
  --cta-orange: #F26D0F;         /* Pair strictly with --brand-navy #0A2540 ink (5.16:1 AA) */
  --cta-orange-dark: #C94E00;    /* Pair with #FFFFFF ink (4.59:1 AA) */
  --cta-orange-hover: #B24400;

  /* Typography Ink & Hairline Borders */
  --ink-heading: #24262D;        /* 12.19:1 contrast on #F6F7F9 */
  --ink-primary: #2C313A;
  --ink-body: #333333;
  --ink-muted: #5E677B;          /* 5.67:1 contrast on #FFFFFF */
  --border-hairline: #E4E7EC;
  --border-control: #CFD3DB;
  --border-callout-warm: #F9CBAB;

  /* Radius & Elevation Tokens (Measured from qwyse.com) */
  --radius-btn-sm: 8px;
  --radius-btn: 10px;
  --radius-tab: 10px;
  --radius-frame: 14px;
  --radius-banner: 20px;
  --radius-feature-card: 24px;
  --radius-pill: 9999px;
  --shadow-flat: none;
  --shadow-cta-subtle: 0 1px 2px 0 rgba(10, 37, 64, 0.06);
}
```

---

## 2. Layout & Theme Mapping (`qwyse.com` Structure × CareerPath Business Flow)

1. **Sticky Top Navbar (`64px`, `#FFFFFF`, `1px solid #E4E7EC`, zero shadow/blur):**
   - Left: `CareerPath.` brand mark (`#0F7680` Teal emblem + `#2C313A` wordmark).
   - Center: Concise section & module anchors (`Beranda`, `Asesmen`, `Peta Karier`, `IDP`, `Skill Passport`, `Institusi` with `#13939E` active underline).
   - Right: Language switcher (`ID`/`EN`), `Masuk` link, and primary CTA button (`#0F7680` / `#C94E00`, `8px` radius).
2. **Hero & Product Showcase (`#FFFFFF` -> `#E0EEFA`/`#DEF3F5` architectural grid band):**
   - Centered high-clarity headline (`#24262D`, `-0.035em` tracking), concise description, verifiable trust highlights (standard O*NET v31.0, KBJI, dan L1–L4 Career Maturity), and primary CTA (`Daftar Sekarang` / `Masuk Akun` + gated `Asesmen Minat`).
   - Trust strip displaying **real database metrics** (`stats.occupationsCount`, `stats.competenciesCount`, `stats.assessmentsCount`, `stats.opportunitiesCount`) instead of fabricated partner logos.
   - Translucent framed showcase band (`#E0EEFA` / `#DEF3F5` with crisp CSS `80px × 80px` teal grid lines and square corner accents) wrapping the interactive `CareerExplorerGraph` preview (with login gate when unauthenticated).
3. **Principle & Evidence Highlight Band (`#FAF4E0` soft cream top/bottom bordered by `#F9CBAB`):**
   - Editorial full-width principle callout explaining **Career Stage vs. Evidence-Based Career Maturity (L1–L4)** with `#0F7680` inline highlights (no fabricated testimonials).
4. **Platform Overview + Miniature Frame Thumbnails + Anchor Tab Strip (`#F6F7F9` / `#FFFFFF`):**
   - Centered heading + 4 miniature browser/laptop UI thumbnails (`ASSESS`, `MAP`, `DEVELOP`, `PROVE/MATCH`) + segmented anchor tab strip (`border: 1px solid #E4E7EC`, active tab `#E0EEFA` + `#1480D8`) jumping smoothly to `#assess`, `#map`, `#develop`, `#prove`, `#match`.
5. **Alternating Feature Split Sections (`#FFFFFF` & `#F2F5FA`, `max-w-[1040px]`, `452fr / 508fr` asymmetric 2-column grid, `rounded-[24px]` flat bordered cards):**
   - Each section opens with a `rounded-full` eyebrow pill (`#E0EEFA` tint + circular `#DEF3F5` icon badge), centered heading, and alternating left/right 2-column copy (`divide-y divide-[#E4E7EC]` steps) paired with real CareerPath module previews and login-gated CTAs.
6. **Institutional & Higher-Ed Banner (`rounded-[20px]`, `#DDF0F5`, `max-w-[1040px]`):**
   - Highlights Schools, Madrasah, and University CDC portal (`/institution`) with crisp `#FFFFFF` pill CTA.
7. **AI + Human Mentoring Ecosystem Section & Full-Width Final CTA & `#0A2540` Deep Navy Footer:**
   - 5 stakeholder pathways (`Students`, `Schools & Universities`, `Teachers & Lecturers`, `Alumni & Mentors`, `Industry & HR`), final full-width conversion block, and grounded `#0A2540` Ruangguru deep navy footer with `#FFFFFF` links.

---

## 3. Global App & Dark/Light Guardrails (`antislop` Enforcement)

- Replacing legacy CareerPath `red-600` (`#dc2626`) tokens in `globals.css`, `AppShell.tsx`, `Footer.tsx`, and page components uniformly with `#0F7680` (Primary Brand Teal), `#0E9BDF` / `#1480D8` (Sky Accent), `#C94E00` / `#F26D0F` (Orange Conversion Highlight), and `#0A2540` (Deep Navy Anchor).
- **Zero fabricated trust claims, zero fake testimonials, zero em dashes (`—`), zero heavy drop-shadows, zero multi-hue purple/blue AI glow.**
- **Every interactive element** on the landing page keeps existing login-gate checks (`guardProtectedHref`, `CareerExplorerGraph` modal, `src/proxy.ts`) completely intact.

