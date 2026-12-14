# T3 material and technique mastery bands

User-directed design decision, 2026-12-14. Forward authority for T3, subordinate to [trade/workshop architecture](TRADE_AND_WORKSHOP_ARCHITECTURE.md) and roadmap. **Design only (E0); not runtime, not a T3 implementation work order.** Active T2e validation/fixture repair remains next.

## Required progression law

- Each material/resource and technique has a deliberately authored proficiency learning band, not a common Bronze/Silver/Gold or grade-tier ladder. Bands have independently chosen entry, width, ceiling and curve. Overlap may be 0–100%; rarity, market value, finished-product strength, facility grade and skill are separate axes. Gold may be less demanding than a common alloy. Do not rank by perceived prestige.
- Material entry and process-specific minimum proficiency are hard prerequisites, independent of ownership of resources, recipe knowledge, equipment, facility grade and explicit process capability. Novices cannot perform sophisticated alloying simply by possessing ingredients or visiting a high-grade forge. Introductory instruction and work must remain reachable.
- Each process earns bounded learning only while the relevant mastery owner remains below its authored ceiling. Gain decreases exponentially toward that ceiling, is exactly zero at/above it and cannot overshoot it. A capped recipe remains available and productive; it may be profitable or necessary but cannot be ground indefinitely for mastery. Never reduce existing mastery on capped work.
- Copper is the initial concrete example: its ordinary smelting learning ceiling should be only one or two displayed levels above the entry of its intended next progression material/technique. Establish explicit reachable handoffs and verify them, rather than applying a universal uniform overlap rule. Parallel low-complexity materials can overlap the early band; an optional unrelated material is not necessarily the successor. Do not make players repeat the near-ceiling tail as the only way to reach the successor. No global tier grid or blanket cap rule for all overlapping pairs.
- Author material bands per relevant mastery owner and method family, then place each actual process within them. A different technique on the same material may require greater mastery and contribute to its own technique/focus expertise; it may not evade that material's ceiling for shared mastery merely by changing the recipe name. Explicitly justify exceptional advanced technique bands, transfer and prerequisites. No unlimited indirect gains through related mastery.
- Keep Smithing and its Smelting branch independent; wire drawing and smelting are different methods. A character may know copper shaping without knowing ore extraction or alloying. Primary owner per operation, related transfer only if deliberately bounded; focus expertise must not give automatic all-branch competence. Example metal bands below use a proposed smelting progression axis, not a new parallel state field or the current flat Metalworking integer. For a bought ingot, working it can have different gates than producing the ingot from ore. Preserve a single authoritative mastery system when T3 replaces the temporary owner.
- Keep efficiency separate from learning. Expertise may continue to improve work time/cost/quality (if later designed) after ordinary work yields no learning. Do not confuse the existing 50% duration floor with a learning ceiling. Preserve deterministic completion ownership, actual provenance and economic value.

## Proposed authoring contract (not final implementation schema)

For a material/method family and mastery owner: stable ID, entry L, cap C, reason for width, related successors and available sources/facilities. For an operation: stable existing recipe ID, owner, material band, specific entry E (at least L), ceiling c (no greater than C for the shared owner), base gain B, taper coefficient k, technique knowledge and actual facilities/tools; normalized complexity placement (E-L)/(C-L). A more demanding operation starts deeper in the band. It may have a higher ceiling than a simple operation in the same family, bounded by C. For multiple materials, author the actual method and dependencies; do not simply use the highest market value, sum ingredient difficulties, or award full mastery for each ingredient. Hard prerequisites may span relevant owners. Explicitly define any legitimate cross-owner transfer and its ceiling.

Candidate curve, requiring calibration: with displayed proficiency p=floor(precise mastery P), E <= p < c, x=(p-E)/(c-E), award

    g = B * (exp(-k*x) - exp(-k)) / (1 - exp(-k))
    actual = min(c - P, g)

Below E: reject work; at/above c: work allowed, gain zero. Use a positive k, c>E, deterministic fixed-point fractional accumulation (or an explicitly tested equivalent), quantization policy with nonzero increments below c and exact clamping; never floor each small award to zero or create an unreachable asymptotic last level. Evaluate the taper at displayed level so the positive increment remains finite through the final interval. k=2 is illustrative, not a global constant. Do not apply a minimum gain after the ceiling. Preview honest learning availability/reasons in ordinary recipe UI; expose estimated gain or learning range, not a random secret wall.

Example with E=0, c=8, B=2, k=2: at levels 0,2,4,6,7,8 the approximate gains are 2.00, 1.09, 0.54, 0.20, 0.09, 0.00. Bronze at 6 is unlocked before copper's nearly exhausted tail. Balance the number of actual timed tasks and materials to reach 6, not just numerical elegance. Formula, precision, base gain and coefficient remain proposals pending play evidence.

## Provisional material/method coverage (illustrative shared smelting axis)

The existing catalog has copper, tin, lead, soft solder, pewter, bronze, cement brass, silver, gold, iron bloom/tempered iron and forge steel. Stainless steel is not established by the inspected material/production catalogs; do not introduce it merely for a tier. Cloudsilver spellwire is an existing specialist composite (not an ordinary ingot); do not infer its mastery owner or treat it as a linear metal rung. These numerical bands are a first discussion model, NOT approved balance, and do not change current T2 gates.

| Material | Entry L | Cap C | Width | Representative existing technique / proposed entry | Complexity and handoff rationale |
|---|---:|---:|---:|---|---|
| Copper | 0 | 8 | 8 | Smelt Redstone Copper 0; remelt is separate recovery method; draw wire on separate Smithing owner | Introductory controlled melting; bronze entry 6, +2 overlap |
| Tin | 1 | 7 | 6 | Smelt Tin Ingot 1 | Parallel introductory stock, bronze entry 6, +1 overlap |
| Lead | 1 | 6 | 5 | Smelt Lead Ingot 1 | Parallel introductory stock, soft solder at 4 / pewter at 5 |
| Soft solder | 4 | 10 | 6 | Alloy Soft Solder 4 | First deliberate tin/lead alloy; ingredient and alloy-method gates separate |
| Pewter | 5 | 11 | 6 | Alloy Pewter Ingot 5 | Related composition control, overlaps solder and bronze |
| Gold | 5 | 12 | 7 | Refine Gold Ingot 5 | Valuable but not automatically advanced; ore/flux access separate |
| Bronze | 6 | 13 | 7 | Alloy Bronze Ingot 6; sheet shaping separate Smithing technique | Copper/tin handoff; iron entry 11, +2 overlap |
| Silver | 7 | 15 | 8 | Refine Silver Ingot 7; wire/setting separate owners | Controlled refining and flux; independent from precious-metal price |
| Brass | 8 | 16 | 8 | Cement Brass Ingot 8; sheet shaping separate technique | Different process (copper/calamine/charcoal); overlaps bronze and iron |
| Iron | 11 | 18 | 7 | Smelt Redstone Iron Bloom 11; Temper Redstone Iron 14 (3/7 through band) | Bloom extraction and later controlled processing distinct; steel entry 16, +2 overlap |
| Forge steel | 16 | 25 | 9 | Carburize Forge Steel 16 | Existing iron/charcoal/flux process, narrower access and controlled treatment; further handoff unselected |

Proposed complexity and cap values for individual techniques still need balancing (the table places representative entry gates, not complete recipe ceilings or every regional variant). Example copper smelting could teach shared Smelting through level 8, whereas basic scrap recovery might exhaust earlier on its own relevant axis. Copper wire drawing's existing shared Metalworking minimum 2 is not a future independent Smithing threshold decision. Audit all actual recipe IDs, raw sources, fuels, tool/venue capabilities and finished products before freezing per-operation contracts. These are fictional gameplay assignments, not claims of universally ranked real-world metallurgy.

## T3 sequencing / acceptance

1. Inventory actual recipe/material/method graph and current proficiency owners, including gathering, salvage, manufacturing, NPC training, knowledge and user-facing requirements. For each material/technique choose entry, complexity placement, width, ceiling, coefficient, base gain, successor(s), access and rationale. Extend to nonmetals by actual craft properties, not metal tiers. Select one bounded pilot first.
2. Model complete reachable beginner-to-successor paths with actual current recipes, facilities, material sources and costs; test fractional and deterministic simulated progress at reasonable work counts/time, alternate paths and overlap, no dead bands. Balance skill gates independently from geographic rarity. Validate every direct predecessor/successor gap and actual training option; a known accessible path must exist without buying mastery or dev grants.
3. Implement in one canonical progression authority, with explicit schema/version choices (current pre-alpha compatibility posture), no parallel XP currency; adapt production/acquisition awards and UI as appropriate. Tests: zero-skill alloy rejection before any mutation, exact unlock boundaries, monotone exponential decay, no gain at/above cap, no overshoot, fractional save/reopen, no transfer exploit or duplicate completion award, distinct material and method gates, caps don't disable useful work, gold need not outrank common alloys, actual natural E3 successor reachability. Test equal/partial/disjoint overlap. Verify existing commission/trade/copper routes and facility guards. Retain current T2 behavior until a separate T3 implementation authorization.
4. Rank titles remain presentation over real mastery/technique criteria, not an imposed material-tier ladder. Calibrate with real play and economic/time budgets before expanding. No phase promotion without E3/E4 and user approval.
