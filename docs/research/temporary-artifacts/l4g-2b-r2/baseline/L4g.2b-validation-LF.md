# L4g.2b LF validation — 2026-12-18

Detached checkout of `a98c51cc63094ed52e1e2079595b25c0ecf58f26` on Windows, Node v24.14.1. This supplements [the original 9/10 run](L4g.2b-validation.md). System Git uses core.autocrlf=true. No SVG attributes applied. Checkout-only core.autocrlf=false and core.eol=lf produced i/lf w/lf for brasshaven-spatial-projection.svg. Its unfiltered blob matched HEAD exactly (`838463fe8ef8edcab263fa4550e1a7d6fbd29d8d`).

- `node --test tests/settlementRoadNetwork.test.js tests/brasshavenSpatialPilot.test.js` passed 10/10 in 1150.8602 ms. Zero failed, skipped, cancelled or todo. The SVG comparison passed. All five primary alignments, 91 addresses, 19 POIs and five authored portal relationships were preserved.
- `node scripts/previewSettlementRoadNetwork.mjs` completed in 685.1907 ms wall time including Node startup. No errors or obvious delay in this single run. Scaling and memory were not benchmarked.
- [JSON](brasshaven-road-network.json) contains 5 primary routes, 3 accepted secondary routes, 38 nodes, 40 segments, 5 junctions, 0 unresolved overlap diagnostics and 0 rejected proposals. All five junction turns remain unresolved. No segment grants movement.
- [SVG](brasshaven-road-network.svg) XML inspection confirmed three secondary polylines and five junction markers. Two Iron Quay markers are only 0.65 SVG units apart at radius 2.8, obscuring their distinction.

## Circulation

Compared each secondary centerline to the primary-only path between its endpoints in metres. Areas are gross centerline loops, before clearance or land checks.

| Link | Nodes | Direct | Primary path | Gross area |
|---|---|---:|---:|---:|
| Market Ring 0 | 28–30 | 50.000 | 188.764 | 2,000 m² |
| Iron Quay 1 | 36–11 | 87.5363 | 87.5370 | 1.55 m² |
| Iron Quay 2 | 35–11 | 88.4572 | 88.4640 | 6.23 m² |

Market Ring closes a triangle via node 27 and saves 138.76 m. It offers a potential enclosure. Buildability remains unverified. Both Iron Quay links converge on node 11 and save less than 7 mm each. Maximum perpendicular offsets from the primary path are only 0.035 m and 0.140 m. The 2 m streets lie within the 3 m freight corridor despite zero reported overlaps. Neither creates useful independent circulation or a usable enclosure.

Broad Bench remains provisional. Physical navigation remains experimental and ecology deferred. No L4g.3 work.

## SHA-256 of retained copies

- SVG `3D705E58F13F22C0E5EC84AEFBCB9FA470AFD389D6353C2ABD587DB109047426`
- JSON `D44796C7DB5E7D38085AFBFABEEB1FDC5E5CD11680D412F0326BD2C649ABE77C`
