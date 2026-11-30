# Refactor notes: ManageProductsPage

## Problems found (before)
1. 9 useState hooks and 2 useEffects for one list screen
2. Loading and error state written by hand
3. No request cancellation, so going quickly between pages can show the wrong page (race condition)
4. `totalPages` is derived data stored in state and synced by a second effect
5. `error` is never cleared, so one failure blocks the screen forever
6. Calls axios directly and ignores the `api/` service layer
7. No caching: going back to page 1 refetches
8. Delete waits for the server before the UI updates (feels slow)
9. After add/delete, `products` and `total` are patched by hand and can drift apart
10. Nothing is prefetched

## Baseline metrics
- Lines in ManageProductsPage.jsx: (run the command below)
- Requests: open /manage → 1; page 2 → 1; back to page 1 → 1 (no cache)
## After
- Lines in ManageProductsPage.jsx: __ (was __)
- useState hooks: 1 (was 9); useEffects: 1 (was 2, and it only prefetches)
- Requests: back to page 1 → 0 (cached); page 2 → 0 on click (prefetched)

## Bugs fixed
- Race condition between pages (React Query cancels outdated requests)
- Error that never cleared (retry + refetch)
- Derived `totalPages` state removed
- Delete feels instant and rolls back on failure
- Add/delete no longer leave `products` and `total` out of sync