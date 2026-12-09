#!/usr/bin/env python3
"""
Fetches Chennai Metro Rail (CMRL) operational, trial, and under-construction tracks,
tunnels, viaducts, and stations from OpenStreetMap via the Overpass API,
filters out depot yard/siding/spur tracks, merges complete Phase 1 & Phase 2 CMRL
station coordinates + curated multi-agency civic alignments, and outputs clean GeoJSON
to public/data/corridors.geojson.
"""

import json
import math
import os
import urllib.parse
import urllib.request

OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
BBOX = "12.80,80.05,13.22,80.35"

OVERPASS_QUERY = f"""
[out:json][timeout:60];
(
  relation["route"="subway"]({BBOX});
  relation["route"="light_rail"]({BBOX});
  way["railway"="subway"]({BBOX});
  way["railway"="construction"]["construction"="subway"]({BBOX});
  node["railway"="station"]["station"="subway"]({BBOX});
  node["railway"="construction"]["construction"="subway"]({BBOX});
  node["public_transport"="station"]["subway"="yes"]({BBOX});
);
out body;
>;
out skel qt;
"""

EXCLUDED_SERVICE_TYPES = {"yard", "siding", "spur", "crossover"}

# Curated multi-agency civic infrastructure alignments
CIVIC_ALIGNMENTS = [
    {
        "type": "Feature",
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [80.2485, 13.0385],
                [80.2464, 13.0368],
                [80.2435, 13.0342],
                [80.2412, 13.0317],
                [80.2396, 13.0319],
                [80.2345, 13.0281],
                [80.2281, 13.0240],
                [80.2242, 13.0216],
            ],
        },
        "properties": {
            "osm_id": "civic/sh-anna-flyover",
            "package_id": "SH-ANNA-FLYOVER",
            "feature_type": "alignment",
            "name": "Teynampet to Saidapet 4-Lane Elevated Corridor",
            "corridor": "Anna Salai Arterial Flyover",
            "agency": "TN_HIGHWAYS",
            "alignment_type": "elevated",
            "status": "under_construction",
            "color": "#F97316",
        },
    },
    {
        "type": "Feature",
        "geometry": {
            "type": "LineString",
            "coordinates": [
                [80.2662, 13.0355],
                [80.2676, 13.0368],
                [80.2692, 13.0382],
            ],
        },
        "properties": {
            "osm_id": "civic/gcc-thirumayilai-hub",
            "package_id": "GCC-THIRUMAYILAI-HUB",
            "feature_type": "alignment",
            "name": "Thirumayilai Multi-Modal Interchange Plaza & Skywalk",
            "corridor": "GCC & MRTS Multi-Modal Hub",
            "agency": "GCC",
            "alignment_type": "at_grade",
            "status": "under_construction",
            "color": "#14B8A6",
        },
    },
]

# Complete CMRL Phase 1 & Phase 2 station roster to backfill stops missing in OSM
# Format: (name, lon, lat, corridor, color, status, alignment_type, package_id)
CURATED_CMRL_STATIONS: list[tuple[str, float, float, str, str, str, str, str]] = [
    # Missing Green Line (Corridor 2) stops
    ("Shenoy Nagar", 80.2246, 13.0789, "Corridor 2 (Green Line)", "#16A34A", "operational", "underground", "C2-OP-01"),
    ("Anna Nagar East", 80.2185, 13.0847, "Corridor 2 (Green Line)", "#16A34A", "operational", "underground", "C2-OP-01"),
    ("Anna Nagar Tower", 80.2088, 13.0853, "Corridor 2 (Green Line)", "#16A34A", "operational", "underground", "C2-OP-01"),
    ("Thirumangalam", 80.1999, 13.0850, "Corridor 2 (Green Line)", "#16A34A", "operational", "underground", "C2-OP-01"),

    # Complete Purple Line (Corridor 3) stops: Madhavaram Milk Colony -> SIPCOT 2
    ("Madhavaram Milk Colony", 80.2414, 13.1497, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Thapalpetti", 80.2452, 13.1398, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Murari Hospital", 80.2476, 13.1322, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Moolakadai", 80.2485, 13.1246, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Sembiyam", 80.2465, 13.1168, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Perambur Market", 80.2448, 13.1112, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Perambur", 80.2442, 13.1066, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Ayanavaram", 80.2412, 13.0992, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Otteri", 80.2478, 13.0935, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Pattalam", 80.2528, 13.0908, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Perambur Barracks Road", 80.2562, 13.0862, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Purasaiwakkam", 80.2535, 13.0825, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Kellys", 80.2495, 13.0796, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Chetpet", 80.2422, 13.0725, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Sterling Road", 80.2445, 13.0672, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Nungambakkam", 80.2495, 13.0618, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Anna Flyover (Gemini)", 80.2535, 13.0532, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Royapettah", 80.2642, 13.0545, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Dr. Radhakrishnan Salai", 80.2665, 13.0448, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Thirumayilai", 80.2676, 13.0368, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Mandaiveli", 80.2648, 13.0285, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Greenways Road", 80.2612, 13.0195, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Adyar Junction", 80.2565, 13.0068, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Adyar Depot", 80.2542, 13.0005, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Indira Nagar", 80.2512, 12.9922, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Thiruvanmiyur", 80.2508, 12.9852, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Taramani", 80.2435, 12.9788, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "underground", "C3-UG-01"),
    ("Nehru Nagar", 80.2442, 12.9722, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Kandanchavadi", 80.2448, 12.9642, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Perungudi", 80.2452, 12.9555, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Thoraipakkam", 80.2405, 12.9448, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Mettukuppam", 80.2368, 12.9362, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("PTC Colony", 80.2338, 12.9288, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Okkiyampet", 80.2312, 12.9212, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Karapakkam", 80.2292, 12.9145, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Okkiyam Thoraipakkam", 80.2285, 12.9078, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Sholinganallur", 80.2280, 12.9010, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Sholinganallur Lake I", 80.2272, 12.8895, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Sholinganallur Lake II", 80.2266, 12.8792, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Semmencheri I", 80.2262, 12.8692, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Semmencheri II", 80.2258, 12.8612, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Gandhi Nagar (OMR)", 80.2255, 12.8528, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Navalur", 80.2252, 12.8452, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("Siruseri", 80.2248, 12.8332, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("SIPCOT 1", 80.2244, 12.8255, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),
    ("SIPCOT 2", 80.2240, 12.8185, "Corridor 3 (Purple Line)", "#9333EA", "under_construction", "elevated", "C3-ECV-01"),

    # Missing Corridor 4 (Yellow Line) stops
    ("Mullaithottam", 80.1065, 13.0482, "Corridor 4 (Yellow Line)", "#EAB308", "trials", "elevated", "C4-ECV-01"),

    # Missing Corridor 5 (Red Line) southern arc stops (St. Thomas Mount -> Sholinganallur)
    ("Adambakkam", 80.2035, 12.9875, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Vanuvampet", 80.2055, 12.9795, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Ullagaram", 80.2062, 12.9718, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Madipakkam", 80.2045, 12.9628, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Kilkattalai", 80.1945, 12.9548, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Echangadu", 80.1912, 12.9465, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Kovilambakkam", 80.1915, 12.9378, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Vellakkal", 80.1938, 12.9295, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Medavakkam Koot Road", 80.1965, 12.9212, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Kamaraj Garden Street", 80.1995, 12.9152, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Medavakkam Junction", 80.2038, 12.9102, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Perumbakkam", 80.2122, 12.9065, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Global Hospital", 80.2185, 12.9042, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
    ("Elcot Park", 80.2238, 12.9022, "Corridor 5 (Red Line)", "#DC2626", "under_construction", "elevated", "C5-ECV-01"),
]

STATION_CORRIDOR_OVERRIDES: list[tuple[tuple[str, ...], tuple[str, str, str]]] = [
    (
        (
            "poonamallee", "mullaithottam", "karayanchavadi", "kumananchavadi", "kattupakkam",
            "iyappanthangal", "thelliyaragaram", "porur bypass", "porur junction",
            "alappakkam", "alapakkam",
        ),
        ("Corridor 4 (Yellow Line)", "#EAB308", "trials"),
    ),
    (
        (
            "karambakkam", "valasaravakkam", "alwarthirunagar", "virugambakkam south",
            "saligramam", "kodambakkam powerhouse", "kodambakkam metro",
            "panagal park", "boat club", "bharathidasan road", "alwarpet",
            "thirumayilai", "kutchery road", "lighthouse",
        ),
        ("Corridor 4 (Yellow Line)", "#EAB308", "under_construction"),
    ),
    (
        ("madhavaram milk colony", "royapettah", "sholinganallur"),
        ("Corridor 3 (Purple Line)", "#9333EA", "under_construction"),
    ),
    (
        (
            "madhavaram depot", "madhavaram bus terminal", "assissi nagar",
            "manjampakkam", "velmurugan nagar", "shastri nagar", "retteri",
            "kolathur", "srinivasa nagar", "villivakkam", "anna nagar west",
            "anna nagar kv", "thirumangalam junction", "koyambedu market",
            "natesan nagar", "virugambakkam north", "mugalivakkam",
            "ramapuram", "manapakkam", "chennai trade centre", "butt road",
        ),
        ("Corridor 5 (Red Line)", "#DC2626", "under_construction"),
    ),
    (
        (
            "vadapalani", "arumbakkam", "cmbt", "koyambedu",
            "pachaiyappa", "kilpauk", "nehru park", "egmore",
            "ashok nagar", "ekkattuthangal", "st. thomas mount",
        ),
        ("Corridor 2 (Green Line)", "#16A34A", "operational"),
    ),
]


def classify_corridor(text: str, colour: str | None = None) -> tuple[str, str] | None:
    """Infer corridor name and hex color from OSM tags or relation names."""
    low = (text or "").lower()

    if any(k in low for k in ("blue", "corridor 1", "line 1", "washermanpet", "wimco", "airport")):
        return "Corridor 1 (Blue Line)", colour or "#2563EB"
    if any(k in low for k in ("green", "corridor 2", "line 2", "st. thomas", "central metro")):
        return "Corridor 2 (Green Line)", colour or "#16A34A"
    if any(k in low for k in ("red", "corridor 5", "line 5", "sholinganallur", "shozhinganallur")):
        return "Corridor 5 (Red Line)", colour or "#DC2626"
    if any(k in low for k in ("yellow", "corridor 4", "line 4", "lighthouse", "light house", "poonamallee")):
        return "Corridor 4 (Yellow Line)", colour or "#EAB308"
    if any(k in low for k in ("purple", "corridor 3", "line 3", "madhavaram", "sipcot")):
        return "Corridor 3 (Purple Line)", colour or "#9333EA"
    if any(k in low for k in ("line 6", "corridor 6", "pattabiram")):
        return "Corridor 6 (Planned)", colour or "#06B6D4"

    return None


def classify_station(st_name: str, tags: dict, fallback_coords: list[float]) -> tuple[str, str, str]:
    low = st_name.lower()
    for keywords, meta in STATION_CORRIDOR_OVERRIDES:
        if any(k in low for k in keywords):
            return meta

    is_construction = tags.get("railway") == "construction"
    classified = (
        classify_corridor(" ".join(filter(None, [tags.get("line"), tags.get("ref"), tags.get("colour")])))
        or infer_corridor_by_geometry([fallback_coords])
    )
    corridor_name, color = classified
    status = "under_construction" if is_construction else "operational"
    return corridor_name, color, status


def infer_corridor_by_geometry(coords: list[list[float]]) -> tuple[str, str]:
    """Fallback spatial heuristic for untagged Phase 1 operational tracks."""
    lon, lat = coords[0]
    if lat > 13.085 or (lat < 13.025 and lon > 80.16):
        return "Corridor 1 (Blue Line)", "#2563EB"
    if 13.04 <= lat <= 13.09 and lon < 80.245:
        return "Corridor 2 (Green Line)", "#16A34A"
    return "Corridor 1 (Blue Line)", "#2563EB"


def assign_package_id(corridor: str, alignment_type: str, status: str, coords: list[list[float]]) -> tuple[str, str]:
    """Map a way feature to a CMRL construction package ID and refine status."""
    mid = coords[len(coords) // 2]
    lon, _lat = mid[0], mid[1]

    if "Corridor 4" in corridor:
        if alignment_type == "underground":
            if lon >= 80.2474:
                return "C4-UG-01", "under_construction"
            return "C4-UG-02", "under_construction"
        if lon < 80.165:
            return "C4-ECV-01", "trials"
        return "C4-ECV-01", "under_construction"

    if "Corridor 3" in corridor:
        if alignment_type == "underground":
            return "C3-UG-01", "under_construction"
        return "C3-ECV-01", "under_construction"

    if "Corridor 5" in corridor:
        return "C5-ECV-01", "under_construction"

    if "Corridor 6" in corridor or status == "planned":
        return "C6-PL-01", "planned"

    if "Corridor 2" in corridor:
        return "C2-OP-01", status

    return "C1-OP-01", status


def query_overpass() -> dict:
    data = urllib.parse.urlencode({"data": OVERPASS_QUERY}).encode("utf-8")
    last_err = None
    for url in OVERPASS_URLS:
        try:
            print(f"Querying {url} for Chennai Metro alignments & stations...")
            req = urllib.request.Request(
                url,
                data=data,
                headers={"User-Agent": "ChennaiInfraTracker/1.0"},
            )
            with urllib.request.urlopen(req, timeout=90) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as err:
            print(f"Warning: {url} failed ({err}); trying next mirror...")
            last_err = err
    raise RuntimeError(f"All Overpass endpoints failed: {last_err}")


def haversine_m(lon1: float, lat1: float, lon2: float, lat2: float) -> float:
    return math.hypot((lon1 - lon2) * 111000 * 0.97, (lat1 - lat2) * 111000)


def project_point_to_segment(
    px: float, py: float, ax: float, ay: float, bx: float, by: float
) -> tuple[float, float]:
    dx = bx - ax
    dy = by - ay
    len_sq = dx * dx + dy * dy
    if len_sq == 0:
        return ax, ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / len_sq))
    return ax + t * dx, ay + t * dy


def snap_to_corridor_lines(
    lon: float, lat: float, corridor: str, line_features: list[dict], max_dist_m: float = 2000.0
) -> tuple[float, float]:
    best_dist = float("inf")
    best_pt = (lon, lat)
    for feat in line_features:
        if feat["properties"]["corridor"] != corridor:
            continue
        coords = feat["geometry"]["coordinates"]
        for i in range(len(coords) - 1):
            ax, ay = coords[i]
            bx, by = coords[i + 1]
            cx, cy = project_point_to_segment(lon, lat, ax, ay, bx, by)
            d = haversine_m(lon, lat, cx, cy)
            if d < best_dist:
                best_dist = d
                best_pt = (cx, cy)
    if best_dist <= max_dist_m:
        return round(best_pt[0], 7), round(best_pt[1], 7)
    return lon, lat


# Reverse-direction Phase 2 ways to skip so dashed alignments don't double-render out of phase
SKIP_REVERSE_WAY_PREFIXES = (
    "line 3: sipcot → madhavaram",
    "line 5: shozhinganallur → madhavaram",
    "yellow line (elevated): poonamallee → light house",
    "yellow line (underground): poonamallee → light house",
)


def fetch_and_convert(output_path: str = "public/data/corridors.geojson"):
    osm_data = query_overpass()
    elements = osm_data.get("elements", [])

    nodes: dict[int, tuple[float, float]] = {}
    ways: list[dict] = []
    station_nodes: list[dict] = []
    way_corridor_map: dict[int, tuple[str, str]] = {}
    node_corridor_map: dict[int, tuple[str, str]] = {}

    for el in elements:
        if el.get("type") == "relation":
            rtags = el.get("tags", {})
            r_text = " ".join(
                filter(None, [rtags.get("name"), rtags.get("ref"), rtags.get("colour"), rtags.get("network")])
            )
            classified = classify_corridor(r_text, rtags.get("colour") or rtags.get("color"))
            if classified:
                for member in el.get("members", []):
                    m_ref = member.get("ref")
                    if member.get("type") == "way" and m_ref not in way_corridor_map:
                        way_corridor_map[m_ref] = classified
                    elif member.get("type") == "node" and m_ref not in node_corridor_map:
                        node_corridor_map[m_ref] = classified

    for el in elements:
        el_type = el.get("type")
        if el_type == "node":
            nodes[el["id"]] = (el["lon"], el["lat"])
            tags = el.get("tags") or {}
            if tags.get("railway") in ("station", "construction") or tags.get("public_transport") == "station":
                station_nodes.append(el)
        elif el_type == "way":
            ways.append(el)

    features = []
    kept_ways = 0
    skipped_depot_ways = 0
    seen_way_ids: set[int] = set()

    # Build LineString features from passenger running ways (excluding depot yard/spur tracks)
    for way in ways:
        wid = way["id"]
        if wid in seen_way_ids:
            continue
        seen_way_ids.add(wid)

        tags = way.get("tags", {})
        if tags.get("service") in EXCLUDED_SERVICE_TYPES:
            skipped_depot_ways += 1
            continue

        name_low = (tags.get("name") or "").lower()
        if any(name_low.startswith(prefix) for prefix in SKIP_REVERSE_WAY_PREFIXES):
            continue

        node_refs = way.get("nodes", [])
        coords = [list(nodes[nid]) for nid in node_refs if nid in nodes]
        if len(coords) < 2:
            continue

        name_str = tags.get("name") or ""
        is_proposed = "proposed" in name_str.lower() or tags.get("railway") == "proposed"
        is_construction = tags.get("railway") == "construction"
        status = "planned" if is_proposed else ("under_construction" if is_construction else "operational")

        if tags.get("tunnel") in ("yes", "building_passage"):
            alignment_type = "underground"
        elif tags.get("bridge") in ("yes", "viaduct") or (
            tags.get("layer", "0").lstrip("-").isdigit() and int(tags.get("layer", "0")) > 0
        ):
            alignment_type = "elevated"
        else:
            alignment_type = "at_grade"

        classified = (
            classify_corridor(" ".join(filter(None, [tags.get("name"), tags.get("ref")])), tags.get("colour"))
            or way_corridor_map.get(way["id"])
        )
        if classified:
            corridor_name, color = classified
        else:
            corridor_name, color = infer_corridor_by_geometry(coords)

        package_id, refined_status = assign_package_id(corridor_name, alignment_type, status, coords)
        kept_ways += 1

        features.append({
            "type": "Feature",
            "geometry": {
                "type": "LineString",
                "coordinates": coords,
            },
            "properties": {
                "osm_id": f"way/{way['id']}",
                "package_id": tags.get("ref") or package_id,
                "feature_type": "alignment",
                "name": tags.get("name") or corridor_name,
                "corridor": corridor_name,
                "agency": "CMRL",
                "alignment_type": alignment_type,
                "status": refined_status,
                "color": color,
            },
        })

    # Build Point features for OSM stations
    line_features = [f for f in features if f["geometry"]["type"] == "LineString"]
    seen_stations: list[tuple[str, str, float, float]] = []
    for st in station_nodes:
        tags = st.get("tags", {})
        st_name = tags.get("name:en") or tags.get("name") or "Metro Station"
        norm = st_name.lower().replace(" metro", "").replace(" junction", "").strip()

        is_construction = tags.get("railway") == "construction"
        classified = node_corridor_map.get(st["id"])
        if classified:
            corridor_name, color = classified
            base_status = "under_construction" if is_construction else "operational"
        else:
            corridor_name, color, base_status = classify_station(st_name, tags, [st["lon"], st["lat"]])

        if any(
            s_norm == norm and haversine_m(st["lon"], st["lat"], slon, slat) < 600
            for s_norm, _scorr, slon, slat in seen_stations
        ):
            continue
        seen_stations.append((norm, corridor_name, st["lon"], st["lat"]))

        package_id, refined_status = assign_package_id(
            corridor_name,
            "underground" if tags.get("location") == "underground" else "elevated",
            base_status,
            [[st["lon"], st["lat"]]],
        )

        features.append({
            "type": "Feature",
            "geometry": {
                "type": "Point",
                "coordinates": [st["lon"], st["lat"]],
            },
            "properties": {
                "osm_id": f"node/{st['id']}",
                "package_id": package_id,
                "feature_type": "station",
                "name": st_name,
                "corridor": corridor_name,
                "agency": "CMRL",
                "status": refined_status,
                "color": color,
            },
        })

    # Backfill complete Phase 1 & Phase 2 CMRL stations missing from OSM
    added_curated = 0
    for name, lon, lat, corridor, color, status, align, pkg_id in CURATED_CMRL_STATIONS:
        norm = name.lower().replace(" metro", "").replace(" junction", "").strip()
        if any(
            (s_norm == norm and s_corr == corridor)
            or haversine_m(lon, lat, slon, slat) < 120
            for s_norm, s_corr, slon, slat in seen_stations
        ):
            continue
        seen_stations.append((norm, corridor, lon, lat))
        added_curated += 1
        snapped_lon, snapped_lat = snap_to_corridor_lines(lon, lat, corridor, line_features)
        features.append({
            "type": "Feature",
            "geometry": {"type": "Point", "coordinates": [snapped_lon, snapped_lat]},
            "properties": {
                "osm_id": f"cmrl/{norm.replace(' ', '-')}",
                "package_id": pkg_id,
                "feature_type": "station",
                "name": name,
                "corridor": corridor,
                "agency": "CMRL",
                "alignment_type": align,
                "status": status,
                "color": color,
            },
        })

    # Merge curated multi-agency civic infrastructure alignments
    features.extend(CIVIC_ALIGNMENTS)

    geojson = {
        "type": "FeatureCollection",
        "features": features,
    }

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(geojson, f, indent=2)

    print(
        f"Saved {len(features)} features ({kept_ways} ways, {skipped_depot_ways} depot yard ways skipped, "
        f"{len(seen_stations)} stations [{added_curated} curated CMRL stops added]) to {output_path}"
    )


if __name__ == "__main__":
    fetch_and_convert()
