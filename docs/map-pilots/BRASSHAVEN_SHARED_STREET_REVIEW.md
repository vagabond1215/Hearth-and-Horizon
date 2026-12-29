# Brasshaven shared-street review (03g.3)

Development candidate, source 6a40a12d593d15b43e87855307718c9786b03b88. See brasshaven-shared-street-review.svg. Existing expanded map retained; public spaces overlaid at actual sample corners. No sidewalk layer or new engineering requirements. Streets are shared; road surfaces and capacity remain approximate, not new canonical assignments.

## Structural checks

Both public-space reservations are adjacent pairs within civic blocks, each cell touches the internal street, and remaining civic cells are four-neighbor connected with street frontage. Exact results:

```json
[
  {
    "root": 2622,
    "publicCells": [
      2717,
      2718
    ],
    "remainingCivicCells": [
      2622,
      2623,
      2624,
      2625,
      2626,
      2719,
      2720,
      2721
    ],
    "remainingFrontageCells": [
      2719,
      2720
    ],
    "publicAreaM2": 200,
    "civicAreaM2": 800,
    "legalEdge": false
  },
  {
    "root": 3502,
    "publicCells": [
      3790,
      3791
    ],
    "remainingCivicCells": [
      3502,
      3503,
      3504,
      3505,
      3506,
      3598,
      3599,
      3600,
      3601,
      3602,
      3694,
      3695,
      3696,
      3697,
      3698,
      3792,
      3793,
      3794
    ],
    "remainingFrontageCells": [
      3506,
      3602,
      3698,
      3792,
      3793,
      3794
    ],
    "publicAreaM2": 200,
    "civicAreaM2": 1800,
    "legalEdge": false
  }
]
```

Total expansion remains 14,200 m²: 8,600 residential mixed, 2,600 civic mixed, 2,600 street reserve, 400 public space. Reservations are not buildings, population or services. Compact A has unresolved outdoor connection near Foundry; Compact C touches primary centerline but grants no access. No further exact turning or gradient study required absent a gameplay obstruction. Owner visual review and explicit mapping approval remain necessary before live adoption. SVG overlay structurally generated, not independently rendered or inspected. Existing logical addresses and knowledge/movement authority remain unchanged.

### Current geographic checkpoint: 03g.3 (2026-12-29)

Consolidated shared-street review candidate: docs/map-pilots/brasshaven-shared-street-review.svg and BRASSHAVEN_SHARED_STREET_REVIEW.md. Both public-space pairs are connected and street-facing; remaining civic land stays connected and retains frontage (2 and 6 samples respectively, subject to recorded exact data). Source 6a40a12d593d15b43e87855307718c9786b03b88: Check 52457387355, R1 52457387340, Spatial 52457387321 passed; Mistmere 52457387310 and R2 52457387374 in progress at inspection. No open PRs. No new engineering gate. Next owner visual/mapping review; prepare read-only integration plan independently if needed, no live adoption without explicit approval. Foundry interior and legal access remain protected. Native render not performed; no runtime change.

