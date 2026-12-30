# Ologix Typography & Accessibility Polish Plan

Refines font scaling, reading comfort, and WCAG AA color contrast across the existing Ologix website using relative `rem` and `clamp()` units without altering layouts, content, or the established color palette.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The three implementation choices below were confirmed during clarification and govern all sizing, color, and density adjustments in this plan.

- **Confirmed Decision 1 — Deepened Blue Accent Contrast**: Small blue uppercase eyebrow labels, category tags, inline action links, and form highlights currently using `#2878C7` will shift to `#1D69B7` on White, Ice White, and Soft Blue surfaces so every small blue text element clears the 4.5:1 WCAG AA contrast floor while staying seamlessly inside the Ologix blue palette.
- **Confirmed Decision 2 — Compact Hero Orbital Visual Preserved**: The four floating orbital cards inside the Hero diagram will keep their compact footprint and geometry untouched, while the Hero description, buttons, structural proof strip, and all sections below adopt the updated readability floor.
- **Confirmed Decision 3 — Balanced Lower-Bound Scale**: Typography will target the sleeker end of your readability ranges (`0.975rem–1rem` for card body copy, `1rem–1.0625rem` for section descriptions, `0.8125rem`–`0.875rem` minimum for captions, eyebrows, and footer links) so visual proportions remain crisp while eliminating small or faint copy.

---

## 1. Overview & Core Concept

- **What It Does**: Standardizes every visible text element—headings, descriptions, card paragraphs, metadata, buttons, form controls, modals, and footer links—on an accessible relative type scale with full WCAG AA text contrast and comfortable line spacing.
- **Target Audience / Persona**: Enterprise decision-makers, procurement leads, and everyday visitors browsing across mobile phones, tablets, and desktops—including users with mild visual fatigue or device/browser text zoom set to 125%+.
- **Key Value**: Visitors can effortlessly scan and read every headline, service summary, leadership profile, and contact field immediately on arrival without squinting, zooming manually, or encountering low-contrast labels.

---

## 2. User Experience & Visual Design

- **Key Reading Flow**:
  - **Top Navigation Bar**: Clean, single-line links sized at `0.9375rem` (`15px`) in Inter Medium (`500`), anchored beside the `Request an Assessment` primary button (`0.9375rem`, Inter SemiBold `600`) with a crisp 2px keyboard `focus-visible` ring.
  - **Hero Section**: Immediately sets the hierarchy with the `ENTERPRISE SYSTEMS & ENGINEERING` eyebrow (`0.8125rem`, `#1D69B7`), balanced Manrope bold H1 (`clamp(2.25rem, 4vw, 3.75rem)`), and comfortable `1.0625rem–1.125rem` (`17px–18px`) Hero description at `1.65` line-height, paired with crisp buttons and full-contrast proof metrics while preserving the compact orbital diagram.
  - **Section Cadence & Cards**: Alternating White (`#FFFFFF`), Soft Blue (`#E8F2FC`), and Ice White (`#F5F9FE`) sections remain intact; every section heading (`clamp(1.75rem, 2.8vw, 2.35rem)`), card heading (`1.25rem–1.375rem`), card description (`0.975rem–1rem` at `1.58` line-height), and deliverable/metadata footer (`0.8125rem`–`0.875rem`) scales smoothly via `rem`/`clamp()`.
  - **Interactive Form & Insight Reader Modal**: Input labels, helper text, error messages, and modal reading panes align with the same `0.875rem–1rem` floor (`1rem` inputs prevent mobile browser auto-zoom) and stronger placeholder contrast.
  - **Deep Navy Footer**: Service lists, navigation links, contact lines, and bottom legal row step up to `0.8125rem–0.875rem`+ in crisp `#DCE9F8` and `#FFFFFF` against Deep Navy `#102B50` with zero faint opacity classes.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Structured corporate systems engineering—calm architectural spacing, hairline section borders, unboxed inline metadata (`·` separators, no capsule pill tags), and generous editorial measure.
  - *Color Palette & WCAG AA Pairing*:
    - **Primary Canvas & Surfaces**: White (`#FFFFFF`), Ice White (`#F5F9FE`), Soft Blue (`#E8F2FC`), Hero Blue (`#ECF3FC`), and Deep Navy Footer (`#102B50`).
    - **Headings & Strong Copy**: Deep Navy `#102B50` (13:1+ on light surfaces).
    - **Body & Card Copy**: Slate `#526477` on White/Ice White (`5.9:1`), deepened to `#465769` on Soft Blue `#E8F2FC` and subtle metadata lines (`6.2:1+`).
    - **Accent Text & Links**: `#1D69B7` (`4.95:1+` on `#E8F2FC`, `5.56:1` on `#FFFFFF`).
    - **Dark Footer Ink**: `#FFFFFF` headings/email links and `#DCE9F8` body/links (`10.5:1+` on `#102B50`), replacing pale blue/muted shades.
  - *Typography & Hierarchy*:
    - `Manrope` (`600`–`700`, `text-wrap: balance`, `1.1–1.2` line-height) for all headings.
    - `Inter` (`400`–`500` prose, `500`–`600` links/labels/buttons, `1.58–1.65` line-height, `60ch–68ch` measure) for body and UI copy.
  - *Layout & Zoom Resilience*: Header spacing, button padding (`py-2.5 px-5`), and card grid gutters accommodate slightly taller text cleanly from `320px` through `1440px`—and under simulated `125%` root font scaling—without clipping, collisions, or horizontal overflow.

- **Interactive Feedback & Motion**: Preserves the existing once-only GPU scroll reveals (`opacity` + `translate3d`), crisp hover borders (`#1D69B7`), and clear `2px` `focus-visible` outlines across links, cards, modal controls, and form fields.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Pure `rem` & `clamp()` Sizing Over Static `px` Classes**:
  - *Chosen Approach*: Convert hardcoded `px` text sizes (except inside the preserved Hero orbital node cards) into semantic `rem` values and fluid `clamp()` curves.
  - *Why*: Hardcoded pixel sizes can override browser minimum font preferences or fail to scale proportionally across accessibility zoom levels; relative `rem` units respond seamlessly when a visitor sets their browser or OS text size to 125%+.
  - *Alternatives Considered*: Adjusting only pixel breakpoints (`text-[15px] sm:text-[16px]`), which keeps card text locked to fixed pixels rather than user zoom settings.

- **Decision 2 — Scoped `#1D69B7` Accent & `#465769` Soft-Blue Slate Ink**:
  - *Chosen Approach*: Use `#1D69B7` for small blue text/eyebrows/links and `#465769` for supporting metadata on `#E8F2FC` Soft Blue surfaces while keeping brand fills (`#2878C7` / `#1662AE`) and headings (`#102B50`) consistent.
  - *Why*: Guarantees every label, caption, input placeholder, and secondary link clears WCAG AA (`>= 4.5:1`) on both white and tinted blue backgrounds without changing the brand's visual temperature.
  - *Alternatives Considered*: Leaving `#2878C7` and `#64768A` unchanged everywhere, which leaves small 13px–14px eyebrows and captions below 4.5:1 on Soft Blue sections.

- **Decision 3 — Preserving Compact Hero Orbital Cards**:
  - *Chosen Approach*: Apply the new readability scale to the Hero copy block, buttons, and proof strip while leaving the four floating cards inside the circular Hero diagram compact.
  - *Why*: Keeps the geometric clearance between the central `OLOGIX` core ring and surrounding floating nodes uncluttered across desktop and tablet screens, avoiding overlapping lines or multi-line card bloat.
  - *Alternatives Considered*: Enlarging floating card labels inside the diagram, which forces wider cards that crowd the orbital rings.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Styling Flow**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                     GLOBAL TYPOGRAPHY & TOKENS                       │
│   Manrope (Headings 600–700)  ·  Inter (Body 400–500, UI 500–600)   │
│   Accessible Ink Tokens: #102B50 · #465769 · #526477 · #1D69B7      │
└───────────────────────────────┬──────────────────────────────────────┘
                                │ inherited via root rem scale
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
┌───────────────┐      ┌─────────────────┐      ┌───────────────┐
│ Chrome & Hero │      │ Content Bands   │      │ Capture &     │
│               │      │                 │      │ Footer        │
│ • Nav Links   │      │ • About         │      │ • Form Inputs │
│   0.9375rem   │      │ • Core Services │      │   1rem fields │
│ • Hero H1     │      │ • Why Ologix    │      │ • Error msgs  │
│   clamp(2.25, │      │ • Industries    │      │   0.8125rem+  │
│   4vw, 3.75)  │      │ • Methodology   │      │ • Modal prose │
│ • Orbit Visual│      │ • Insights      │      │   1rem+       │
│   (preserved) │      │ • Leadership    │      │ • Dark Footer │
└───────────────┘      └─────────────────┘      └───────────────┘
        │                       │                       │
        └───────────────────────┼───────────────────────┘
                                ▼
┌──────────────────────────────────────────────────────────────────────┐
│                 RESPONSIVE & 125% ZOOM VERIFICATION                  │
│   320px · 375px · 768px · 1024px · 1440px  +  125% Font Scale Check  │
│   WCAG AA >= 4.5:1 Contrast  ·  Zero Clipping  ·  Zero Overflow      │
└──────────────────────────────────────────────────────────────────────┘
```

- **State & Component Scope**: Pure presentation refinement across the existing navigation shell, section components, assessment form, insight reader modal, and footer—zero structural changes to data models (`siteData`), form validation logic, `localStorage` submission storage, or single-shot intersection observer behavior.
- **Verification Strategy**: Post-implementation verification will confirm clean compilation and linting, followed by multi-viewport headless browser checks (`320px`, `375px`, `768px`, `1024px`, `1440px`, plus simulated `125%` root font scaling) measuring computed font sizes, contrast luminance ratios, line wrapping in the header and founder cards, and zero horizontal overflow.
