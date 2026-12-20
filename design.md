# Design System Specification (`design.md`)
## CareerPath AI-Assisted Mentoring — Solaris Cobalt & Emerald Bright (60-30-10)

- **Design Read:** Bright, trustworthy, forward-looking Indonesian EdTech & National Career Guidance Platform, combining Solaris Cobalt clarity (`#1D4ED8`), Emerald growth (`#047857`), and Warm Sun-Amber action (`#C2410C` / `#FEF3C7`) on crisp `#FFFFFF`/`#F8FAFC` surfaces.
- **Dials:** `ENERGY 2 / RHYTHM 2 / MOTION 1` (bright luminous confidence, clean white hierarchy, restrained compositor-friendly motion).
- **Theme Policy (`R-21` / `R-34`):** Pure light-mode daylight system across 100% of public and authenticated routes (zero unused `.dark` overrides).
- **Visual Principle (`unslop`):** Replace decorative stock-photo cards and floating overlay badges on internal modules and auth pages with live, code-rendered product data specimens; reserve photographic imagery strictly for real user avatars and one clean unbadged Hero visual.
- **Business Logic Boundary:** Preserves every CareerPath AI workflow (`ASSESS -> MAP -> DEVELOP -> PROVE -> MATCH`, AI Career Mentor, Human Mentoring, L1-L4 Career Maturity, Onboarding, Account Management, and Login-Gated Landing Access).

---

## 1. The 60-30-10 Color Rule (`Solaris Cobalt & Emerald Bright` — WCAG AA Verified)

### 60% — Bright Daylight Canvas & Reading Surfaces
- `--bg-canvas: #F8FAFC` (primary app canvas & alternating bands)
- `--bg-surface: #FFFFFF` (primary cards, forms, tables, workbench panels)
- `--bg-soft-blue: #EFF6FF` (luminous subtle daylight tint)
- `--ink-heading: #0F172A` (`17.85:1` on `#FFFFFF`)
- `--ink-body: #475569` (`7.58:1` on `#FFFFFF`)
- `--border-hairline: #E2E8F0` / `--border-control: #CBD5E1` (`1px` architectural separation)

### 30% — Trusted Brand Structure (Solaris Cobalt, Deep Navy & Emerald Growth)
- `--brand-primary: #1D4ED8` (hover `#1E40AF`; `6.70:1` with `#FFFFFF`, `6.16:1` on `#EFF6FF`)
- `--brand-tint: #EFF6FF` / `#DBEAFE` (`#1E40AF` on `#DBEAFE` >= 6:1 AA)
- `--brand-navy: #0F172A` (anchored footer & structural containers)
- `--growth-emerald: #047857` (on `#ECFDF5`: `5.21:1` AA; Skill Passport / readiness verified indicators)
- `--hero-gradient: linear-gradient(120deg, #1E3A8A 0%, #1D4ED8 52%, #0284C7 100%)` (luminous blue daylight gradient)

### 10% — Radiant Future Accent (Warm Sun-Amber & Terracotta Conversion)
- `--accent-primary: #C2410C` (hover `#9A3412`; `5.18:1` with `#FFFFFF` text)
- `--accent-gold: #B45309` (`5.02:1` with `#FFFFFF` text)
- `--accent-tint: #FEF3C7` paired strictly with `--accent-ink: #92400E` (`6.37:1` AA)
- **Usage Cap (`R-13`, `C-1`):** Reserved for primary conversion CTAs, active workbench tab underlines (`border-[#C2410C]`), and high-signal milestone indicators.

---

## 2. Structural & Interaction Rules (`R-03`, `R-05`, `R-11`, `R-32`, `R-39`, `unslop`)

- **Container & Alignment:** Consistent `max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8` across public sections, header, footer, and internal workspaces.
- **Border Radius Hierarchy (`R-11`):**
  - Inputs & `<select>` controls: `10px` (`rounded-[10px]`).
  - Action buttons: `10px` (`rounded-[10px]`); pill badges strictly small inline tags (`rounded-full`).
  - Feature cards & panels: `16px` (`rounded-2xl`), crisp `1px solid #E2E8F0`.
- **Accessibility & Motion (`web-design-guidelines`, `unslop`):**
  - Visible `:focus-visible` `2px solid #1D4ED8; outline-offset: 2px` everywhere.
  - Explicit property transitions only (zero `transition-all`), `overscroll-contain` on modals/drawers, `tabular-nums` on numbers, and `aria-live="polite"` on alerts/toasts.
