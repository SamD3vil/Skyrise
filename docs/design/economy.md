# Resources, automation, XP and levels (§2c, §2e)

> Part of the Skyrise design doc. Index and legend: [GAME_CONCEPT.md](../../GAME_CONCEPT.md). Section numbers (§) are kept so code comments still resolve.
> Legend: ✅ decided · 🟡 proposal · ❓ open · 🔮 future / post-v1

### 2c. Resources (✅ decided, details 🟡)

✅ **Several neutral resources**, each gathered in a different way. Gods favor different resources.

✅ Starting set (user approved):

| Resource | Gathering style | Favored by |
|---|---|---|
| **Bone** | Clicked by hand, then automated | Greed (hoards and multiplies it) |
| **Ember** | Accrues passively, but only from Braziers (no free base rate), plus a **Stoke** click | Wrath (burns it for burst gains) |
| **Whispers** | Appear at random and must be caught | Omens (surfaces them early and reveals more) |
| ✅ **Shimmers** | Gambled: each click consumes 1 Bone for a random result (see below) | Luck (bends the odds) |

#### Shimmers (✅ base mechanic)
One click on Shimmers **consumes 1 Bone**, then rolls:

| Roll | Chance | Result |
|---|---|---|
| Nothing | 50% | 0 Shimmers (the Bone is lost) |
| Hit | 45% | 1 Shimmer |
| Crit | 5% | 2 Shimmers (the crit amount and the odds are upgradable) |

- Expected yield at base odds: **0.55 Shimmers per Bone** (0.45 + 0.05 × 2 = 0.55).
- 🟡 Because each Shimmer costs about 1.8 Bones on average, a Shimmer has to be **worth clearly more than a Bone** (e.g. about 3 XP vs. 1 XP) or nobody will gamble. Luck boons then improve the odds, the crit, or refund Bones.
- ✅ Like every resource, Shimmers can be spent on things (see Automation below).

#### Automation: what resources buy (✅ principle, 🟡 details)
✅ **Every resource can be spent on things, and spending builds toward auto-gathering.** Spending never costs XP.

Placeholder proposal (names are not final):

| Resource | Manual action | Automation bought with it |
|---|---|---|
| Bone | Click to dig | **Diggers**: +Bones per second |
| Shimmers | Click to gamble (1 Bone) | **Auto-gamblers**: gamble on a timer, consuming Bones |
| Ember | **Stoke** click (flat gain at first, a temporary burst once income exists) | **Braziers**: raise the passive rate |
| Whispers | Click to catch when one appears | **Listeners**: auto-catch a share, or make Whispers last longer |

- 🟡 Standard idler pricing: `cost = base × 1.15^owned`.
- Automation resets with the run (layer 1). Meta upgrades can grant starting automation.
- Auto-gamblers consume Bones, which creates tension with Diggers.

**Details (✅ accepted as placeholders; the small items below are all approved).** The values are to be tuned with the simulation script and the debug panel.

1. ✅ **Resource availability (decided 2026-12-20):** **Bone is the basic resource and is always available**, in every run, so run 1 is a true sample of later runs. **Every other resource comes from a pact:** Shimmers from Sekmeth, Ember from Garrak Ogul, Whispers from Aoqaa. Taking a pact (including at a level-5 offer) adds that resource and its automation (Auto-gamblers, Braziers, Listeners) for the rest of the run. A god you never take leaves its resource locked all run. A pact also **boosts** its god's favored resource (Vyzemir's is Bone itself, so his pact opens no resource, and his offer card says "already here"). Built so: `resourceAvailable` is true for Bone, and for another resource only while its god is in `run.pacts`. In run 1 the Resources tab shows Bone only until Sekmeth's pact, after the 10-click intro; Shimmers appear then. This replaces "all four after The Pantheon"; The Pantheon now only opens the gods.
   - 🟡 Run identity comes from the added resource and the depth abilities (§3), so give god resources a higher XP value than Bone (§2e) and keep Bone a cheap engine that funds them. ❓ Whether Bone should shrink later (a late Souls node) if runs still feel alike. Each god's resource must be fun from its first minute: Ember (flat Stoke) and Whispers (a spawn every 20-40 s) are slow with no automation.
2. **Bone.** Click = +1 Bone. Digger: cost 10 Bones, +0.5 Bone/s each.
3. **Shimmers.** Auto-gambler: cost 5 Shimmers, one gamble per 2 s, consumes 1 Bone each, and idles when out of Bones.
4. ✅ **Ember.** No free passive income: the base rate is 0 and Ember comes from Braziers (cost 20 Ember, +0.25/s each). **Stoke** is a click with a 10 s cooldown. While the rate is 0 it gives a flat 5 Ember, so the player can reach the first Brazier (about 4 clicks, 40 s). Once there is income, it is a ×3 burst for 5 s on the *whole* rate (base plus Braziers). The cooldown starts at the click, so a 5 s burst leaves 5 s of cooldown after it. Boons can still add passive Ember (`emberRate`).
5. **Whispers.** One spawns every 20–40 s at a random spot in a "whisper field", lasts 6 s, and gives 3 Whispers when caught. Listener: cost 5 Whispers, +10% chance to auto-catch a spawn (capped).
6. **Cost growth** for all automation: `cost = base × 1.15^owned`.
7. **Fractions and display.** Hold decimals internally, show whole numbers, abbreviate large numbers (1.2K).
8. **Conversion.** None in v1, except Shimmers consuming Bones.
9. ✅ **Pacts are free** (see §3).
10. **Shop reveal rule.** An automation or rite appears in the shop once the player has half its cost, so the UI isn't cluttered in run 1. A rite also shows its follower requirement. Exception: Sekmeth's Digger intro reveals the Congregation and puts the Digger on offer at once. **A pact shows its resource's automation at once** (Auto-gambler, Brazier, Listener), as item 1 says, without waiting for half cost, so in run 1 the Auto-gambler shows right after Sekmeth's pact. ❓ Run 1 may want to be quieter (this rule's original reason).
11. **Whisper details.** Spawns are 20–40 s apart (start to start, seeded RNG; the first one is 20–40 s into the run) and fade after 6 s. Each Listener rolls once when a Whisper appears, and a success catches it at once. Auto-catch is capped at 90%. The Whispers per-second figure counts only Listener catches.

### 2e. XP and levels (✅ accepted as the starting point, values to be tuned)

**Rules**
- XP is awarded **when a resource is gained**. Spending resources never costs XP.
- Each resource has an XP value. Starting suggestion (tune later):

| Resource | XP each | Why |
|---|---|---|
| Bone | 1 | The baseline, always available |
| Ember | 2 | Passive, so it's worth a bit more per unit |
| Whispers | 5 | Rare and you must catch them |
| Shimmers | 3 | At 0.55 Shimmers per Bone, a gamble yields about 1.65 XP per Bone vs. 1 for banking it |

**Level cost (✅ retune approved, 🟡 parameters to be tuned with the simulation):** `xpToNext(L) = round(65 × 1.45^(L−1))` (tuned with the simulation: run 1 lands 7–8 level-ups, the first at 12.7–16 s, early gaps 15–24 s). After the upgrade rework a 10-minute run (a later run length, not run 2) lands 9–10 level-ups (10–11 before it), but its last gaps (about 110–145 s) are too long. 🟡 A possible fix is easing the growth to about 1.25–1.3 after level 6. It is **not added yet**: the simulated player owns only one Digger, so its income stalls unrealistically. Revisit it with real play and more content. The earlier values (10 and ×1.3) produced about 18 level-ups in the 5-minute tutorial instead of 6 to 8. Late levels need a gentler curve and will be tuned separately once real content exists.

| Level | 1 | 3 | 5 | 7 | 10 |
|---|---|---|---|---|---|
| XP to next (starting values) | 65 | 137 | 287 | 604 | 1,841 |

**Pacing targets** (what the curve is tuned to hit):

| Run | Length | Level-ups | Notes |
|---|---|---|---|
| Tutorial | 5 min | 6–8 | First level-up within about 15 s. First pact offered around level 2–3, guided by Sekmeth. |
| Run 2 | 5 min | 6–8 | Same length as the tutorial (decided 2026-12-19). Retune with the sim once its content is in. |
| Mid | about 15 min | 15–18 | |
| Late | about 30 min | 25–30 | Gaps grow from about 20 s early to about 60–90 s late. |

- ✅ **Who the targets describe (decided 2026-12-23):** an **engine-aware player** (takes the best boon for the god they are building around, rerolls when nothing fits), not someone taking the first boon. The sim models this with `--smart` (`docs/CHOICES.md`). Against that player the table is **low for Economy gods** (solo Vyzemir and Garrak do about 11-20 level-ups at 5 minutes, 21-27 at 15, 24-29 at 30 at depth 1) and about right for Support and Utility gods solo (Sekmeth and Aoqaa 7-8 at 5 minutes). 🟡 Read the table as the **floor**, with Economy gods above it, Support and Utility gods on it, and Garrak held to about Vyzemir's level (about 17 at 5 minutes). Do **not** tune the numbers further for now: content (gods, boons, resources) is still missing, and re-tuning on partial content would be overtuning.

**Key point:** the curve is only half of the pacing. Income grows through boons, and the cost grows ×1.45 per level, so tune the **pair** (income growth vs. XP cost), never one number alone. Plan for a small simulation script that plays a "typical" run and prints level-up times. Data-driven content makes that cheap, and the debug panel can then fine-tune it.

