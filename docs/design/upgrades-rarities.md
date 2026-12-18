# Upgrade rarities and repeatable Mortal tier (§4)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

### Upgrade rarities (✅ tiers, colors and weights accepted as the starting point)
Five tiers, with the top ones very rare:

| # | Rarity | Color (on a dark UI) | Drop weight |
|---|---|---|---|
| 1 | **Mortal** | Bone grey `#9a9690` | 60% |
| 2 | **Enlightened** | Cold teal `#4fa3b8` | 28% |
| 3 | **Mythic** | Violet `#9a5fd1` | 9% |
| 4 | **Godly** | Gold `#e3b341` | 2.5% |
| 5 | **Cataclysmic** | Blood red `#d9392b` with a slow glow | 0.5% |

- Weights apply **per card**, and 3 cards are offered per level-up. Across a long run of about 28 level-ups (about 84 cards), that gives roughly 2 Godly offers on average, and a Cataclysmic offer in about 1 in 3 long runs.
- 🟡 **Rarity gating:** higher tiers unlock gradually. The tutorial run only offers Mortal and Enlightened.
- Luck effects (**Sekmeth**) can shift the weights toward higher tiers.
- Don't rely on color alone. Show the rarity name and use a distinct border style per tier, so the tiers still read for colorblind players.

#### Repeatable Mortal tier: the upgrade pool never runs out (✅ decided)
A 30-minute run has 25–30 level-ups, more than the unique upgrades of two pacts. The rarity tiers decide what repeats, so the pool never gets exhausted:
- ✅ **Mortal upgrades are repeatable:** small, with **no stack limit**. This includes each god's boons (below).
- ✅ **Enlightened and higher upgrades are unique:** powerful, taken once (stack limit 1 by default). Once taken, they leave the pool.
- ✅ **Each card rolls its rarity first** (the weights above, gated per run), then draws an eligible upgrade of that tier from your pacted gods. If none is eligible at that tier, it **falls back to the next lower tier**, down to Mortal, which always has options.
- ✅ **A level-up always shows a pick screen of 3 cards**, with no duplicate cards in one offer.
- ✅ The Mortal tier is a normal, frequent part of the draw (about 60% of cards), **not a last resort**.
- ✅ **Each god has repeatable Mortal boons**: small, tagged with that god, **no stack limit**. They are ordinary Mortal cards in the draw, not a fallback.
- ✅ **"Unaligned" boons appear only if you have made no pact.** (Mortal rarity, no god, no stack limit, the tag says "Unaligned".)
- 🔮 Deliberately playing **without any pact** (declining every offer) could become a build or challenge. It is **not implemented**, so for now the Unaligned boons are not reachable in play.
  - Placeholder boons: **3 small boons per god**, themed to that god and using existing stats, so even a run with one pact can fill 3 cards. Suggested effects: Sekmeth (+1% Shimmer hit chance, +0.5% Shimmer crit chance, ×1.03 XP gain), Vyzemir (×1.05 Bone per click, +0.5 Bone per click, ×1.03 XP gain), Garrak Ogul (×1.05 XP gain, ×1.03 XP gain, ×1.03 Bone per click), Aoqaa (+5 s doom timer, ×1.03 XP gain, +0.5% Shimmer hit chance). Names are free to choose, in each god's tone.
  - Unaligned placeholders (kept for the no-pact case): Scraps of Favor (×1.05 XP gain), Steady Hands (×1.05 Bone per click), Fortune's Crumbs (+1% Shimmer hit chance).
  - Mortal cards stay small, so the higher tiers always feel like an event.
- 🟡 **Content guideline:** every god needs enough distinct Mortal upgrades (at least 3, ideally 5 or more) so offers stay varied, since Mortal is about 60% of the cards.

#### Upgrade cards show which god grants them (✅)
Every upgrade card must indicate its god, with a **tag, a color, or both**.
- 🟡 Suggested split so the two don't clash: **rarity = border and glow**, **god = a name tag (chip) with an accent color**.
- ✅ Each god has an accent color (see §7b), also used for their dialogue speaker name.
