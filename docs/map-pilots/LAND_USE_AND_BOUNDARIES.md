# Land use and geographic boundaries

Owner-approved direction 2026-12-28. Development only.

Separate district identity from land use. Primary uses: residential, commercial, artisan, industrial, agricultural, civic, religious, military, transportation, public-space, undeveloped; storage may be a supporting use. Mixed use is explicit, not a universal permission. District profiles are preferences, not proof of occupancy or legal access. Existing plots with no source-supported function stay unassigned. Agriculture requires separate suitability and access review, not all dry land. Foundry Hall remains interior.

## Boundary contract

Terrain cells are samples, not property boundaries. Retain cell masks for suitability and conservative reservation checks; final land units use metric polygon rings (including holes where necessary), shared edges and explicit boundary provenance. Road frontage follows the road corridor edge, not centerline; water boundaries follow usable bank/shore and flood setbacks; cliffs follow usable terrain limits. Existing property edges are shared. Rectangular fields or buildings are valid where useful, not mandatory. No random vertex jitter. Use existing frame convention: outer-corner origin, cell-center offset half a cell. Initial implementation should extract connected cell-union outlines, then replace eligible edges with locally clipped feature-aligned segments only when containment, non-overlap, reserve clearance and access remain valid. Keep unsimplified fallback if validation fails. No new GIS dependency or detailed gradient simulation required. Exact river/shore/cliff polygons are not yet established by this pass.

## Sequence

03c land-use classification (this pass); 03d neighborhood allocation and boundary extraction; 03e feature-aligned plot and building refinement; 03f combined review; 04 separately approved live map integration. Preserve existing plot/structure pilots as reference, not canonical property records.
