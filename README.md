# Chennai Civic Infrastructure & Metro Tracker

An interactive civic map visualizing Chennai Metro Rail (CMRL) construction progress alongside overlapping multi-agency projects (TN State Highways flyovers, GCC hubs, and suburban interchanges).

## Included in This Starter Kit
* `docs/DESIGN_DOCUMENT.md` — Complete architectural blueprint, component specs, and implementation milestones for your coding agent.
* `docs/SETUP_AND_DEPLOYMENT.md` — Data sourcing guide, Cloudflare Pages deployment steps, and starter prompt.
* `scripts/fetch_osm_metro.py` — Ready-to-run Python script that queries OpenStreetMap's Overpass API for Chennai Metro corridors, tunnels, viaducts, and stations, outputting clean GeoJSON.
* `public/data/stretches.json` — Sample package-level progress schema (`C4-UG-01`, `C4-ECV-01`, `SH-ANNA-FLYOVER`).
* `public/data/hotspots.json` — Detailed 4-layer vertical breakdown for **Nandanam Signal** (Steel portal flyover + Street carriageway + Corridor 4 Yellow Line station + Corridor 1 Blue Line tunnel).

## Quick Start
1. Extract this archive and open the `chennai-infra-tracker` folder in your terminal/coding agent.
2. Fetch live Chennai Metro GeoJSON from OpenStreetMap:
   ```bash
   pip install -r scripts/requirements.txt
   python scripts/fetch_osm_metro.py
   ```
3. Point your coding agent to `docs/DESIGN_DOCUMENT.md` to scaffold and run the Vite + React + MapLibre GL frontend.
