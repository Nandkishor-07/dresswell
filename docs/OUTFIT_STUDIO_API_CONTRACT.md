# Outfit Studio API contract and integration checklist

The host API should follow the agreed REST contract under `/api/v1`.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| POST | `/outfit-generation/sessions` | Create an occasion-first or category-first session |
| GET | `/outfit-generation/sessions/{sessionId}` | Read the owner's session |
| POST | `/outfit-generation/sessions/{sessionId}/generate` | Generate candidates |
| POST | `/outfit-generation/sessions/{sessionId}/regenerate` | Generate alternatives respecting locks/exclusions |
| PATCH | `/outfit-generation/sessions/{sessionId}/locks` | Update locked item references |
| POST | `/outfit-generation/sessions/{sessionId}/candidates/{candidateId}/replace-item` | Replace a garment |
| PATCH | `/outfit-generation/sessions/{sessionId}/candidates/{candidateId}` | Change variant/color/accessories |
| POST | `/outfit-generation/sessions/{sessionId}/candidates/{candidateId}/save` | Persist selected outfit snapshot |

## Session creation request

```json
{
  "generationMode": "occasion_first",
  "criteria": {
    "occasionIds": ["taxonomy-value-id"],
    "styleIds": ["taxonomy-value-id"],
    "colorIds": ["taxonomy-value-id"],
    "fitIds": [],
    "seasonIds": [],
    "brandIds": [],
    "categoryIds": [],
    "fabricIds": []
  },
  "sourcePreference": "both",
  "resultCount": 4
}
```

For Category First, set `generationMode` to `category_first`, set `categoryIds` to the selected anchor category IDs, and `occasionIds` may be empty. The API must resolve category taxonomy IDs, not UI labels.

## Non-negotiable behavior

- Both catalogue and personal wardrobe are included by default.
- Either source may be excluded for an individual generation.
- If the wardrobe is empty, generation continues with catalogue items.
- The server resolves the authenticated user and profile; never accept a client `userId`.
- Personal wardrobe candidate queries must be owner-scoped.
- Hard compatibility constraints are applied before ranking.
- Missing optional attributes are not automatic mismatches.
- If no complete outfit satisfies hard rules, return fewer results or a no-match state. Do not silently weaken hard constraints.
- Locks survive regeneration and are immutable inputs to that regeneration.
- Candidate fingerprints are used to reduce near-duplicate results in the current session.
- Generated candidates are temporary. Only explicit save creates a durable `outfits` record.
- Saved outfit items embed snapshots and stable asset references/versions.
- Do not return raw MongoDB documents or private R2 storage keys.

## Integration work remaining

1. Implement Auth.js session resolution and load active `userProfiles` by `authUserId`.
2. Implement MongoDB repositories for generation sessions, products, and wardrobe items.
3. Add a seven-day session expiry policy and TTL index; still reject expired sessions in application logic.
4. Implement catalogue and wardrobe candidate retrieval, source fallback, and taxonomy validation.
5. Calibrate ranking weights against real catalogue data. The sample engine's weights are illustrative starter values, not approved product scoring.
6. Implement save snapshot transaction and collection membership.
7. Add request IDs, consistent error envelopes, rate limiting, logging, and audit events.
8. Add integration and end-to-end tests for ownership, locks, regeneration, save, and empty-catalogue cases.

## 3D viewer milestone

The Outfit Studio shell intentionally has a viewer integration point only. Add React Three Fiber, Three.js and GLB assets in the 3D proof-of-capability milestone. Load the standard male avatar first; then load only compatible garment assets. If a garment lacks a compatible GLB, show a 2D fallback and do not imply it is rendered in 3D.
