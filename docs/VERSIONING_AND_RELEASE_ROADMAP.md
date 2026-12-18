# Versioning and release protocol

```text
Product:       0.1.4-prealpha
Package:       0.1.4-prealpha
Account Save:  5
Game State:    23
Data:          101
Benchmark:     3
```

**Current product maturity: 0.1 Integrated Prototype / pre-alpha.** Historical engineering checkpoint: `0.9.500.2` (Data 82), preserved at [ef12c769](https://github.com/vagabond1215/Hearth-and-Horizon/tree/ef12c76903aab4837d36f44d50aa2270712b88e4). Earlier phase labels refer to engineering packets, not achieved product maturity.

## Version model
Use three-part SemVer-compatible product/package labels with optional maturity suffix, e.g. 0.1.0-prealpha, 0.1.4-prealpha, 0.2.0-prealpha, 0.5.0-alpha, 0.8.0-beta, 0.9.0-rc.1, 1.0.0. The minor number identifies an accepted product-maturity milestone within major 0; patch increments identify coherent changes within that phase, not engineering packets. Product and package mirror each other. No promotion based on isolated systems or numerical targets; see [ROADMAP.md](ROADMAP.md). Rebaseline is an explicit one-time discontinuity, not a claim of SemVer monotonicity across the historical scheme. Git history is not rewritten; old versions are immutable historical labels. Use commit SHA for chronological identity across the reset, never compare legacy product numbers to current maturity numbers.

The runtime manifest in js/text/version.js is canonical for product/package and independent contracts. Account Save 5, Game State 23 (required enemy encounter coinValue snapshot, no State22 migration), Data 99 (spectral residue source/provenance and gather recovery; Data 98 ordinary elemental residue source/provenance; Data 97 renewable hive provenance and source type; Data 96 explicit carried cash, no implicit wildlife payout; Data 95 tending fee; Data 94 staples; Data 93 canonical Coin wallet; Data 92 denominations) and Benchmark 3; the prior gameplay codename is Ironspine Warden Trust Circuit. Only a real relevant contract change advances its version. Keep individual system revisions, except the product-linked manifest label. Schema compatibility is strict current-schema only until an explicit supported-save decision. Do not require migrations because of the product label reset.

## Promotion discipline
A bounded implementation requires focused tests, applicable census/benchmarks, full Check and exact SHA evidence. A product phase additionally requires its player acceptance criteria, ordinary browser and human evidence where specified, explicit disposition of blockers and user approval. Check success is not maturity acceptance. Update manifest, package, current profile, authority summaries and version audit coherently; keep historical checkpoints labeled and preserved. Do not claim a new check or playthrough passed before evidence exists.

## Historical record
The former four-part MAJOR.PHASE.TRACK.REVISION scheme and all implementation decisions through 0.9.500.2 are preserved verbatim in the [previous versioning roadmap](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/VERSIONING_AND_RELEASE_ROADMAP.md), [previous phase plan](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/PHASE_0_9_IMPLEMENTATION_PLAN.md), [previous roadmap](https://github.com/vagabond1215/Hearth-and-Horizon/blob/ef12c76903aab4837d36f44d50aa2270712b88e4/docs/ROADMAP.md) and git history. The completed engineering work remains valid at its recorded evidence level. No new product phase was earned by the reset.


Data100 adds wildlifeCapture source/provenance and optional canonical population linkage for consumptive ordinary capture. Existing ecology map shape and Account5/State23 unchanged; source quota and population independently replenish, successful storage precedes both debits. Existing fishing provenance remains valid. No maturity promotion.


Data101 adds wildlifeShed canonical source/provenance and separate nonlethal detached material quotas with population association, plus tool-gated timed ordinary terrestrial trapping. Existing persistence maps unchanged (State23/Account5), no retroactive stock reconstruction or full deployed trap simulation.
