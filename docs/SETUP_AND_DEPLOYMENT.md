# Setup, Data Sources & Deployment Guide

## 1. Local Development vs. Web/GitHub
Build locally with your coding agent, push to GitHub, and deploy via Cloudflare Pages.
* **Local Advantages:** Instant hot-reloading on `localhost`, direct execution of Python Overpass API scripts (`scripts/fetch_osm_metro.py`), and easy asset optimization (converting renders to `.webp`).

## 2. Where to Source Data & Official Renders
* **Route Alignments & Station Coordinates:** OpenStreetMap via Overpass API (`scripts/fetch_osm_metro.py`) + CMRL package-level tender maps.
* **Construction Progress & Milestones:**
  * CMRL Official Updates (`https://chennaimetrorail.org`) for TBM breakthroughs, U-girder milestones, and CMRS trial runs.
  * Transit trackers (*The Metro Rail Guy*) and local infrastructure portals for package-level civil/systems percentages.
* **Official 3D Renders & Civic Visuals:**
  * CMRL Project Gallery & Tender Annexes (station elevation renders, concourse cutaways).
  * TN State Highways & GCC DIPR press releases (e.g., Teynampet–Saidapet steel portal flyover renders).

## 3. Step-by-Step Deployment (Cloudflare Pages)
1. Initialize Git locally (`git init`) and push this project to a GitHub repository.
2. Log into **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Connect to Git**.
3. Select your repository and configure build settings:
   * **Framework preset:** `Vite`
   * **Build command:** `npm run build`
   * **Build output directory:** `dist`
4. Click **Save and Deploy**. Cloudflare provides a live `*.pages.dev` URL with unmetered free bandwidth and automatic rebuilds whenever new data is pushed to `main`.

## 4. Starter Prompt for Your Coding Agent
> "Read `docs/DESIGN_DOCUMENT.md` and inspect the starter schemas in `public/data/` and `scripts/fetch_osm_metro.py`. Scaffold the Vite + React + TypeScript + Tailwind + MapLibre GL application following the exact directory structure and component specifications in the design doc. Run `python scripts/fetch_osm_metro.py` to pull live Chennai Metro alignments from OpenStreetMap, wire up the interactive map, filter bar, and detail drawer, and ensure Nandanam Signal renders its 4-layer vertical cross-section and render comparison slider."
