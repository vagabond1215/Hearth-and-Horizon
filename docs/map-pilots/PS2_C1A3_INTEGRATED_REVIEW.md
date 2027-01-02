# PS2.c.1a.3 — Integrated Brasshaven candidate review

2027-01-02 · [Native target df98c0b804a14813706094104b0015dbb1242241](https://github.com/vagabond1215/Hearth-and-Horizon/commit/df98c0b804a14813706094104b0015dbb1242241) · Windows, Node 24.14.1, npm 11.11.0.

**Engineering review complete. Hold physical acceptance of both layouts.** Keep the default at zero added edges and retain 24 as a comparison only. The expansion increases frontage but four of its five branches have visible gaps at the primary centerlines. Neither layout establishes occupancy, usable junctions, regional access or an approved city footprint. Owner approval remains outstanding.

## Native execution

From the repository root, with the fresh parent `artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8` created first, the commands were

```powershell
npm.cmd run check
node scripts/previewBrasshavenIntegrated.mjs --scenario docs/map-pilots/brasshaven-integrated-development-scenario.json --out-dir artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/baseline-a
node scripts/previewBrasshavenIntegrated.mjs --scenario docs/map-pilots/brasshaven-integrated-development-scenario.json --out-dir artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/baseline-b
node scripts/previewBrasshavenIntegrated.mjs --scenario docs/map-pilots/brasshaven-integrated-development-scenario.json --out-dir artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/expanded-a --maximum-edges 24
node scripts/previewBrasshavenIntegrated.mjs --scenario docs/map-pilots/brasshaven-integrated-development-scenario.json --out-dir artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/expanded-b --maximum-edges 24
node --test tests/brasshavenSpatialPilot.test.js tests/brasshavenDetailPilot.test.js tests/brasshavenIntegratedCandidate.test.js tests/settlementReferenceIndex.test.js
```

Check exited 0 with repository audit, 1,489/1,489 tests (zero skipped, failed or cancelled), census, Benchmark 3 and three-sample benchmark. Focused tests passed 15/15. The evidence directory above is local and ignored. Each export directory contains `candidate.json`, `comparison.json` and `overlay.svg`. Use a fresh parent on replay. The CLI refuses existing output directories.

Local inspection commands used the existing Chromium launcher and two review helpers retained beside the exports. The helpers and logs are outside the repository deliverables. See `native-check.log`, `focused.log`, `run1.log` through `run4.log`, `verify.log` and `review-session.log`.

```powershell
node --import ./artifacts/browser-baseline/dev-wg-2e/pw.mjs artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/inspect.mjs
node artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8/verify.mjs
```

### Replay and reference parity

All six A/B buffer comparisons passed without normalization. Each line gives scenario, file, bytes per copy and SHA-256.

```text
baseline candidate.json 3183210 1d27265e73dedcfc9aea17d6db2771c94442fbe94b6dd8a3405fbbeb48e44884
baseline comparison.json 3567 88e7cebb224d82e4ad788b192189f0264248e05cb27f23152f8ca15313dfa5c7
baseline overlay.svg 769852 6e54a7def47d69cbae89c66f84f2349d5eb3c1494b7f2ca380cb64e20dff9f80
expanded candidate.json 3210946 3a0f78fc235ba7237e595cad4c5920b05309bd3ef243262d08cb39c2c2d97728
expanded comparison.json 11834 589e736b5d4a8b9b98d49c0969d3ec635ae572e36f623a0b711bd4bb4a2dc6cb
expanded overlay.svg 777130 11146af530892bd6659f52955a732a897f698626696da1d65d1295657737cae4
```

To repeat the comparisons independently in PowerShell, set the root to the new parent and run

```powershell
$root = 'artifacts/browser-spatial-preview/ps2-c1a3-df98c0b8'
foreach ($mode in 'baseline','expanded') {
  foreach ($file in 'candidate.json','comparison.json','overlay.svg') {
    fc.exe /b (Join-Path $root "$mode-a\$file") (Join-Path $root "$mode-b\$file")
    if ($LASTEXITCODE -ne 0) { throw "$mode/$file comparison failed" }
  }
}
```

- All four embedded references were deeply equal. Regenerating the [spatial](../../scripts/brasshavenSpatialPilot.mjs) and [frontage](../../scripts/brasshavenDetailPilot.mjs) summaries and SVGs from each export matched all four pinned Git blobs byte-for-byte. Under `docs/map-pilots/brasshaven-`, the `spatial-projection` JSON/SVG sizes were 182,955/110,903 bytes and `frontage-detail` sizes were 66,259/653,329. Spatial JSON is compact and detail JSON uses two-space indentation. Each Git file ends in LF. Both checked-out JSON files use CRLF and matched with those line endings as well as by deep equality. Both SVGs matched directly on disk. No reference file was rewritten.
- [Broad Bench](PS2_C1A1_GENERATION_BASELINE.md) seed 5905836, 96 × 96 cells, 10 m per cell, origin at the upper left, x east and y south. The [consolidation](brasshaven-consolidated.json) agreed on the five primary route records and 45 parcel cells. All 160 consolidated protected cells belong to the integrated set of 325. The [index](brasshaven-reference-index.json) agreed on frame, five route IDs and all 91 address placements including sector and space. Three districts, 17 sectors, 19 POIs, 10 connections and five portals remain in the reference.

## Comparison

| Measured from the exports | Baseline | Expanded |
| --- | ---: | ---: |
| Added edges | 0 | 24 |
| Estimated additional residential capacity | 65 | 85 |
| Attached new plots | 107 | 141 |
| Residential / commercial / industrial / civic plots | 65 / 14 / 15 / 13 | 85 / 18 / 21 / 17 |
| Road cells in the single component | 125 | 149 |
| Unattached plots | 0 | 0 |
| Protected-cell conflicts | 0 | 0 |
| Degree-one road cells | 3 | 7 |
| Road cells of degree three or higher | 2 | 6 |
| Unmet residential / commercial / industrial / civic cells | 264 / 52 / 116 / 53 | 232 / 46 / 106 / 46 |

All five expected metrics matched. Road area comes out of the allocatable land. The baseline leaves 485 of 658 quota cells unmet. The expansion leaves 430 of 634 unmet. Open land meets its scenario quota in both cases. The expansion displaces five baseline plot locations and gains 34 plots **net**. Two corridors were rejected. No larger budget was tried. The [scenario](brasshaven-integrated-development-scenario.json) is a capacity exercise. Requested, actual and unmet population remain null. Land shares and building envelopes provide no evidence of demand, actual residents or functioning services.

## Visual assessment

Viewed both A overlays directly as SVGs in Chromium 159.0.8154.6 at the full 960 × 960 frame and four magnified viewports. The B copies were byte-identical. Local captures are `{baseline,expanded}-{all,north,mine,core,bank}.png` in the parent directory. Coordinates below are zero-based cells. Graph counts use distinct neighbors from the recorded edges, without inferring links between nearby cells.

- **Terrain and reserves.** Both maps concentrate development above the river. The western mine arm, Market fork, long eastward frontage and northbound Iron Quay spine retain their bends and alignment. Brown strips continue toward the bank and across the river. They indicate reserved space. Dark brown squares show existing parcel cells. The overlay simplifies existing geometry and does not show individual doors or footpaths. All new plot cells and new road destinations cleared the integrated reserve, slope, suitability, flood and water exclusions. No blue roof intrudes on the river or southern corridor.
- **Buildings and frontage.** The repeated inset blue roofs follow narrow strips of light plots. The paired rows on the northbound road are clear. The diagonal stretches step across the grid. Expansion fills both sides of short northern branches and adds a small spur at the mine. Each plotted envelope stays at least 1 m inside its plot. Each plot has a cardinally adjacent recorded road cell. The visible gaps and sharp corners preclude inferring a usable entrance or vehicle access from this adjacency.
- **Junctions.** At Market Ring the two westbound lines diverge at a tight angle. The Delvers route retains grade and unrounded-turn warnings. The Iron Quay to North Redstone route retains a grade warning. The raster graph uses the center of a 10 m cell to start an extension, while the primary route can cross that cell off-center. The following distances are from each branch start to the nearest point on the original route polylines, in meters. They measure centerlines, excluding stroke width.

| Start | End of branch | Offset (m) |
| --- | --- | ---: |
| (70, 2) | (73, 7) | 0.00 |
| (70, 7) | (71, 8) | 6.40 |
| (67, 9) | (67, 2) | 3.84 |
| (65, 11) | (62, 11) | 6.40 |
| (16, 13) | (16, 11) | 7.07 |

- **Dead ends.** The northern approach at (70, 2) becomes a right-angle turn. The Foundry and mine terminals at (37, 29) and (15, 13) remain. The five new ends above have no demonstrated turnaround space. The 2 m extension screen found grades up to 16.3%. It leaves turning unresolved. The [comparison](../../scripts/brasshavenIntegratedEvidence.mjs) explicitly measures raster connectivity. Snapping the endpoints or drawing bridges over these gaps would introduce unscreened geometry. No generation defect was found against that contract.
- **Regional constraints.** The north exit sits near the upper edge. Its orientation still needs geographic confirmation. The unselected natural staging option in the consolidation overlaps two baseline plots, then five plots and four road cells in the expansion. The future prepared option overlaps three plots in either case. Neither is in the protected set. They cannot be assumed available. Two Iron Quay caravan stops lack coordinates. The provisional Market stop at cell 2246 is distinct from the south approach origin at 3021. The proposed 140 m crossing between (44, 45) and (44, 59) remains unbuilt. The quay reserve reaches toward the water via (65, 38) with 60 m of shore run. Landing type, navigation and flood clearance are unresolved.

## Decision boundary

Keep the original reference and both trials for review. Before any physical selection, reconcile the junction gaps, dead ends, staging choices, stop attachments and approach constraints. Authored population and density, freshwater capacity, regional economy and ecology, existing occupancy, final address and entrance mapping, legal access and the independent PS2.c.0 review remain open. No canonical adoption, gameplay change, runtime grant, owner acceptance or phase promotion follows. Stop here pending explicit owner direction.
