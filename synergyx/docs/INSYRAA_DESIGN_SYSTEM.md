# INSYRAA Design System

The reference for all redesign work. Tokens live in `client/src/index.css`; if this file and the code disagree, fix one of them in the same change.

## 0. Audit (25 December 2026)

Looked at ten routes on a local build: desktop in light and dark, phone in light.

**Already strong, keep:** warm ivory and charcoal with olive, Manrope over Inter, real project screenshots, the problem-first service pages, the layered hero.

**Weak**

| Finding | Where | Status |
| --- | --- | --- |
| Blue-grey leftovers from the old palette (backdrop, scrim, scrollbar, QR default colour) | tokens, `/tools` | Fixed |
| The homepage headline (56px) was smaller than inner page titles (60px) | type scale | Fixed |
| No shared shadow or motion tokens; two near-identical easing curves | `index.css` | Fixed |
| Inner page openings are text on a blank field, with no brand mark | most pages | Motif added |
| The same bordered card repeats for different content | FAQ, home problem grid, tools, process | Later phase |
| Large empty area beside team portraits; bright studio backgrounds glare on dark | `/about` | Later phase |
| Contact page is a dense form with no closing statement | `/contact` | Later phase |
| Eight-item phone bottom bar with 10-11px labels; chat button covers content | phones | Later phase |
| Small labels above titles appear on some pages and not others | page headers | Later phase |
| 8-9px text inside drawn mock-ups | `WorkMockupPreview.tsx` | Later phase |
| Old token names (`electric`, `midnight`, `cyan-telemetry`) | `@theme` | Later phase |
| `.agents/skills/insyraa-brand-system` still lists the old blue palette and Space Grotesk | agent skills | Update the skill |

## 1. Positioning and direction

A small creative technology and engineering studio in Tamil Nadu that designs, builds and launches. The design should read as **editorial and architectural**: warm paper, firm type, real work shown large, fine lines, a little depth. Precision over decoration.

- Lead with the visitor's problem, then the proof.
- Real websites we built are the imagery.
- Only verified facts. No invented clients, numbers or claims.

## 2. Colour

Use tokens, never raw hex in components.

| Token | Role | Light | Dark |
| --- | --- | --- | --- |
| `--color-bg` | Page | `#f8f5ee` | `#171813` |
| `--color-surface` | Cards, fields | `#fffdf8` | `#1f201a` |
| `--color-surface-elevated` | Bands, hover | `#efeadf` | `#2a2b23` |
| `--color-fg` | Headings, text | `#23231f` | `#eeeae0` |
| `--color-fg-muted` | Body copy | `#4a4a42` | `#bbb8aa` |
| `--color-fg-subtle` | Captions | `#62625a` | `#9e9b8e` |
| `--color-accent` | Primary buttons | `#4f5a34` | `#66743f` |
| `--color-accent-hover` | Button hover | `#3d4628` | `#57642f` |
| `--color-accent-text` | Links, emphasis | `#4f5a34` | `#b9c78e` |
| `--color-accent-warm` | Bronze, sparingly | `#8a5527` | `#d0a06a` |
| `--color-sage` | Lines and motif only | `#9aa384` | `#7c8569` |
| `--color-on-accent` | Text on accent | `#ffffff` | `#ffffff` |
| `--color-border` / `-strong` / `--color-divider` | Hairlines | charcoal at 12 / 22 / 10% | ivory at 12 / 22 / 10% |

`.sx-ink` applies the dark tokens to one band inside a light page. Status colours (`--color-status-*`, `--color-badge-*`) are for state only.

**Contrast on the page background:** text 14.5:1, muted 8.2, subtle 5.6, olive 6.8, bronze 5.7 (light); 14.9, 9.0, 6.4, 9.9, 7.6 (dark). Button labels 7.4 and 5.1. Light sage is 2.4:1, so **never set text in sage**.

**Balance:** mostly ivory, charcoal for type and closing bands, olive for action, bronze for one small accent per view.

## 3. Typography

Manrope (600, 700) for headings, Inter (400, 600, 700) for everything else. All headings get the display face automatically.

| Style | Class | Size | Leading / tracking |
| --- | --- | --- | --- |
| Display (home only) | `.type-hero` | 36-60px fluid | 1.08-1.1 / -0.035em |
| H1 | `.type-h1` | 34-52px | 1.05 / -0.03em |
| H2 | `.type-h2` | 28-40px | 1.12 / -0.025em |
| H3 | `.type-h3` | 19-22px | 1.25 / -0.015em |
| H4 | `.type-h4` | 18px | 1.35 / -0.01em |
| H5, H6 | `text-base` / `text-sm` + `font-semibold` | 16 / 14px | rare |
| Lead | `.type-body-lg` | 16-18px | 1.6, max 68ch |
| Body | default | 16px | 1.6, max 65ch |
| Supporting | `text-sm` | 14px | 1.5 |
| Label | `.type-label` | 14px, 600 | 1.4 |
| Caption | `.type-caption` | 13px | 1.5 |
| Button | `Button` | 14px (16px large), 600 | one line |

Minimum text size is 11px, and only for bottom-bar labels and tags; anything meant to be read is 13px or more. One H1 per page. Heading level follows document structure; the class sets the look. Sentence case. Emphasis is colour or weight of the same face.

## 4. Layout and spacing

- **Content width:** `max-w-7xl` (80rem). Wide media `max-w-5xl`. Page header 56rem. Prose 65-68ch.
- **Margins:** `px-4`, `sm:px-6`, `lg:px-8`.
- **Section spacing:** `py-16 md:py-24 lg:py-28` (`SectionWrapper`). Header to content `mb-12 md:mb-16`.
- **Grid:** 12 columns from `lg`. Useful splits 6/6, 5/7, 4/8. One column below `md`.
- **Spacing steps:** 4, 8, 12, 16, 24, 32, 48, 64, 96px.
- **Media ratios:** desktop captures 16:10, phone captures 9:19.5, portraits 4:5.

**Radius**

| Class | Size | Use |
| --- | --- | --- |
| `rounded` | 4px | Tags |
| `rounded-md` | 6px | Buttons |
| `rounded-lg`, `rounded-xl` | 8px | Fields, cards, icon buttons |
| `rounded-2xl` | 12px | Panels, dialogs, large media |
| `rounded-full` | pill | Status dots, avatars, chat button |

Device frames keep their own radii.

**Elevation:** `shadow-sm` resting, `shadow-md` raised, `shadow-xl` floating (`--sx-shadow-1..3`). Prefer a hairline to a shadow. Borders are 1px.

**Rhythm:** neighbouring sections must not share a composition. Change one of: layout, background (ivory, elevated band, ink), or scale of imagery. At most two card grids per page.

| Content | Composition |
| --- | --- |
| Hero | Large editorial type beside layered project captures |
| Services | Large type, alternating sides, supporting visuals |
| Portfolio | Big captures, asymmetric pairs |
| About | Story in columns, then the motif |
| Team | Portraits lead; founders first and larger |
| Process | One connected timeline |
| Contact | One strong closing line, then a calm form |

## 5. Breakpoints

Tailwind defaults: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. The root size grows at 1920 and 2560. Design at 390 first and check 320, 768, 1024, 1366, 1920, 2560. No horizontal scroll. Touch targets at least 44px.

## 6. Graphic language and imagery

**Signature motif: arch and disc.** Two concentric fine-line arches in sage on a hairline, with one bronze disc. The hero shows it solid behind the project captures; page openings show it in line (`.sx-motif`, added by `SectionWrapper asH1` on public pages from 1280px).

- Once per view. Never behind text, never as a repeating pattern, never animated in a loop.
- Supporting devices: hairline rules, layered captures, warm shadows.
- No stock photography, random 3D shapes or generated illustrations.

**Project captures** (`client/public/work/`)

- Shoot the live site at 1440×900 at 2x, after fonts and media settle. Desktop WebP at 640, 1200 and 1920 wide; phone 585×1266.
- Close pop-ups with the privacy-preserving choice; hide floating buttons.
- Keep the whole image at its own ratio. Frame with `.sx-window` or `.sx-handset`.
- Never recolour a client's site, and never stack two captures so that two headers show.
- Always set `width`, `height`, `srcSet`, `sizes` and descriptive `alt`. Lazy-load below the first screen.

**Portraits:** supplied photographs only. Never alter faces.

## 7. Components

Common to all: tokens only, 2px accent focus outline with 2px offset, hover never the only signal, disabled at 50% opacity.

| Component | Standard |
| --- | --- |
| Buttons (`Button`, `ButtonLink`) | Primary olive, secondary outlined, ghost quiet, danger. 40 / 44 / 52px. One primary per view. One-line labels. |
| Links | `--color-accent-text`, underline or arrow. |
| Navigation | One line on desktop; current page marked. Glass only here and on overlays. |
| Cards (`ModuleCard`) | Only for a real unit of content. Otherwise use a divider (`variant="none"`). |
| Fields (`FormField`) | Label above, help and error below, 44px minimum, never placeholder-only. |
| Dropdowns | Native `select` with the site styling in `index.css`. |
| Labels, badges (`StatusPill`) | `.type-label`; badges show state, not decoration. |
| Modals (`Modal`, `CommandPalette`) | Backdrop token, Escape closes, focus trapped and returned. |
| Tooltips | Avoid; put the words on screen. Icon-only controls need `aria-label`. |
| Accordions | Real button, `aria-expanded`, height transition. |
| Contact icons (`.sx-channel`) | Small icon with visible label and value. |
| Project previews | See section 6. |
| Team profiles | Photo, name, role, responsibilities, exactly as supplied. |

## 8. Motion

One curve, `--sx-ease` / `ease-brand`: `cubic-bezier(0.16, 1, 0.3, 1)`.

| Speed | Token | Use |
| --- | --- | --- |
| 180ms | `--sx-dur-fast` (Tailwind default) | Hover, press, focus |
| 320ms | `--sx-dur-base` | Menus, dialogs, accordions |
| 640ms | `--sx-dur-slow` | Entrance and scroll reveal |

- Animate `transform` and `opacity`. Reveal once, small distance (16-24px), stagger at most five.
- Image hover: slight lift or scale under 1.03. No swapping content under the cursor.
- Page change: a short fade (`.sx-page-in`). Loading: skeleton or a short label.
- No endless decorative loops in new work (the hero float and portal figure predate this rule), no scroll hijacking.
- `prefers-reduced-motion` must show the final state at once.

## 9. Accessibility

WCAG 2.2 AA. Text 4.5:1 (large 3:1), visible focus, full keyboard use, one H1, labelled controls, meaningful `alt`, errors announced next to fields, colour never the only signal, 44px touch targets, zoom never disabled.

## 10. Correct and incorrect

| Do | Don't |
| --- | --- |
| `text-[var(--color-accent-text)]` | `text-[#4f5a34]` |
| A large capture with a short line beside it | Eight identical cards to fill a section |
| One bronze detail on a page opening | Bronze buttons, borders and icons together |
| `.type-h2` on an `h2` | Picking a heading tag for its size |
| `shadow-md` on a floating preview | A coloured glow or a new custom shadow |
| Show the client's site in its own colours | Tint screenshots olive |
| "Nine websites. Nine different identities." | "Unleash next-gen digital excellence" |
