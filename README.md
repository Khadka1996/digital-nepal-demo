# Digital Nepal — Central Portal (Design Preview)

Frontend-only Next.js 14 (App Router) + Tailwind CSS design build of the
**Central Administration** side of the Digital Nepal Citizen Ecosystem.

This is a design/prototype layer only — no backend, no auth, no real API
calls. All data comes from a typed, deterministic mock dataset in
`lib/central/mockData.ts` that mirrors the real project's schema
(`citizens.json`, `households.json`, `employment.json`, `education.json`,
`disability.json`, `provinces.json`, `municipalities.json`, `wards.json`,
`id-cards.json`, `grievances.json`).

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 — it redirects straight to `/central/dashboard`.

## Pages

| Route | What it shows |
|---|---|
| `/central/dashboard` | National stats, registration coverage, quick actions, province breakdown table |
| `/central/analytics` | Hybrid drill-down analytics — province/district/municipality/ward tree + 8 data-category tabs, computed live from mock data |
| `/central/citizen-lookup` | Live search over the mock citizen registry + full read-only detail cards |
| `/central/investigation` | Gated, case-based flow to "unlock" a full unmasked citizen record |
| `/central/national-map` | Layer-toggle GIS map mockup (province-level density only, no house-level pins) |

## How the drill-down and data now work (v2)

**One sidebar, not two.** The province → district → municipality → ward
tree lives directly inside the main left sidebar under "Analytics" as a
nested, expandable accordion — there's no second navigation panel on the
Analytics page itself anymore. Clicking any node navigates to
`/central/analytics?node=<id>` and the whole page (breadcrumb, KPIs, all
8 tabs, ward table) re-renders for that scope. The sidebar itself is
collapsible (arrow toggle on its right edge) and collapses to a 76px icon
rail.

**Every node now shows real analytics, not empty states.** Only
**Koshi → Jhapa → Kummayak Rural Municipality** has real per-citizen mock
data (412 citizens across 9 wards — the actual Phase 1 MVP pilot). Every
other province/district/municipality in the tree now shows a fully
computed, deterministic **synthetic** bundle (`lib/central/regionTree.ts`)
scaled to a plausible population, covering all 8 analytics tabs. This is
clearly labelled in an amber callout ("Projected data, Phase 2 not yet
live") so it's never confused with real registrations — but you can
actually click into any province, district, or municipality and see
full charts, not a dead end. Ward-level detail only exists under
Kummayak, since that's the only place the real system captures wards
today; other nodes stop at municipality level with an explicit note.

National-level view (no node selected) combines the real Kummayak data
with every province's synthetic estimate into one weighted-average
bundle via `combineBundles()`.

## National Map (v2)

Rebuilt to follow the drill-down pattern from
[map-of-nepal-next.vercel.app/map](https://map-of-nepal-next.vercel.app/map)
— search bar, `Nepal › Province ›` breadcrumb, a "Back to Nepal" button,
and a legend that switches between provinces and districts depending on
zoom level. The right-hand **Map Layers** panel is grouped exactly as
requested: Population, Risk Zones, Coverage Gaps, Boundaries, and a new
**Alerts** group.

**Disaster & Infrastructure Alerts layer** (`lib/central/mapAlerts.ts`):
blinking markers + a feed panel. This is deliberately modeled as sourced
from official channels (DHM weather bulletins, district disaster
committees, Nepal Police) rather than live social-media scraping —
pinning unverified social posts to identifiable locations on a citizen
registry is a short step from a genuine safety tool into a surveillance
one, so that path was intentionally not built. The two seeded alerts are
paraphrased from real, public August 2026 Nepal monsoon reporting
(Kathmandu Post, Nepal News), with sources linked and a `verified`
flag per item — a real build would wire this to an actual DHM/Police
API rather than any scraping pipeline.

## Structure

```
app/central/            route pages (server components, thin wrappers)
components/central/     Sidebar (collapsible + analytics tree), Topbar,
                         charts, and the interactive client components
                         (AnalyticsClient, CitizenLookupClient,
                         InvestigationClient, NationalMapClient)
lib/central/
  types.ts              TypeScript types matching the real data schema
  mockData.ts            deterministic per-citizen mock dataset (Kummayak)
  aggregations.ts        ward-scoped chart/stat computation (real data)
  regionTree.ts           full admin tree + synthetic bundles for every
                          non-Kummayak node + national aggregation
  mapAlerts.ts            disaster/infrastructure alert mock feed
```

## Design tokens

Navy `#0B3067`, action red `#E51C44`, accent blue `#0099FF` — pulled
directly from the existing project's `Sidebar.tsx` theme object, defined
as Tailwind theme extensions in `tailwind.config.ts` (`navy`, `action`,
`accent`, etc.) so they're usable as e.g. `bg-navy-800`, `text-action`.

## Known limits (by design — this is UI only)

- No real authentication — this is a static design preview.
- No API layer — swapping to a real backend means replacing the imports
  in `lib/central/mockData.ts` with real `fetch` calls; the types and
  aggregation functions are already shaped to match the real schema.
- Investigation Requests / Flag Anomaly / audit logging are visual only
  — no data actually persists or is written anywhere.

## v3 updates (this pass)

**Data correction:** Kummayak Rural Municipality is actually in **Panchthar
district**, not Jhapa — fixed after cross-checking the real GeoJSON
boundary data (`public/geo`). Jhapa's other municipalities (Damak,
Kankai) were correct and stayed as-is.

**Dashboard now uses real official government figures**
(`lib/central/officialStats.ts`) instead of estimates: the Local Level
Restructuring Commission's breakdown (6 Metropolitan, 11 Sub-Metropolitan,
276 Municipality, 460 Rural Municipality = 753 total local levels, 6,743
wards), plus the full province-by-province administrative table (districts
/ metro / sub-metro / municipality / rural municipality / total local
bodies / wards) exactly as supplied. "Active Grievances" was removed from
the stat cards per request; a "Total Districts" (77) card was added.

**National Map now uses real Nepal GeoJSON boundaries**, not the earlier
blob mockup. `public/geo/` ships the actual national/province/district
boundary files (~48MB, trimmed from the original ~150MB — see note
below), fetched on-demand per drill level:

- National view: `nepal.geojson` — 7 real province polygons.
- Province view: `maps-of-provinces/{slug}.geojson` — real district
  polygons for that province, each carrying genuine embedded properties
  (Metro/Sub-Metro/Municipality/Rural-Municipality counts, **census-linked
  population**, ward count) straight from the source data — no synthesis
  needed at this level.
- District view: `maps-of-districts/{province}_districts/{District}.geojson`
  — real municipality/rural-municipality polygons for that district, with
  type (Gaunpalika/Nagarpalika/Mahanagarpalika/Upamahanagarpalika) and
  Nepali name. Kummayak is flagged "MVP pilot" when it appears.

Population choropleth coloring at province level uses the **real embedded
population figures** (originally Devanagari digits, parsed via
`parseDevanagariNumber()` in `lib/central/geo.ts`) — this is genuine
census-linked data, not mock. Risk Zone and Coverage Gap layers remain
illustrative placeholders (clearly tagged "mock" in the UI) since no real
hazard dataset is connected.

*Trimmed from the source zip:* the individual per-municipality file set
(`maps-of-municipalities/`, ~97MB) was dropped because `maps-of-districts`
already contains the same municipality-level polygons grouped by district
in one file each — fetching one district file gets you every municipality
in it, so the separate per-municipality files were redundant for this
drill-down UX.

**Disaster & Infrastructure Alerts** now plot as real Leaflet markers with
real lat/lng, still seeded from the same paraphrased, sourced August 2026
Nepal monsoon reports — not live social scraping.

**Recharts** was added as a dependency in preparation for the next pass
(bar/pie/line combinations across all 8 Analytics tabs) — not yet wired
into any page in this pass.

## v4 updates (Analytics overhaul pass)

**Charts:** All 8 Analytics tabs now render with Recharts
(`components/central/RCharts.tsx` — bar, pie, line, and area chart
wrappers matching the design system). Age and Sex Distribution show both
a bar chart AND a pie chart side by side, plus two live 6-month trend
line charts (registration growth, and male/female/youth ratio drift over
time) — see `lib/central/trends.ts` for the deterministic trend
generator.

**Ethnicity, properly split:** `ethnicityMajor` (Chhetri / Brahmin /
Janajati / Dalit / Madhesi / Other) and a separate `janajatiSubgroups`
breakdown (Rai, Limbu, Tamang, Magar, Newar, Gurung) — both computed for
real Kummayak data and every synthetic region.

**New Health tab** (9th tab): hospital counts (government vs private),
health posts, hospital beds, and health workforce (doctors/nurses/health
assistants) — clearly labelled as a supporting dataset, since the real
`health_profile` table is a Phase 2 deferred table requiring its own
consent workflow per the system design doc.

**Education tab additions:** dropout *reasons* breakdown (economic
hardship, foreign labour migration, early marriage, etc. — added
`dropout_reason` to the Education type and generator), an
enrollment/dropout live trend chart, and an "Institutions Serving This
Area" section (government/private/community school counts, affiliated
colleges by university) — see `lib/central/institutions.ts`. Kummayak's
numbers are hand-set to be realistic for a small rural municipality (0
private schools, 0 local hospitals — which is itself a meaningful
coverage-gap signal); everywhere else is synthesized proportional to
population.

**Employment tab additions:** foreign employment broken down by real
destination-country shares (UAE/Qatar/Saudi/Malaysia/South
Korea/Other — `lib/central/migration.ts`), and a
"Migration Events — Preview" table modelling the Phase 2 deferred
`migration_event` table, explicitly labelled as an illustrative preview
rather than a real log.

**Family Tree:** Citizen Lookup's "Family Links" card is now a real
visual tree (`components/central/FamilyTree.tsx`) — parents / spouse /
children rendered as connected boxes, clickable to jump to that family
member's own record. Family relationships (`FAMILY_LINKS`) are now
generated for every household in the mock dataset (spouse pairing +
parent/child inference by age), not just the one featured citizen.

**Download / audit export:** Analytics has a working "Download Report
(CSV)" button — genuinely functional, generates and downloads a CSV of
every chart's underlying data for the current scope, client-side (no
backend needed). This is a real, testable feature, not a UI mockup.
