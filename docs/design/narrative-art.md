# Narrative, dialogue and art direction (§7, §7b)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

## 7. Narrative & dialogue (✅ concept, details open)

- ✅ **Occasional dialogues with the gods**, in the style of a visual novel or Hades.
- ✅ A **trickster god (Luck)** acts as a friendly guide during the tutorial run.
- 🟡 Dialogue is triggered by events: first death, first pact, Devotion thresholds, rare drops, the approach of the final boss.
- 🟡 Relationship depth with a god (Devotions) unlocks more of that god's dialogue, which is a story reward for investing in them.
- ✅ v1 dialogue is a **visual-novel screen**: a large portrait, a speaker name colored per god, and a text box (see §7b for the art).
- ✅ **Talking with a god pauses the doom timer** (game time).
- ✅ A **hub screen** between runs (meta-upgrades, the gods). **No conversations in the hub for v1**, but the screen is designed so they can be added later.

---

## 7b. Art direction (✅ approved)

Full details live in `docs/art/` (`ART_DIRECTION.md`, `PORTRAIT_SPECS.md`, and one brief per god in `docs/art/gods/`).

- ✅ **Style:** painterly, Hades-like, bold ink outlines, on a dark UI. Portraits are made with an **AI image generator**.
- ✅ **God accent colors** (used on upgrade tags, the dialogue speaker name, and portrait lighting):

| God | Accent |
|---|---|
| Sekmeth | `#4fbf86` |
| Vyzemir | `#b98a3e` (fallback `#a8692f`, since it sits close to Godly gold) |
| Garrak Ogul | `#e8782c` |
| Aoqaa | `#5b6fd6` (close to Mythic violet, so watch for confusion) |

- ✅ **Rarity vs. god color:** rarity owns card borders and glow. A god's accent appears only on its tag, its speaker name and its portrait lighting.
- ✅ **Portrait spec:** 1024×1536 transparent WebP. Icon 128×128 (plus a 256×256 `@2x`).
- ✅ **Paths:** `public/art/gods/<id>/portrait-<expression>.webp` and `icon.webp`. Fallback order: webp → svg → text. A missing expression falls back to `neutral`.
- ✅ **Expressions:** `neutral`, `pleased`, `angry`, plus **two signature expressions per god**.
- ✅ **World Ender:** no portrait and no accent color. A shadow mass with dim crimson eyes appears over the shrinking bar, and its name is shown as **"???"** in the doom color.
- ❓ **Gods' pronouns** are not defined yet (the briefs avoid them).
