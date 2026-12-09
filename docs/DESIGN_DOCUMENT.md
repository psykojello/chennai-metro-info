# Design Document: Chennai Civic Infrastructure & Metro Tracker

## 1. Project Overview
* **Goal:** Build a live, public-facing interactive web application that visualizes Chennai Metro Rail (CMRL) construction progress alongside overlapping multi-agency civic infrastructure projects (TN State Highways flyovers, GCC urban hubs, suburban/MRTS interchanges).
* **Target Audience:** Daily commuters, urban enthusiasts, journalists, and residents seeking clear answers on *what* is being built at major junctions, *why* traffic diversions exist, *how* progress is advancing, and *what* the finished structures will look like.
* **Core Philosophy:** **Static-first, zero-database architecture.** All geospatial data, progress metadata, and architectural renders live inside the Git repository as structured JSON/GeoJSON and optimized static assets. Updates happen via scheduled GitHub Actions commits, triggering instant CDN rebuilds.

---

## 2. Tech Stack
* **Frontend Framework:** Vite + React 18+ + TypeScript
* **Styling:** Tailwind CSS + Lucide React (icons)
* **Mapping Engine:** `maplibre-gl` (via `react-map-gl/maplibre`) using free CartoDB Dark Matter / Positron vector/raster basemaps (zero API billing keys required).
* **Visual Comparison:** Custom lightweight React split-slider component for "Current Site vs. Official Render" comparisons + inline responsive SVG diagrams for vertical junction cross-sections.
* **Data Automation:** Python 3.11+ scripts (`scripts/fetch_osm_metro.py` & `scripts/check_cmrl_news.py`) executed locally and via GitHub Actions cron workflows.
* **Hosting & CI/CD:** GitHub repository connected to **Cloudflare Pages** (auto-deploy on push to `main`).

---

## 3. Directory Structure
```text
chennai-infra-tracker/
├── .github/
│   └── workflows/
│       └── update-milestones.yml   # Daily cron job to check CMRL updates
├── docs/
│   ├── DESIGN_DOCUMENT.md          # Full architectural design specification
│   └── SETUP_AND_DEPLOYMENT.md     # Local setup, GitHub & Cloudflare Pages guide
├── public/
│   ├── data/
│   │   ├── corridors.geojson       # Metro & flyover alignments + station nodes
│   │   ├── stretches.json          # Package-level progress, contractors, dates
│   │   └── hotspots.json           # Multi-agency overlap junctions (e.g., Nandanam)
│   └── renders/
│       └── nandanam/
│           ├── current.webp        # Current construction / traffic photo
│           └── render.webp         # Official architectural 3D render
├── scripts/
│   ├── fetch_osm_metro.py          # Overpass API script to pull Chennai Metro GeoJSON
│   ├── check_cmrl_news.py          # Scraper to flag new TBM/viaduct milestones
│   └── requirements.txt            # Python dependencies
├── src/
│   ├── components/
│   │   ├── MapCanvas.tsx           # MapLibre GL map, line layers, hotspot markers
│   │   ├── FilterBar.tsx           # Floating top-left controls (Corridors, Agencies, Status)
│   │   ├── DetailDrawer.tsx        # Slide-over panel for selected stretch or hotspot
│   │   ├── CrossSectionSVG.tsx     # Dynamic vertical depth cutaway diagram
│   │   └── RenderCompareSlider.tsx # Draggable before/after image comparison slider
│   ├── types/
│   │   └── infra.ts                # TypeScript interfaces for GeoJSON & JSON schemas
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
└── tailwind.config.js
```

---

## 4. Data Schemas (`public/data/`)

### A. `corridors.geojson`
Standard GeoJSON `FeatureCollection` segmented by **construction package** (not one monolithic polyline per corridor) so individual stretches can be styled and clicked independently.
* **Feature Properties:**
  * `package_id`: `string` (e.g., `"C4-UG-01"`, `"SH-ANNA-FLYOVER"`)
  * `corridor`: `string` (e.g., `"Corridor 4 (Yellow)"`, `"TN Highways Flyover"`)
  * `agency`: `"CMRL" | "TN_HIGHWAYS" | "GCC" | "INDIAN_RAILWAYS"`
  * `alignment_type`: `"elevated" | "underground" | "at_grade"`
  * `status`: `"operational" | "trials" | "under_construction" | "planned"`
  * `color`: `string` (hex code, e.g., `"#EAB308"` for Yellow Line)

### B. `stretches.json`
Keyed by `package_id` to separate geometry from frequently updated progress metadata.

### C. `hotspots.json`
Array of complex multi-agency overlap zones where citizens experience major surface disruptions (e.g., Nandanam Signal, Vadapalani, Thirumayilai, Guindy, Porur).

---

## 5. Core UI & Component Specifications

### 1. `MapCanvas.tsx`
* **Default View:** Centered on Chennai (`[80.245, 13.045]`, zoom `11.8`).
* **Line Styling Rules:**
  * `operational`: Solid thick line (`line-width: 4`, `line-opacity: 0.95`).
  * `trials`: Animated/dashed high-visibility line (`line-dasharray: [2, 1]`).
  * `under_construction`: Dotted/segmented line (`line-dasharray: [1, 1.5]`), with subtle outer glow for `underground` alignments vs. crisp strokes for `elevated`.
* **Hotspot Pins:** Pulsing amber/crimson custom HTML markers at multi-agency overlap junctions.
* **Hover & Click:** Hovering highlights the package segment and displays a compact tooltip (Stretch Name + `% Complete`). Clicking opens `DetailDrawer.tsx`.

### 2. `FilterBar.tsx`
* Floating glassmorphic control bar (top-left on desktop, collapsible bottom sheet trigger on mobile).
* **Toggles:**
  * Agency filter pills (`All`, `CMRL Metro`, `TN Highways Flyovers`, `Multi-Agency Hotspots`).
  * Status filter (`Operational`, `Under Construction`, `Planned`).
  * Alignment filter (`Elevated`, `Underground`).
* **Quick Jump Dropdown:** Jump directly to major junctions (`Nandanam Signal`, `Vadapalani`, `Thirumayilai`, `Poonamallee`).

### 3. `DetailDrawer.tsx`
* Right-hand slide-over panel (`440px` width on desktop, full-screen drawer on mobile).
* **Mode A — Corridor Stretch View:**
  * Package badge, Corridor tag, Contractor name, Target Commissioning Date.
  * Segmented progress bars (`Overall`, `Civil & Viaduct/Tunnel`, `Systems & Track`).
  * Latest milestone callout card with date and source link.
  * Station list pill chain.
* **Mode B — Multi-Agency Hotspot View (e.g., Nandanam):**
  * **Render Comparison Slider (`RenderCompareSlider.tsx`):** Interactive drag handle comparing current site reality vs. official architectural 3D render.
  * **Vertical Cross-Section Diagram (`CrossSectionSVG.tsx`):** Clean architectural cutaway rendering each item in `hotspot.layers` stacked vertically from `+8.5m` elevated flyover down to `-22m` deep metro tunnel, with clickable/expandable engineering notes.

---

## 6. Implementation Milestones for Coding Agent
* **Phase 1 (Scaffold & Map):** Initialize Vite + React + TypeScript + Tailwind + MapLibre GL. Render Chennai dark basemap and load mock/OSM `corridors.geojson`.
* **Phase 2 (Data & OSM Script):** Run `scripts/fetch_osm_metro.py` to populate real Chennai Metro alignments and seed `stretches.json` with current Phase 1 & Phase 2 package data.
* **Phase 3 (Hotspots & Civic Explainers):** Build `DetailDrawer`, `CrossSectionSVG`, and `RenderCompareSlider`. Populate the complete multi-layer **Nandanam Signal** entry.
* **Phase 4 (Filters & Polish):** Implement `FilterBar`, mobile responsiveness, search/jump-to-junction selector, and deploy to Cloudflare Pages via GitHub.
