# Portrait specs and file layout

Proposal for review. The build session loads from `public/art/` (served at `/art/...`).

## Deliverables per god
| Asset | Master size (AI/artist) | Shipped size | Ratio | Format |
|---|---|---|---|---|
| Dialogue portrait | 1536 x 2304 | **1024 x 1536** | 2:3 | WebP with alpha, quality ~85 |
| Icon (upgrade card tag, god list chip) | 512 x 512 | **128 x 128** (also `icon@2x` 256 x 256) | 1:1 | WebP with alpha |
| God list / pact screen card art (optional, later) | 1536 x 2304 | reuse the neutral portrait | 2:3 | n/a |

- Portrait composition: head and upper body fill the frame; **eyes in the upper third**; leave about 8% empty margin on the sides so glow isn't clipped; the bottom edge may bleed (fade or crop) into the dialogue box.
- Background **transparent**. Preview on `#0c0b0e` and `#16141a`.
- Icon: **head only**, tight crop, centered, silhouette readable at 32 px; flat dark disc behind is drawn by CSS, not baked in. Safe area is a centered circle at 90% of the canvas (CSS may crop round).
- All expression files of one god use the **same canvas, same crop and same head position** so swapping expressions never makes the portrait jump.
- Keep each WebP under about 250 KB (icons under 20 KB).

## Required expressions
Core set (every god): `neutral`, `pleased`, `angry`. Signature (one or two per god, see briefs):
- Sekmeth: `sly`, `worried`
- Vyzemir: `scheming`, `disdain`
- Garrak: `amused`, `wounded`
- Aoqaa: `foresight`, `sorrowful`

Fallback rule for the loader: if `<expression>` is missing, use `neutral`.

## File layout and naming
Folders use the god `id` from `src/data/gods.js` (lowercase, no spaces): `sekmeth`, `vyzemir`, `garrak`, `aoqaa`.

```
public/art/
  gods/
    <god-id>/
      portrait-<expression>.webp      e.g. portrait-neutral.webp
      icon.webp                       128 x 128
      icon@2x.webp                    256 x 256
  world-ender/
    presence.webp                     (later)
    eyes.webp                         (later)
```

Rules:
- Lowercase, hyphen only between `portrait` and the expression, expression names are single lowercase words.
- URL form in code: `/art/gods/${id}/portrait-${expression}.webp` and `/art/gods/${id}/icon.webp`.
- **Placeholder SVGs** live in the same folders with the same base names (`portrait-neutral.svg`, `icon.svg`). Final files are WebP; the loader tries `.webp` first, falls back to `.svg`, then to the plain text/colored-name display.
- Optional: a data field per god listing available expressions, so the code needn't probe files.

## Accessibility
- Portraits are decorative; give them `alt=""`. The speaker name stays text and colored by the god accent, with enough contrast on `#16141a` (all proposed accents are fine).
- Dialogue must be fully readable without the portrait.

## World Ender (later asset, not v1)
The World Ender is **not a god** and must not look like one: no face to read, no portrait frame. It appears **over the shrinking doom bar** at the bottom of the screen.

- **Shadow mass:** a formless dark mass above the bar, darker than `#0c0b0e` so it reads as *absence*, with soft edges of smoke and cracked-sky tendrils. Slightly **bleeds upward from the bar** and gets denser as the bar shrinks, at the right of the bar (where the time runs out).
- **Glowing eyes:** two (or more) small, cold, pale eyes, hinted rather than shown. Doom red `#8f2a22` leaning to a hot ember core; they appear sparsely, blink out, and **open wider at low time**. Keep them clear of god accent colors and of rarity red `#d9392b`: use a **dim, deep crimson, low saturation**, so Cataclysmic cards still pop.
- **Voice:** a **deep, low voice**; no design needed for v1 text-only. In text: no portrait, no accent-colored name; use a name like `???` (nobody knows its true name) in doom color, text slightly distorted.
- **Assets:** `public/art/world-ender/presence.webp` (wide, e.g. 2400 x 400, transparent, tileable at the left/right ends) and `eyes.webp` (small sprite sheet, 2-4 states: dormant, watching, awake). CSS handles animation (opacity, slow drift). Respect `prefers-reduced-motion`.
- Generation prompt: `a vast mass of black shadow with faint tendrils, pale cold glowing eyes barely visible, formless, horizontal composition, transparent background, dark fantasy, no face`.
