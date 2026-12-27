# KANHA Closet (`កញ្ញា ក្លូសិត`) Design & Engineering Spec

Note: Figma MCP is not connected in this session, so design tokens, layout geometry, motion timings, and QA gates are documented directly here as the single source of truth for the static React + JavaScript + Tailwind CSS build.

## Brand Identity
- **Name:** កញ្ញា ក្លូសិត (`KANHA CLOSET`)
- **Logo:** Monoline charcoal hanger (`#1F1F1F`) cradling a soft rose/blush lotus flower (`#E8B4B8`) above bold Khmer wordmark and tracked English caps.
- **Asset paths:** `public/brand/kanha-logo.webp` / `.png`, `public/brand/kanha-mark.webp` / `.png`, `public/brand/kanha-logo-light.webp` / `.png` (charcoal strokes shifted to `#FAFAFA`, rose lotus preserved), `public/brand/favicon.png`.
- **Credit:** Designed & Built by CodeForge (`codeforgestar.site`, Telegram `@Mingstar01`).

## WCAG 2.1 AA Palette
| Role | Token | Hex | Verified Contrast |
| --- | --- | --- | --- |
| Warm White Canvas | `--color-canvas` | `#FAFAFA` | Base |
| Surface / Card | `--color-surface` | `#F5F3F0` | Subtle separation |
| Soft Rose / Blush (decorative/fills) | `--color-rose` | `#E8B4B8` | `#1F1F1F` on `#E8B4B8` = 9.15:1 (never text on light) |
| Accessible Rose Text | `--color-rose-ink` | `#8C3F48` | 6.89:1 on `#FAFAFA` |
| Charcoal Text | `--color-ink` | `#1F1F1F` | 15.79:1 on `#FAFAFA` |
| Urgent Red Badge Fill | `--color-urgent` | `#D92D20` | 4.83:1 with `#FFFFFF` |
| Urgent Red Soft Pill Text | `--color-urgent-dark` | `#B42318` | 6.05:1 on `#FEF3F2` |
| Urgent Accent on Dark Bar | `--color-urgent-inverse` | `#F97066` | 5.92:1 on `#1F1F1F` |
| Telegram CTA | `--color-telegram` | `#126A9E` | 5.86:1 with `#FFFFFF` |
| ABA PayWay Accent | `--color-aba` | `#005E7C` | 7.26:1 with `#FFFFFF` |
| Input Border | `--color-line-strong` | `#8A8A8A` | 3.31:1 non-text AA |

## Typography
- Primary typeface: `Kantumruy Pro` (Google Fonts, weights `300`, `400`, `500`, `600`, `700`).
- Khmer line-height floor: `1.65` body, `1.38+` headings so upper/lower vowel marks and subscripts never clip.
- Form controls: strict `16px` minimum font-size to prevent iOS Safari focus zoom.
- Numeric data (prices, countdown, stock counts, KHQR amount): `font-variant-numeric: tabular-nums`.

## Responsive Grid & Mobile-Native Spec
- Mobile (`320–767px`): STRICT **2×2 product grid** (`grid-cols-2`, `gap-2.5` at 320px / `gap-3` at 390px), `aspect-[3/4]` portrait cards, bottom mobile navigation bar with `env(safe-area-inset-bottom)`.
- Tablet (`768–1023px`): `grid-cols-3`, `gap-4`.
- Desktop (`>= 1024px`): `grid-cols-4`, `gap-5`, `max-w-[1280px]` container.
- Hero uses `100svh` (no scroll-jump); sheets/drawers use `100dvh` with `overscroll-behavior: contain`.
- All hover transitions gated behind `@media (hover: hover) and (pointer: fine)`.
- Tap feedback via `:active` scale + `touch-action: manipulation` + `-webkit-tap-highlight-color: transparent`.

## Motion Choreography
- **Opening Logo Loader:** Hanger & lotus mark bloom (`1.25s`, skippable on tap, `prefers-reduced-motion` instant fade).
- **Skeleton Shimmer:** GPU-composited `transform: translateX` shimmer (`1.35s`) on initial load, category switches (`260ms`), and modal opens (`200ms`).
- **GSAP + ScrollTrigger:** Scoped via `useGSAP()` and wrapped in `gsap.matchMedia()` for reduced-motion safety: hero depth parallax (`scrub: 0.6`), staggered story categories, batched product cards, lookbook reels entrance, and brand perks strip.
- **KHQR Success:** SVG checkmark stroke-draw (`520ms` circle + `340ms` check) + blush/gold confetti dot burst + Order ID `KC-XXXX`.
