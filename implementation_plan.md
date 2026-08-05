# Implementation Plan - Redesign Hero Layout

We will update the hero section on the home page to match the new layout request. We will transition from the current bento grid image slider to the static asymmetrical layout shown in the screenshot, featuring the left-aligned arched image, centered copy, right-aligned rectangular image, decorative outline background texts, circular badge, and a floating features bar.

## User Review Required

> [!IMPORTANT]
> - We will use the existing `/images/hero_crochet_collection.png` for the left arched image.
> - For the right image, we will map it to `/images/hero_crochet_3.png` (or `/images/hero_crochet_2.png` depending on which one contains the two women smiling at the laptop).
> - We will replace the current `HeroImageSlider` carousel with the new split layout.
> - We will update the paragraph text to: *"Unique handmade crochet pieces and timeless jewelry, crafted to add beauty to your everyday. Every creation tells a story of patience, passion, and the art of slow living."*
> - We will update the CTA button to a single center-aligned dark pill button: *"Explore Our Collection"*.

## Proposed Changes

### Home Page Layout

#### [MODIFY] [page.tsx](file:///d:/crochet-dwell/web/src/app/page.tsx)
- Modify the Hero section in [page.tsx](file:///d:/crochet-dwell/web/src/app/page.tsx) (lines 103-172) to implement the 3-column desktop layout (1-column on mobile):
  - **Left column:** Arched image wrapper (`rounded-t-[10rem] rounded-b-[2rem] overflow-hidden`) containing `/images/hero_crochet_collection.png`.
  - **Center column:** Centered typography and layout:
    - Uppercase subhead: `"HANDMADE. HEARTMADE."`
    - Main heading: `"Crochet & Jewelry Made with Love ♡"`
    - Separator: A centered purple sparkle icon (`Sparkles` or similar SVG shape).
    - Paragraph text: `"Unique handmade crochet pieces and timeless jewelry, crafted to add beauty to your everyday. Every creation tells a story of patience, passion, and the art of slow living."`
    - Button: `"Explore Our Collection"` with an arrow symbol, dark violet pill container.
  - **Right column:** Rectangular vertical image wrapper with slightly rounded corners containing `/images/hero_crochet_3.png` (or `/images/hero_crochet_2.png`).
  - **Overlay badge:** A rotating circular text SVG badge `"HANDMADE WITH LOVE • FOR YOU"` overlapping the bottom-left of the right image.
  - **Background outline texts:** Add decorative absolute-positioned text layers in the background:
    - Left side: repeated `"NEW ARRIVALS"` text outlines with low opacity.
    - Right side: repeated `"NEW ARRIVALS"` text outlines with low opacity.
  - **Background illustration:** Leafy outline SVG drawing in the top-right quadrant of the center column.
- Create a floating feature bar at the bottom of the hero section:
  - Container with white background (`bg-white/95 backdrop-blur-sm`), custom border, and soft drop shadow.
  - 3 items:
    1. **HANDMADE** with care (Heart icon)
    2. **PREMIUM** quality materials (Sparkles/Diamond icon)
    3. **WORLDWIDE** shipping (Globe icon)

## Verification Plan

### Automated Tests
- Run `npm run build` or `next lint` to verify compilation and typescript checks pass.

### Manual Verification
- Verify the responsiveness (collapsing columns to a single column on mobile).
- Check the visual styling of the circular badge, arched image, background outlines, and feature bar.
