# Skyrise: Art Direction

Status: draft for review. Tooling: **AI image generator**. Style chosen: **painterly, Hades-like**.

## Tone
Dark, solemn, a little wry. The gods are old, vain and frightened allies of necessity, not heroes. Beauty with menace. The world is ending; the art should feel like candlelight in a vast dark room.

## Style
- **Painterly with bold ink outlines**: confident dark linework, soft painted shading, clear value structure. Think Hades character portraits (Supergiant), plus some Darkest Dungeon grit in the texture.
- **Strong silhouettes.** Each god must be recognisable as a flat black shape at icon size.
- **Dramatic rim light** in the god's accent color against a near-black background; the face and eyes are the brightest, most saturated area.
- Mostly **desaturated bodies, one saturated accent per god** (eyes, glow, markings). Never more than one hot color per portrait.
- Gods are **bust or three-quarter portraits** cropped like visual-novel sprites, looking slightly off-camera toward the dialogue box, with room for their expressions to read.
- Avoid: bright cheerful palettes, anime-chibi proportions, photorealism, cluttered backgrounds, text or logos in the image.

Reference points to hand to the generator or to compare against (the user can swap in their own): Hades (Supergiant) character art, Darkest Dungeon illustration, Slay the Spire / Monster Train boss portraits, Hollow Knight promo art for mood.

## Palette (matches `src/styles/main.css`)
| Role | Hex |
|---|---|
| Background | `#0c0b0e` |
| Panel | `#16141a` / `#1d1a22` |
| Border | `#2c2832` |
| Text | `#d8d3cc` |
| Muted | `#8a8590` |
| UI accent (ember) | `#b8553a` |
| Doom | `#8f2a22` |

Portrait backgrounds are **transparent**; the dark panel shows through. Bodies should sit in the range of the panel colors (blue-black to warm black) so a portrait never looks pasted onto the UI.

## Rarity colors vs. god accent colors
Rarity (fixed in the concept doc §4): Mortal `#9a9690`, Enlightened `#4fa3b8`, Mythic `#9a5fd1`, Godly `#e3b341`, Cataclysmic `#d9392b`.

Problem: the current placeholder god accents sit close to rarity hues (Vyzemir gold vs Godly, Garrak orange vs Cataclysmic, Aoqaa blue vs Enlightened). Rules to keep them readable together:

1. **Rarity owns the card border and glow; the god owns the small tag only** (the icon chip and name on the card). A god color never fills a border, and a rarity color never tints a portrait.
2. **Rarity also differs by border style** (already in `rarities.js`), so color is never the only cue.
3. **Shift god accents away from rarity hues** (proposed below) and keep them a little less luminous than rarity colors, so Godly gold and Cataclysmic red stay the brightest things on screen.
4. Portraits are lit with the god's accent only. Never use rarity colors in portrait lighting.

### Proposed god accents (replace the placeholders in `src/data/gods.js` when approved)
| God | Placeholder now | Proposed | Notes |
|---|---|---|---|
| Sekmeth | `#5fbf8a` | `#4fbf86` emerald | Cool green, clear of Enlightened teal `#4fa3b8`. Keep. |
| Vyzemir | `#d9a441` | `#b98a3e` old bronze | Dull, dark, tarnished metal vs. Godly's bright `#e3b341` luminous gold. Still the closest pair; if it fights Godly in practice, move to deep amber-brown `#a8692f`. |
| Garrak Ogul | `#e0622f` | `#e8782c` molten orange | Hotter and yellower than Cataclysmic `#d9392b`. |
| Aoqaa | `#6f8fe0` | `#5b6fd6` deep indigo | Darker and bluer than Enlightened teal. Closest to Mythic violet; keep it blue-leaning. |

Design-doc note: these are art proposals only. Changing the accents in `gods.js` is for the build session once approved.

## Consistency workflow for AI generation
- Generate **one neutral "model sheet" per god first** (front, three-quarter, silhouette), pick the winner, then derive expressions from it using image-to-image / character-reference (`--cref` or equivalent) at low-moderate variation.
- Keep a fixed **style prefix** and **negative prompt** (see each brief and the shared block below) so the four gods look like one cast.
- Same camera, same framing, same light direction (rim light from upper left, accent-colored) for every portrait.
- Cut out the background after generation (transparent), then check on `#0c0b0e` and `#16141a`.

### Shared style prefix
> dark fantasy painterly character portrait, bold dark ink outlines, soft painted shading, Hades Supergiant Games style, dramatic rim light, near-black background, strong silhouette, three-quarter bust, looking slightly off-camera, no text

### Shared negative prompt
> text, watermark, logo, frame, border, bright cheerful colors, photorealistic, anime chibi, extra limbs, cluttered background, human face, modern clothing

## Contradictions / things to record
- (Resolved) The final god accent colors are now recorded in the concept doc (`docs/design/narrative-art.md`, §7b) and match `gods.js`.
- Aoqaa is "flying whale of Omens" and Garrak Ogul is "lava crocodile": the doc gives no gender or voice. Briefs avoid pronouns beyond "it/they" placeholders; tell the planning session if a pronoun is wanted.
