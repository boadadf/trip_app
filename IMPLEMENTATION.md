# Trip App - Phase 1: Foundation & Trip Manager

## Current Status
Phase 1 implementation complete (basic application and trip management).

## What's Built

### Phase 1 Features
- **Mobile-friendly home screen** — overview stats, empty state, and responsive layout
- **Create-trip form** — modal form with title, destination, dates, status, and description
- **Trip list** — cards showing trip details, status badges, and delete action
- **Validation** — required title, end date cannot precede start date
- **Persistence** — trips stored in `localStorage` (`tripApp.trips.v1`) and restored on reload
- **Offline-first** — plain HTML, CSS, and JavaScript with no network dependencies

## Files

- `index.html` — single-page app entry point
- `css/styles.css` — mobile-first responsive styles
- `js/store.js` — `localStorage` persistence layer (also supports Node for tests)
- `js/app.js` — UI rendering and event handling

## Legacy Scaffolding

`html/`, `data/`, and `README.md` contain the earlier IndexedDB-oriented scaffolding
for future phases (participants, itinerary, boarding pass import). The Phase 1 app
at the repository root uses plain `localStorage` as specified.

---

## Next Steps After Phase 1:
1. Document upload system (Phase 2)
2. Boarding pass import via camera/photo (Phase 3)
3. QR code display and scanning (Phase 4)
4. Sharing protocol (Phase 5)
