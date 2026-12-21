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
  - ✅ **Each god has about 15 cards** (5 Mortal, 4 Enlightened, 3 Mythic, 2 Godly, 1 Cataclysmic), built around that god’s own stats: Sekmeth (Shimmer odds, crit size, auto-gamblers), Vyzemir (Bone per click, Diggers), Garrak Ogul (passive Ember, Braziers, the Stoke burst), Aoqaa (Whispers, Listeners, the doom timer). Names and numbers live in `src/data/upgrades.js`.
  - ✅ **No "same bonus, bigger number" cards.** Inside one god, no two cards share the same set of (stat, kind) pairs. Mortal cards are single-stat atoms (and may add on a stat another god also touches). Higher tiers combine stats, switch add and mult, or trade off (e.g. +crit amount for −hit chance). A little overlap between different gods is fine. XP gain is rare (a few high-tier cards, never a Mortal boon).
  - ✅ **Power by tier:** Enlightened is about one pact rank, Mythic about ×2 on its stat, Godly about ×2.5 or two stats at once, Cataclysmic changes how the god plays (e.g. Sekmeth’s gambles can no longer miss, Garrak Ogul’s Stoke is almost always burning).
  - ✅ **Stat math (changed 2026-12-20):** stat = (base + adds) × mults, so a ×N card multiplies the base and every add. (Before this it was base × mults + adds, which made a ×1.5 card worth less than a +1 card early on.) Code (`computeStat`) and `npm run sim` still use the old order; changing them, then re-checking Vyzemir, Grades and the pact-depth numbers, is a follow-up. 🟡 Adds from pact depth bonuses count as adds like any other. The Shimmer odds clamp (`shimmerOdds`) caps hit chance at 1 minus crit, which is what makes Cataclysmic Fate Unspooled ("never miss", +60% hit) work.
  - 🟡 **Not built yet (need new mechanics):** Aoqaa peeking at or rerolling offers and a 4th card per pick, Sekmeth refunding Bone on a miss or shifting rarity weights, Vyzemir cheaper followers and per-Digger scaling, Garrak Ogul burning Bone for XP.
  - Unaligned boons (kept for the no-pact case): Scraps of Favor (×1.05 XP gain), Steady Hands (×1.05 Bone per click), Fortune's Crumbs (+1% Shimmer hit chance).
  - Mortal cards stay small, so the higher tiers always feel like an event.
- ✅ **Content guideline:** every god has at least 5 distinct Mortal cards (tests require 3), so offers stay varied, since Mortal is about 60% of the cards.

#### Upgrade cards show which god grants them (✅)
Every upgrade card must indicate its god, with a **tag, a color, or both**.
- 🟡 Suggested split so the two don't clash: **rarity = border and glow**, **god = a name tag (chip) with an accent color**.
- ✅ Each god has an accent color (see §7b), also used for their dialogue speaker name.

#### Grades: card strength tied to Pact Depth (✅ decided 2026-12-19, numbers 🟡)
A second axis on every god card, separate from rarity. **Rarity** decides which card you get. **Grade** (1 to 3) decides how strong that card is. The word "tier" stays with rarity.
- ✅ **Unlock:** deepening a pact to depth N lets that god's cards roll Grade N. A card's Grade is capped by its god's current Pact Depth (§3).
- ✅ **Roll order:** rarity, then the card (from your pacted gods), then the Grade roll. Each pick rolls its own Grade, so repeatable Mortal cards stack at mixed Grades.
- ✅ **Odds** (locked Grades fold down to the next lower one, like the rarity fall-back rule):

| Pact Depth | Grade 1 | Grade 2 | Grade 3 |
|---|---|---|---|
| 1 | 100% | | |
| 2 | 60% | 40% | |
| 3 | 60% | 30% | 10% |

- 🟡 **Magnitude:** the Grade scales the *effect*, not the raw value, so adds and mults behave alike (a ×2 card becomes ×2.25, not ×2.5). Starting factors: **Grade 2 ×1.25, Grade 3 ×1.5** of the effect. Grades come from a formula, so no card needs hand-written variants, but card text must be generated from its mods.
- ✅ **Rolled at offer time:** a card's Grade is rolled when the offer opens, so the pips show on the card you pick. Only god cards roll (depth 1 and Unaligned boons use no randomness). Stack limits count copies across all Grades, and each copy keeps its own Grade.
- ✅ **Mult floor:** a mult is clamped to at least ×0.05 after Grade scaling, so a ×0.25 cooldown card (Pyroclasm) cannot go negative at Grade 3.
- ✅ **Card text is generated** from the mods; flavor the mods can't show (e.g. "can no longer miss") is a hand-written note.
- ✅ **Display:** the card shows Grade pips, the same circle indicators as Pact Depth. Shape, not color, so it reads for colorblind players. **Unaligned boons** have no god, so they show no Grade (they are Grade 1).
- ✅ **Unique cards stay unique at any Grade** (Enlightened and higher leave the pool once taken). A Grade 1 pick of a unique card is locked in at Grade 1 for the run. ❓ A fix (re-offering a unique card at a higher Grade) was considered and rejected for now, because a card below full Grade also feels bad. Revisit later.
- ✅ **Depth 3 is a long-run reward:** its level requirement (§3 placeholder: 10) means Grade 3 rarely matters in 10-minute runs.
- 🟡 **Balance risk:** deepening already gives a strong flat bonus, and Grades compound it, so snowball gods (Vyzemir) need checking with `npm run sim` once built.
- 🟡 **Save shape:** a pick stores its Grade. `meta.seenUpgrades` is unchanged, because the codex shows every Grade of a seen card (§2g). This needs a save version bump and a migration for the stored picks.
- 🔮 **Hooks:** Sekmeth could shift Grade odds like he shifts rarity weights. Aoqaa's peek could show the Grade before you pick.
