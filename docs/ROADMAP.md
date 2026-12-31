# Skyrise roadmap

> What is decided in the design docs but **not built yet**, what is still open, and in what order to build. Written 2026-12-30 from the design sessions of 2026-12-22 to 12-23. The design docs hold the *why*; each line here says where to look.
> Keep this file short: tick or delete a line when it is built (and move any lasting rule into `docs/design/`). Open questions live in `docs/CHOICES.md`; this file only points at them.
> Legend: ✅ decided · 🟡 placeholder numbers · ❓ open · 🔮 later.

## Build queue (decided, not built)

Suggested order: 1, 2, 3 are small and unblock others; 4 to 6 are the god rework batches; 7 changes the save; 8 keeps the sim honest.

### 1. Deepening (`gods-pacts.md` §3, CHOICES "Deepening has no resource cost")
- [x] ✅ Remove the favored-resource cost from depths 2 and 3 (`src/data/gods.js`, `costReq`, the Pact sub-tab checklist, tests). Requirements become Devotion Rank, level, 1 Pact Capacity.
- [x] ✅ **Deepen hint on the god-offer screen:** when a god offer opens and a held god can deepen now, the Decline button shows a "Deepen available" tag (replaces the plain Deepen button, which was dropped 2026-12-30). Hidden if anything is missing.

### 2. Names and labels
- [x] ✅ **God labels:** one role tag per god (Vyzemir and Garrak Economy, Sekmeth Support, Aoqaa Utility) replaces `qualifiers`; complexity becomes Sekmeth Moderate, Garrak Low. Offer cards and the Gods tab follow (`gods-pacts.md`, last section).
- [x] 🟡 **Glimpse screen look:** a faint blue wobble in the background while picking, so it reads as seeing the future (Aoqaa's accent #5b6fd6).

### 3. Sekmeth (`gods-pacts.md`, CHOICES "Sekmeth depth 2: Jackpot")
- [x] ✅ Replace Pity (depth 2) with **Jackpot**: 1% Super Crit paying ×10 a normal crit, on top of the crit chance. Reroll stays at depth 1.
- [x] After building: add a `jackpot` ablation to the sim and run `--followers` at depths 2 and 3. If a many-Auto-gambler run overshoots, try 0.5% before touching the ×10. (Run with `--deepen`; 0.5% tried, result in CHOICES.)

### 4. Garrak (`gods-pacts.md`, CHOICES "Burn Bone is a conversion" and "Garrak: scaling costs")
- [ ] ✅ **Burn Bone** converts all held Bone at 2:1 (minimum 10) 🟡, and the Ember from a burn gives **no XP** (a conversion, not a gain; the code gives +10 XP today). Re-run the sim afterwards.
- [ ] ✅ **Overstoke** costs 4 seconds of base Ember income (the rate without a burst), floor 25 🟡. The button must show the current price.
- [ ] ✅ **Wildfire** also multiplies Brazier output during a burst (×1.5 🟡), on top of Digger ×2.
- [ ] ✅ **Garrak ceiling:** trim his early Ember or Stoke so he sits near Vyzemir (about 17 level-ups at 5 min in the sim, from about 20). Number not chosen.

### 5. Aoqaa (`gods-pacts.md`, `economy.md` §11, CHOICES "Listener rule rework")
- [ ] ✅ **Listeners** roll independently at each Whisper spawn, each success pays `whisperGain` and does not remove the Whisper. No 90% cap, no per-spawn limit; each Listener's chance clamps at 100%. Replaces the combined roll and `w.spawn = null` in `catchWhisper`; update the Whispers-per-second figure in `game.js`.
- [ ] ✅ **Glimpse split:** seeing keeps the Whisper cost `ceil(5 × 1.5^n)`; taking a card costs doom-timer seconds (8 s, +2 per card taken this run 🟡). Paid seconds shorten the run and so its Souls (`endTick`, reverse of Hold the Hour). Refuse a take that costs at least the time left.
- [ ] After building, update `economy.md` §2 and §11, Aoqaa depth 3 ("Listener +10%") and the Aoqaa Whisper boons.

### 6. Devotion rank 4 (`meta-progression.md` §4, CHOICES "Devotion ranks 5 to 10")
- [ ] 🟡 Replace "Gather 300" with **use your kit in one run, with the pact**: Sekmeth Reroll 5 times, Garrak Overstoke 10 times, Aoqaa Glimpse 3 times, Vyzemir reach Hoard's maximum (+40% at depth 2, 1,000 Bone). Needs per-run ability use counters in `run.abilityState`, a new milestone event, a **save version bump**, and removing the `gather` event and `run.gathered` once nothing reads them.

### 7. Sim (`scripts/sim.js`, CHOICES "Sim findings", "Balance effects", "Pair scenarios")
Done 2026-12-22/23: each god's abilities, solo and **pair scenarios** (both orders), `--smart` best-card player, "pick q".
- [ ] Model multi-catch Listeners and Glimpse's take cost; the Burn Bone share and no-XP burn; Hold the Hour.
- [ ] A "held Bone" readout (for Tithe), `jackpot` ablation.
- [ ] 🔮 Measured card values instead of the tier guess (force each boon as a first pick, read the level-up difference).
- [ ] Re-run every scenario after items 3 to 5 and update the CHOICES findings.

## Decided direction, no build yet
- ✅ **Role principle** (`gods-pacts.md` §3): Economy gods (Vyzemir, Garrak) lead solo; Support and Utility gods (Sekmeth, Aoqaa) are the second pact. The sim says an Economy god first then Sekmeth gains about +1 to +2 level-ups, and a support god taken first loses badly.
- ✅ **Pacing targets** (`economy.md` §2e) describe an **engine-aware player** and are a **floor**: Economy gods above, Support and Utility gods on it. No further tuning until more content exists.

## Open (see `docs/CHOICES.md`)
- ❓ **Aoqaa's slow start:** his first Whisper comes 20-40 s in (first level-up 19.4 s against 12-15 s). A fixed early Whisper after the pact is one idea.
- ❓ **XP curve gaps** at the end of long runs (deferred until run length is settled).
- ❓ **Devotion ranks 5 to 10:** no milestones yet.
- ❓ Run 1's shop: should the Auto-gambler wait for half cost? (`economy.md` item 10).
- ❓ Rollout order of the other gods (complexity no longer orders it); a second role tag per god if one is too coarse.
- 🟡 Cards (boons) that improve the new abilities (a lower reroll fail chance, a cheaper Glimpse): open design space.
- Shelved: **Tithe cap** (unbounded interest on held Bone; revisit with a held-Bone readout). Idea parked: **Banish the future** for Glimpse.

## Reading order for a new session
1. `GAME_CONCEPT.md` (the index), then only the topic file the task needs (map inside it).
2. This file for what is queued; `docs/CHOICES.md` for the details and the numbers behind each item.
3. `docs/design/CHANGELOG.md` is history only.
