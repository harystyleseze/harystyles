# 07 — UI Design System

> Two distinct visual identities united by a shared brand. Derived from the Harystyles logo.

---

## Brand Colors (From Logo)

The logo features navy blue curly braces `{ }` with circuit lines on the left (tech/imind) and a golden feather quill on the right (creative/iwrite), with an open book at center.

### Core Palette

| Token | Hex | Usage |
|---|---|---|
| `--brand-navy` | `#1B365D` | Primary brand color (logo braces) |
| `--brand-gold` | `#C8A951` | Creative accent (feather quill) |
| `--brand-blue` | `#4A9BD9` | Tech accent (circuit lines) |
| `--brand-white` | `#FFFFFF` | Backgrounds |
| `--brand-black` | `#0F1419` | Primary text |

---

## iwrite — The Creative Space

A warm, literary aesthetic. Feels like opening a well-loved book.

### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--iwrite-bg` | `#FDFAF6` | Page background (warm cream) |
| `--iwrite-surface` | `#FFFFFF` | Card backgrounds |
| `--iwrite-text` | `#1A1A1A` | Body text |
| `--iwrite-text-secondary` | `#6B6B6B` | Meta text, dates, reading time |
| `--iwrite-accent` | `#C8A951` | Links, highlights, active states |
| `--iwrite-accent-hover` | `#B08D3A` | Hover state |
| `--iwrite-border` | `#E8E0D4` | Subtle dividers |
| `--iwrite-muted` | `#F5F0E8` | Muted backgrounds |

### Typography

| Element | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| **Display/Hero** | Playfair Display | 700 | 3rem (48px) | 1.2 |
| **H1** | Playfair Display | 700 | 2.25rem (36px) | 1.3 |
| **H2** | Playfair Display | 600 | 1.75rem (28px) | 1.3 |
| **H3** | Playfair Display | 600 | 1.375rem (22px) | 1.4 |
| **Body** | Source Serif 4 | 400 | 1.125rem (18px) | 1.8 |
| **Body small** | Source Serif 4 | 400 | 1rem (16px) | 1.7 |
| **Nav/UI** | Inter | 500 | 0.875rem (14px) | 1.5 |
| **Meta/Caption** | Inter | 400 | 0.8125rem (13px) | 1.5 |

**Fonts to self-host:**
- [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) — headings (serif, literary)
- [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) — body text (readable serif)
- [Inter](https://fonts.google.com/specimen/Inter) — UI elements (clean sans-serif)

### Poem-specific Typography

Poems use special formatting to honor their structure:

```css
.poem-content {
  font-family: 'Source Serif 4', serif;
  font-size: 1.125rem;
  line-height: 2;
  text-align: center;
  max-width: 540px;
  margin: 0 auto;
  font-style: italic;
  letter-spacing: 0.01em;
}

.poem-content p {
  margin-bottom: 1.5rem;   /* Stanza spacing */
}
```

### Essay-specific Layout

```css
.essay-content {
  font-family: 'Source Serif 4', serif;
  font-size: 1.125rem;
  line-height: 1.8;
  max-width: 680px;
  margin: 0 auto;
}
```

### iwrite Component Patterns

- **EssayCard:** Title (Playfair), excerpt (Source Serif), date + reading time. Warm cream background. Subtle gold underline on hover.
- **PoemCard:** Title (Playfair italic), first 2–3 lines of the poem (centered, Source Serif italic). Compact. No cover image.
- **FeaturedPiece:** Full-width, cover image with overlay, title in large Playfair, golden accent line.

---

## imind — The Thinking Space

A clean, precise, modern aesthetic. Feels like a well-organized research desk.

### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--imind-bg` | `#FAFBFC` | Page background (cool neutral) |
| `--imind-surface` | `#FFFFFF` | Card backgrounds |
| `--imind-text` | `#0F1419` | Body text |
| `--imind-text-secondary` | `#657786` | Meta text, descriptions |
| `--imind-accent` | `#1B365D` | Links, category badges, active states |
| `--imind-accent-hover` | `#142847` | Hover state |
| `--imind-blue` | `#4A9BD9` | Secondary accent (highlights, icons) |
| `--imind-border` | `#E1E8ED` | Card borders, dividers |
| `--imind-muted` | `#F5F8FA` | Code blocks, muted backgrounds |

### Category Badge Colors

| Category | Background | Text |
|---|---|---|
| **AI** | `#EBF5FF` | `#1B365D` |
| **Startups** | `#E8F8E8` | `#1B5E20` |
| **Systems** | `#F3E8FF` | `#4A148C` |

### Typography

| Element | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| **Display/Hero** | Inter | 800 | 2.75rem (44px) | 1.2 |
| **H1** | Inter | 700 | 2rem (32px) | 1.3 |
| **H2** | Inter | 600 | 1.5rem (24px) | 1.35 |
| **H3** | Inter | 600 | 1.25rem (20px) | 1.4 |
| **Body** | Inter | 400 | 1rem (16px) | 1.75 |
| **Body large** | Inter | 400 | 1.125rem (18px) | 1.8 |
| **Code inline** | JetBrains Mono | 400 | 0.875rem (14px) | 1.5 |
| **Code block** | JetBrains Mono | 400 | 0.875rem (14px) | 1.6 |
| **Meta/Caption** | Inter | 400 | 0.8125rem (13px) | 1.5 |

**Fonts to self-host:**
- [Inter](https://fonts.google.com/specimen/Inter) — everything (modern, highly legible)
- [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — code blocks

### Article Layout

```css
.article-content {
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  line-height: 1.75;
  max-width: 720px;
  margin: 0 auto;
}

.article-content code {
  font-family: 'JetBrains Mono', monospace;
  background: #F5F8FA;
  padding: 0.15em 0.35em;
  border-radius: 4px;
  font-size: 0.875em;
}

.article-content pre {
  background: #0F1419;
  color: #E6E8EB;
  padding: 1.25rem;
  border-radius: 8px;
  overflow-x: auto;
}
```

### imind Component Patterns

- **ArticleCard:** Category badge (colored), title (Inter bold), excerpt, date + reading time. Clean white card with subtle shadow on hover. Tags as small chips.
- **CategoryNav:** Horizontal tabs — `All | AI | Startups | Systems`. Active tab has navy underline.
- **FeaturedInsight:** Large card with category badge, title, excerpt, cover image on side. Navy accent.

---

## Main Homepage

Bridges both worlds. Uses brand navy and gold together.

### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--main-bg` | `#FFFFFF` | Background |
| `--main-text` | `#0F1419` | Text |
| `--main-navy` | `#1B365D` | Primary accent |
| `--main-gold` | `#C8A951` | Secondary accent |

### Typography

- Headings: Inter 700
- Body: Inter 400
- Logo text: Custom / brand font

### Pillar CTA Cards

```
┌────────────────────────┐  ┌────────────────────────┐
│  ✍️                     │  │  🧠                     │
│                        │  │                        │
│  iwrite                │  │  imind                 │
│  The Soul              │  │  The Mind              │
│                        │  │                        │
│  Warm cream bg         │  │  Cool neutral bg       │
│  Gold accent line      │  │  Navy accent line      │
│  Serif preview text    │  │  Sans-serif preview    │
│                        │  │                        │
│  [Explore iwrite →]    │  │  [Explore imind →]     │
└────────────────────────┘  └────────────────────────┘
```

Each card previews the aesthetic of its pillar — iwrite uses warm tones and serif, imind uses cool tones and sans-serif.

---

## Admin Dashboard

Functional, minimal. Not creative — just effective.

### Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--admin-bg` | `#F9FAFB` | Page background |
| `--admin-surface` | `#FFFFFF` | Cards, forms |
| `--admin-sidebar` | `#1B365D` | Sidebar background |
| `--admin-sidebar-text` | `#FFFFFF` | Sidebar text |
| `--admin-accent` | `#4A9BD9` | Active states, buttons |
| `--admin-text` | `#111827` | Body text |
| `--admin-border` | `#E5E7EB` | Borders |

### Typography

- All Inter. No serifs in admin.
- Body: 14px. Headings: 18–24px.

---

## Shared Design Tokens

### Spacing Scale

| Token | Value |
|---|---|
| `--space-1` | `0.25rem` (4px) |
| `--space-2` | `0.5rem` (8px) |
| `--space-3` | `0.75rem` (12px) |
| `--space-4` | `1rem` (16px) |
| `--space-6` | `1.5rem` (24px) |
| `--space-8` | `2rem` (32px) |
| `--space-12` | `3rem` (48px) |
| `--space-16` | `4rem` (64px) |
| `--space-24` | `6rem` (96px) |

### Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `4px` | Badges, small elements |
| `--radius-md` | `8px` | Cards, inputs |
| `--radius-lg` | `12px` | Modals, large cards |
| `--radius-full` | `9999px` | Pills, avatars |

### Shadows

| Token | Value | Usage |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Subtle lift |
| `--shadow-md` | `0 4px 6px rgba(0,0,0,0.07)` | Cards on hover |
| `--shadow-lg` | `0 10px 25px rgba(0,0,0,0.1)` | Modals, dropdowns |

### Transitions

```css
--transition-fast: 150ms ease;
--transition-base: 200ms ease;
--transition-slow: 300ms ease;
```

---

## Tailwind CSS v4 Configuration

Tailwind v4 uses CSS-based configuration instead of `tailwind.config.ts`.

```css
/* frontend/src/app/globals.css */

@import 'tailwindcss';

@theme {
  /* Brand colors */
  --color-brand-navy: #1B365D;
  --color-brand-gold: #C8A951;
  --color-brand-blue: #4A9BD9;

  /* iwrite palette */
  --color-iwrite-bg: #FDFAF6;
  --color-iwrite-accent: #C8A951;
  --color-iwrite-accent-hover: #B08D3A;
  --color-iwrite-border: #E8E0D4;
  --color-iwrite-muted: #F5F0E8;

  /* imind palette */
  --color-imind-bg: #FAFBFC;
  --color-imind-accent: #1B365D;
  --color-imind-accent-hover: #142847;
  --color-imind-blue: #4A9BD9;
  --color-imind-border: #E1E8ED;
  --color-imind-muted: #F5F8FA;

  /* Category badges */
  --color-cat-ai-bg: #EBF5FF;
  --color-cat-ai-text: #1B365D;
  --color-cat-startups-bg: #E8F8E8;
  --color-cat-startups-text: #1B5E20;
  --color-cat-systems-bg: #F3E8FF;
  --color-cat-systems-text: #4A148C;

  /* Admin */
  --color-admin-sidebar: #1B365D;
  --color-admin-accent: #4A9BD9;

  /* Font families */
  --font-serif: 'Playfair Display', serif;
  --font-body-serif: 'Source Serif 4', serif;
  --font-sans: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

This gives you Tailwind classes like `bg-iwrite-bg`, `text-brand-navy`, `font-serif`, etc.

---

## Responsive Breakpoints

| Name | Min Width | Usage |
|---|---|---|
| `sm` | 640px | Mobile landscape |
| `md` | 768px | Tablet |
| `lg` | 1024px | Desktop |
| `xl` | 1280px | Wide desktop |

Content max-widths:
- Poems: `540px`
- Essays: `680px`
- Articles: `720px`
- Listings/grids: `1024px`
- Admin: `1280px`
