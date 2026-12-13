# T2b leather garments and lot-aware production

Data 85; no schema or product change. Production previously checked/consumed first matching stack while the service board summed all lots. Shared inventory indexed removal now prevalidates all quantities and container access; carried removal delegates to it. Recipe plan allocates exact item/template IDs in stable container order, combines repeated requirements, rejects shortages before task start; no fuzzy matching, cross-container pulling, or provenance merging. Existing work input snapshots and output ancestry retain actual per-lot quantities. Board uses same quantity authority and canonical equipment output metadata.

Leather Vest and Leather Trousers classified Leatherworking / Garments, grade 2 leather stitching. Southgate supports both; Headwater lacks stitching. Existing knife, skill, duration, quantities and equipment IDs unchanged. Waywarden Weather Mantle deferred because its composite wood/repair inputs and lack of portable cutting requirement require separate coherent review. No mass reclassification.

Validation pending. No E4 or phase promotion.
