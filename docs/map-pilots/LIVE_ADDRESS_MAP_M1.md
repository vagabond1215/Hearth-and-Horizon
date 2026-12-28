# Live address map M1

Bounded presentation change: minimum SVG extent 160×100, smaller centered player marker, compact single-address height, legend and explicit schematic scope. No generated geometry, POI identity, facing, route, movement or persistence changes. Tests added for sparse extent and knowledge boundary. Connector-only edit; hosted validation pending. Parent 57a2678c99d27160e6085f264f0b27e84a57ec8a. Separate map checkpoint to avoid editing active thread handoff concurrently. Next inspect knowledge-safe POI coordinate associations and existing candidate geometry review gate.

## M1.1 validation reconciliation

Parent c32a990: Check and Spatial Preview passed; R1 failed on fixed 480×320 expectation (actual 480×128); Mistmere failed integrated layout assertion before gameplay; R2 pending at inspection. Browser assertions now distinguish compact settlement address maps from other map modes, retaining alignment, overflow and action checks. No runtime changes in this checkpoint. Hosted rerun required. M1.2 remains pending: canonical POI coordinates are not automatically player-known bearings; require explicit spatial evidence before projection.

## M1.2a: current-address POI evidence projection

Observe establishes an anchor but does not move to its coordinate; Explore/Approach/Enter do. Added read-only current-address POI projection requiring active/anchor identity, matching place and coordinate, and sighted-or-better knowledge. Output only a knowledge-safe label, no IDs, bearings or actions. Not wired to rendering yet. Regression covers remote sighting, cleared anchor, unidentified and learned labels and purity. Parent 354e031: Spatial Preview passed, other workflows pending at inspection. Next validate projection then wire to current marker without duplicating nearby labels. No schema changes.
