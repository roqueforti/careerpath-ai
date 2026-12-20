# Design System Specification (`design.md`)
## CareerPath AI-Assisted Mentoring — 60-30-10 Ruangguru Palette × Qwyse Editorial Structure

- **Design Read:** EdTech & National Career Guidance Platform for Indonesian students, mentors, and institutions, in a Ruangguru 60-30-10 Cyan-Teal/Neutral/Orange × Qwyse Editorial style.
- **Dials:** `ENERGY 2 / RHYTHM 2 / MOTION 1` (balanced confidence, deliberate section rhythm, purposeful hover/state transitions without continuous wallpaper loops).
- **Theme Policy (`R-21` / `R-34`):** Pure light-mode educational system matching Ruangguru and Qwyse readability across 100% of public and authenticated routes (zero mixed `.dark` classes without an active toggle).
- **Business Logic Boundary:** Preserves every CareerPath AI workflow (`ASSESS -> MAP -> DEVELOP -> PROVE -> MATCH`, AI Career Mentor, Human Mentoring, L1-L4 Career Maturity, Onboarding, Account Management, and Login-Gated Landing Access).

---

## 1. The 60-30-10 Color Rule (`R-25` & `R-29` WCAG AA Verified)

### 60% — Dominant Neutral Canvas & Reading Surfaces
- `--bg-canvas: #F5F9FC` (primary app canvas & alternating editorial band)
- `--bg-surface: #FFFFFF` (primary cards, forms, tables, workbench panels)
- `--bg-callout-warm: #FFF7E6` (editorial statement callout, `1px solid #F3D7B0`)
- `--ink-heading: #182230` (`16.03:1` on `#FFFFFF`)
- `--ink-body: #4A5568` (`7.53:1` on `#FFFFFF`, `7.11:1` on `#F5F9FC`)
- `--border-hairline: #D8E4EE` / `--border-control: #CBD5E1` (`1px` architectural separation)

### 30% — Secondary Brand Structure (Ruangguru Cyan-Teal & Deep Navy)
- `--brand-teal: #0C7790` (hover `#096176`; `5.18:1` with `#FFFFFF` text)
- `--brand-teal-deep: #085A6E` (`7.78:1` on `#FFFFFF`, `7.04:1` on `#E8F6FA`)
- `--brand-aqua-surface: #E8F6FA` (active nav pills, institutional callouts, selected L1-L4 cards)
- `--brand-navy: #082442` (`15.66:1` with `#FFFFFF` text; anchored footer & structural containers)
- `--hero-gradient: linear-gradient(112deg, #1A4ED8 0%, #116CC9 48%, #0C7790 100%)` (hero & closing conversion band contrast hierarchy only; `#E8F6FA` = `4.68:1`, `#FFF3C4` = `4.65:1` on `#0C7790`)

### 10% — Deliberate Conversion Accent (Ruangguru Warm Orange)
- `--accent-orange: #C94D00` (hover `#AE4200`; `4.62:1` with `#FFFFFF` text)
- `--accent-orange-tint: #FFF4EA` paired strictly with `--accent-orange-ink: #9E3B00` (`6.29:1` AA)
- **Usage Cap (`R-13`, `C-1`):** Reserved for primary conversion CTAs, active workbench tab indicators (`border-[#C94D00]`), and key progression milestones (`IDP Active`). Never scattered across secondary icons, cards, or decorative dots.

---

## 2. Structural & Interaction Rules (`R-03`, `R-05`, `R-11`, `R-32`, `R-39`)

- **Container & Alignment:** Consistent `max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8` across public landing sections, header, footer, and internal workspaces.
- **Border Radius Hierarchy (`R-11`):**
  - Form inputs & `<select>` controls: `10px` (`rounded-[10px]`) — never `rounded-full` pills.
  - Primary/secondary action buttons: `10px` (`rounded-[10px]`); explicit pill CTAs only for topbar/portal standalone actions (`rounded-full`).
  - Feature cards & containers: `16px` (`rounded-2xl`), flat `1px solid #D8E4EE`, zero gratuitous box nesting.
- **Accessibility & Focus (`R-32`, `R-39`):**
  - All inputs, selects, buttons, and links keep visible `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C7790]` (never `focus:outline-none` without replacement).
  - Password visibility toggles stay in Tab order (no `tabIndex={-1}`) and carry descriptive `aria-label` attributes.
  - Every form field associates `<label htmlFor>` with its control `id`.
  - Dialogs and mobile drawers close on `Escape` and return focus cleanly.
- **Honest UI & Copy (`R-02`, `R-04`, `R-06`, `R-17`, `R-19`, `R-36`, `R-38`):**
  - Zero em dashes (`—`), zero perpetual `animate-pulse`/`animate-ping` loops, zero fake terminal `//` monospace telemetry banners, zero generic `Sparkles` icons, and zero hardcoded fallback numbers or unverified uptime/SLA claims.
