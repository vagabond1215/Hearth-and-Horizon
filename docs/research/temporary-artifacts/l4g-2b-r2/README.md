# L4g.2b-R2 corridor consolidation

Independent review approved the development-only correction against a98c51cc63094ed52e1e2079595b25c0ecf58f26. The [baseline LF report](baseline/L4g.2b-validation-LF.md) and geometry came from the preserved validation checkout. The [R1 report](hardened/L4g.2b-R1-validation.md), [focused evidence](hardened/focused-tests.txt) and run 1 geometry came from the reviewed hardened package. Historical references to the earlier CRLF run, other logs and archives refer to local evidence. The report and focused log use LF here. [SHA256SUMS](SHA256SUMS) covers the seven retained files. Corrected, both hardened runs and the fresh R2 preview have identical JSON and SVG hashes.

| Broad Bench metric | Baseline | Hardened |
|---|---:|---:|
| Primary alignments | 5 | 5 |
| Secondary proposals accepted | 3 | 1 |
| Rejected attempts | 0 | 6 |
| Nodes | 38 | 38 |
| Segments | 40 | 38 |
| Junctions | 5 | 2 |
| Unresolved centerline overlaps | 0 | 0 |
| Legal movement edges added | 0 | 0 |

The baseline centerline test missed physical redundancy. Both Iron Quay chords saved under 7 mm and overlapped existing corridors for over 87 m. Market Ring retains a 50 m chord saving 138.76 m. All five primary alignments, 91 addresses, 19 POIs, five authored portal relationships and ten directional links remain unchanged.

## Validation

Windows requires an LF checkout for exact SVG comparisons. Use checkout-local core.autocrlf=false and core.eol=lf when preparing a fresh checkout. Verify working bytes before testing. From this directory run `sha256sum -c SHA256SUMS`. From the repository root use Node v24.14.1 and a fresh preview directory.

| Command | R1 local | R2 local |
|---|---|---|
| `node --test tests/settlementRoadNetwork.test.js tests/brasshavenSpatialPilot.test.js` | 22/22 | 22/22 |
| `npm run check` | 1159/1159 | 1159/1159 |
| `npm run hardening` | 2/2 | 2/2 |
| `node scripts/previewSettlementRoadNetwork.mjs --out-dir <fresh-path>` | repeatable | matches R1 |

Audit, census, benchmark and sampled benchmarks passed. No skipped or failed tests. Hosted validation pending at consolidation. Base workflows cover the parent only.

## Limits and next decision

Provisional shortcuts must save at least 10 m and 15% against the current shortest path. Same-level strip overlap within 15 degrees for at least 10 continuous metres rejects a chord. Greedy nearest-first selection tries up to 40 distinct-route vertex pairs per district in the 25–90 m range and accepts at most two. Earlier choices can preempt better alternatives. Conservative expanded district boxes can exclude feasible routes. The local centerline grade cap is 20%, while sampled outer strips use a permissive 1000% cap. Turning clearance remains unresolved at every junction.

Iron Quay destination-driven circulation is the next planning packet, pending separate approval. No final geometry, physical navigation, ecology, R3 or L4g.3 work is authorized.
