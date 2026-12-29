# Brasshaven 03g.2: coarse access and public space

Development only; source 146a81e1bdcbc4399e18a3bc4a1d437812d39f40. All five source checks passed: Check 52424462697, R1 52424462717, R2 52424462693, Spatial 52424462724, Mistmere 52424462758. No open PRs.

Coarse terrain review independently reproduces the inland broad-bench elevation and rounded slope formula at connector samples. All inspected samples and their immediate neighbors are outside river carving, so no hydrology correction applies. Dry screen uses existing flood distance and slope exclusion, not a new engineering threshold. Public space reserves two adjacent civic frontage samples per neighborhood; these are proposed reservations, not built squares or legal access. No runtime changes.

```json
[
  {
    "root": 2622,
    "connector": [
      {
        "cell": 3302,
        "slope": 4.36,
        "dry": true
      },
      {
        "cell": 3206,
        "slope": 4.54,
        "dry": true
      },
      {
        "cell": 3110,
        "slope": 4.84,
        "dry": true
      },
      {
        "cell": 3014,
        "slope": 5.26,
        "dry": true
      },
      {
        "cell": 2918,
        "slope": 5.84,
        "dry": true
      }
    ],
    "publicCells": [
      2717,
      2718
    ],
    "publicAreaM2": 200,
    "remainingCivicM2": 800,
    "legalEdge": false
  },
  {
    "root": 3502,
    "connector": [
      {
        "cell": 3507,
        "slope": 4.19,
        "dry": true
      },
      {
        "cell": 3411,
        "slope": 3.74,
        "dry": true
      },
      {
        "cell": 3315,
        "slope": 3.23,
        "dry": true
      },
      {
        "cell": 3219,
        "slope": 3.35,
        "dry": true
      },
      {
        "cell": 3123,
        "slope": 3.69,
        "dry": true
      },
      {
        "cell": 3027,
        "slope": 4.14,
        "dry": true
      }
    ],
    "publicCells": [
      3790,
      3791
    ],
    "publicAreaM2": 200,
    "remainingCivicM2": 1800,
    "legalEdge": false
  }
]
```

Compact A retains the 7.28m centerline gap and Foundry interior constraint; Compact C touches the centerline. Dry samples do not prove corridor clearance. Public space subdivision must preserve remaining civic connectivity and frontage before adoption. Next 03g.3: consolidated visual review including these reservations, confirm remaining civic geometry, seek owner mapping approval. Native generation parity and human visual review outstanding.
