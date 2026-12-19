# Skyrise design changelog (§9)

History only. Do not read this to learn the current design; the topic files hold the current state.

- *2026-12-16*: Initial concept doc created from the first planning session.
- *2026-12-16*: Added Wrath god, 2-pact limit, gathering hybrid, resources, reset layers, Souls/Devotions, apocalypse entity concept, five rarities. Deicide and layer 2 moved out of v1.
- *2026-12-16*: Added fourth god (Luck, trickster tutorial guide) and fourth resource, dialogue concept (§7), and a tech stack proposal (§8).
- *2026-12-16*: Luck is a snake, fourth resource named Shimmers, dialogue pauses the timer, tech stack accepted in full.
- *2026-12-16*: God names (Sekmeth, Garrak Ogul, Aoqaa, Vyzemir), Shimmers mechanic, hub screen, World Ender, Souls formula, Devotions as achievements. Added proposals for the XP curve (§2e), rarity colors and weights, and Devotion milestones.
- *2026-12-16*: XP curve, rarity colors and weights, and Devotion milestones accepted as starting values.
- *2026-12-16*: Run ends only on the timer (or early-end button). All resources buy automation. Upgrade cards show their god. First meta upgrade is The Pantheon (opens gods, timer to 10 min). World Ender shown over a shrinking bottom bar, and its demand is resources via a deicide-style ritual.
- *2026-12-16*: The Pantheon opens all three remaining gods at once, run 1 is Sekmeth only, and future gods roll out progressively. The World Ender is **out of v1** as a fight: it just ends the run, and post-v1 it requires slaying all gods in the run first. Added complexity and playstyle labels for gods.
- *2026-12-16*: A slain god is gone only for the cycle (and "all gods" may become "N gods" in v2). v1 goals defined (Devotion ranks, Soul upgrades, delaying the apocalypse). Expanded the list of missing resource details with placeholder values.
- *2026-12-16*: Resources always available once unlocked, pacts are free and offered roguelike-style (3 choices at the start, 3 more at level 5), placeholder resource numbers accepted.
- *2026-12-16*: Choice screens pause the timer. Added pact deepening (costs resources, tied to Devotion rank), and an Active Pacts panel with a Manage screen.
- *2026-12-16*: Devotion rank caps pact depth, so the tutorial run has no deepening.
- *2026-12-16*: God portraits moved into v1 scope (§1, §5, §7), after the build session flagged the stale "no art" lines.
- *2026-12-17*: Pact ranks 1 to 3 defined: rank 1 is the free pact, every rank grants a passive bonus, max rank is gated by Devotion rank. Placeholder bonuses and costs added to §3.
- *2026-12-17*: Pact rank bonuses made much stronger (about 3 to 5 times larger). Removed the Devotion line from the early-end confirmation.
- *2026-12-17*: Replaced the "pool runs out" idea: Mortal upgrades are repeatable, Enlightened and higher are unique, and each card rolls its rarity first (falling back to lower tiers). The pool never runs out.
- *2026-12-17*: (superseded by the entry above) Added a proposal for when the upgrade pool runs out: a level-up always shows 3 cards, and empty slots are filled with small repeatable boons. Boons are god-aligned and unlimited, and "Unaligned" boons only appear with no pact (a future pactless play idea).
- *2026-12-17*: Added the Congregation shop (repeatable followers plus one-time rites), the left-side tabs (Resources, Congregation, Gods), and the Gods codex with silhouettes for locked gods.
- *2026-12-17*: Playtest: the Congregation intro is time-based (about 75 s in, 20 s after the last pop-up), an always-visible resource strip was added, and the XP curve is flagged as too fast early.
- *2026-12-17*: XP curve retune approved after the simulation (base 40, growth ×1.5 as starting values; run 1 had about 18 level-ups against a target of 6 to 8). Added a 10-minute run target of 10 to 14 level-ups.
- *2026-12-17*: XP curve tuned to base 65 and growth ×1.45 (run 1 meets its targets). The growth ease-off for longer runs is deferred until real play and more content.
- *2026-12-17*: Ending a run early counts as completing it for Devotion. The run screen shows projected Souls.
- *2026-12-16*: Art direction approved (§7b): painterly Hades-like style, final god accent colors, portrait spec and paths, and the World Ender's look.
- *2026-12-18*: Docs cleanup against the code: XP cost growth is ×1.45 (stale ×1.3 and the old playtest note removed), the nav has four tabs (Upgrades added), pact rank requirements are the specific milestone lists in code (rank 2: First pact + Complete a run; rank 3: Deepen the pact + Complete 3 runs), and Aoqaa's timer bonus is +30/+60/+90 s (code fixed).
- *2026-12-18*: Upgrade rework (§4): about 15 cards per god on that god’s own stats, no repeated same-stat cards inside a god, stronger top tiers. Replaced the placeholder XP and Bone boons.
- *2026-12-19*: Consolidated `docs/CHOICES.md` into the design docs: follower pricing and net Bone rate (§2f), rite reveal and Whisper details (§2c), stat math (§4), upgrade count (§5), stale XP numbers and rank 2/3 stand-in note fixed. Pact slot cap, Ember with no passive base and the layout stay in CHOICES as pending decisions.
- *2026-12-19*: Confirmed: run 1 has 0 pact slots until Sekmeth's intro, then 1 (§3). Ember has no passive base and Stoke gives a flat 5 until the first Brazier (§2c.4). Layout is a top bar for XP and a right-hand Resources column (§2g).
- *2026-12-19*: Split Pact Depth (in-run, 1 to 3, bought by meeting a requirements list: resource, Devotion Rank, run level) from Devotion Rank (permanent, goal 10 per god, milestones; caps depth, unlocks dialogue and talent-tree depth). Added a Talents sub-tab concept to the Gods tab (§3, §4, §2g). "Deepen to depth 2" is no longer a Devotion milestone.
- *2026-12-19*: Added Grades (§4): every god card rolls Grade 1 to 3, capped by that god's Pact Depth (odds 100 / 60-40 / 60-30-10, effect ×1.25 and ×1.5, pips on the card). Unique cards stay unique at any Grade.
- *2026-12-19*: Upgrades tab (§2g): clickable Grade pips show all three Grades of a seen card; this-run list has one row per card and Grade. `meta.seenUpgrades` needs no Grade tracking.
- *2026-12-19*: Added Pact Capacity (§3, §4): a Souls-set cap on total Pact Depth across all pacts, replacing "2 pacts per run". A new god or a deepening each uses 1. God offers at the start and every 5 levels while there is room, and can be declined. Portraits show held gods plus one "?" per free capacity.
- *2026-12-19*: Pact Capacity: The Pantheon does not raise the cap (run 2 is cap 1). A one-time Souls node "+1 Pact Capacity" needs The Pantheon. The cap shows as numbers, not pips.
- *2026-12-19*: Hub and Souls tree (§4): run-end summary, hub, tree with prerequisite lines, Pantheon and "+1 Pact Capacity" both 1 Soul. The Pantheon no longer extends the timer, and run 2 is 5 minutes (§2, §2e). Open: what lengthens later runs.
- *2026-12-19*: Hub conversations are post-v1. Run lengths start short and settle on a longer "real" length later (§2); how they lengthen is open.
