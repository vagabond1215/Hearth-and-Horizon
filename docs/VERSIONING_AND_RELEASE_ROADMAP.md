# Versioning and release protocol

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    25
Data:          104
Benchmark:     3
```

**Current product maturity: 0.1 Integrated Prototype / pre-alpha.** Historical engineering checkpoint: `0.9.500.2` (Data 82), preserved at [ef12c769](https://github.com/vagabond1215/Hearth-and-Horizon/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Earlier phase labels refer to engineering packets, not achieved product maturity.

## Version model
Use three-part SemVer-compatible product/package labels with optional maturity suffix, e.g. 0.1.0-prealpha, 0.1.4-prealpha, 0.2.0-prealpha, 0.5.0-alpha, 0.8.0-beta, 0.9.0-rc.1, 1.0.0. The minor number identifies an accepted product-maturity milestone within major 0; patch increments identify coherent changes within that phase, not engineering packets. Product and package mirror each other. No promotion based on isolated systems or numerical targets; see [ROADMAP.md](ROADMAP.md). Rebaseline is an explicit one-time discontinuity, not a claim of SemVer monotonicity across the historical scheme. Git history is not rewritten; old versions are immutable historical labels. Use commit SHA for chronological identity across the reset, never compare legacy product numbers to current maturity numbers.

The [runtime manifest](../js/text/version.js) owns the independent contracts. Product and package remain 0.1.4-prealpha, Account Save 5, Game State 25, Data 104 and Benchmark 3. State 25 requires manufacturing progression v2 with subject scores, unit history and validated research tasks. State 24 saves are incompatible. No historical credit is inferred. Data 102 added gains, ceilings and fictional minutes to the five pilot units. Data 103 added the Silverfin preparation and prepared broth recipes, canonical outputs and fixed Fish Preparation edition. Data 104 activates the two reviewed village land approach identities from canonical route stops and their settlement navigation classification. Account Save and Game State are unchanged; no supported-save migration or historical route credit is inferred. Ironspine Warden Trust Circuit is the retained engineering codename. Advance each contract only for a relevant change. Keep individual system revisions independent of the product-linked manifest label. Strict current-schema compatibility continues until an explicit supported-save decision.

### Data 101 scope

[Provenance](../js/text/data/resourceProvenance.js) distinguishes wildlifeCapture and wildlifeShed. The [ecology engine](../js/text/systems/ecologyEngine.js) debits a linked population for consumptive capture after successful storage. Detached material draws from its own source quota without consuming the associated population. [Gathering work](../js/text/systems/gatheringWorkEngine.js) supports timed, tool-gated terrestrial trapping. This contract adds neither a deployed trap simulation nor retroactive stock reconstruction. The persistence maps and Account Save and Game State contracts remain unchanged.

## Promotion discipline
A bounded implementation requires focused tests, applicable census/benchmarks, full Check and exact SHA evidence. A product phase additionally requires its player acceptance criteria, ordinary browser and human evidence where specified, explicit disposition of blockers and user approval. Check success is not maturity acceptance. Update manifest, package, current profile, authority summaries and version audit coherently; keep historical checkpoints labeled and preserved. Do not claim a new check or playthrough passed before evidence exists.

## Historical record
The former four-part MAJOR.PHASE.TRACK.REVISION scheme and all implementation decisions through 0.9.500.2 are preserved verbatim in the [previous versioning roadmap](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/VERSIONING_AND_RELEASE_ROADMAP.md), [previous phase plan](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/PHASE_0_9_IMPLEMENTATION_PLAN.md), [previous roadmap](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/ROADMAP.md) and git history. The completed engineering work remains valid at its recorded evidence level. No new product phase was earned by the reset.

### Earlier data increments

Data 92 introduced denominations, 93 the canonical Coin wallet, 94 staple prices, 95 the tending fee and 96 explicit carried cash with no implicit wildlife payout. Data 97 added renewable hive provenance and source type, 98 ordinary elemental residue and 99 spectral residue provenance and gather recovery.

Data 100 added wildlifeCapture and optional population linkage. Source quota and population replenish independently. Existing fishing provenance remains valid. Data 101 extends this baseline as described above.
