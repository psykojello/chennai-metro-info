export interface CorridorLineDef {
  corridor: string;
  shortLabel: string;
  color: string;
  operationalToday: boolean;
  stations: string[];
}

export const CORRIDOR_SEQUENCES: CorridorLineDef[] = [
  {
    corridor: 'Corridor 1 (Blue Line)',
    shortLabel: 'Line 1 Blue',
    color: '#2563EB',
    operationalToday: true,
    stations: [
      'Wimco Nagar Depot',
      'Wimco Nagar',
      'Thiruvottriyur',
      'Thiruvottriyur Theradi',
      'Kaladipet',
      'Tollgate',
      'New Washermanpet',
      'Tondiarpet',
      'Sir Theagaraya College',
      'Washermanpet',
      'Mannadi',
      'High Court',
      'Central Metro',
      'Government Estate',
      'LIC',
      'Thousand Lights',
      'AG-DMS',
      'Teynampet',
      'Nandanam',
      'Saidapet',
      'Little Mount',
      'Guindy',
      'Alandur',
      'Nanganallur Road',
      'Meenambakkam',
      'Chennai International Airport',
    ],
  },
  {
    corridor: 'Corridor 2 (Green Line)',
    shortLabel: 'Line 2 Green',
    color: '#16A34A',
    operationalToday: true,
    stations: [
      'Central Metro',
      'Egmore',
      'Nehru Park',
      'Kilpauk',
      "Pachaiyappa's College",
      'Shenoy Nagar',
      'Anna Nagar East',
      'Anna Nagar Tower',
      'Thirumangalam',
      'Koyambedu',
      'CMBT',
      'Arumbakkam',
      'Vadapalani',
      'Ashok Nagar',
      'Ekkattuthangal',
      'Alandur',
      'St. Thomas Mount',
    ],
  },
  {
    corridor: 'Corridor 3 (Purple Line)',
    shortLabel: 'Line 3 Purple',
    color: '#9333EA',
    operationalToday: false,
    stations: [
      'Madhavaram Milk Colony',
      'Thapalpetti',
      'Murari Hospital',
      'Moolakadai',
      'Sembiyam',
      'Perambur Market',
      'Perambur',
      'Ayanavaram',
      'Otteri',
      'Pattalam',
      'Perambur Barracks Road',
      'Purasaiwakkam',
      'Kellys',
      'Kilpauk',
      'Chetpet',
      'Sterling Road',
      'Nungambakkam',
      'Anna Flyover (Gemini)',
      'Thousand Lights',
      'Royapettah',
      'Dr. Radhakrishnan Salai',
      'Thirumayilai',
      'Mandaiveli',
      'Greenways Road',
      'Adyar Junction',
      'Adyar Depot',
      'Indira Nagar',
      'Thiruvanmiyur',
      'Taramani',
      'Nehru Nagar',
      'Kandanchavadi',
      'Perungudi',
      'Thoraipakkam',
      'Mettukuppam',
      'PTC Colony',
      'Okkiyampet',
      'Karapakkam',
      'Okkiyam Thoraipakkam',
      'Sholinganallur',
      'Sholinganallur Lake I',
      'Sholinganallur Lake II',
      'Semmencheri I',
      'Semmencheri II',
      'Gandhi Nagar (OMR)',
      'Navalur',
      'Siruseri',
      'SIPCOT 1',
      'SIPCOT 2',
    ],
  },
  {
    corridor: 'Corridor 4 (Yellow Line)',
    shortLabel: 'Line 4 Yellow',
    color: '#EAB308',
    operationalToday: false,
    stations: [
      'Poonamallee Bypass',
      'Poonamallee',
      'Mullaithottam',
      'Karayanchavadi',
      'Kumananchavadi',
      'Kattupakkam',
      'Iyappanthangal',
      'Thelliyaragaram',
      'Porur Bypass',
      'Porur Junction',
      'Alapakkam',
      'Karambakkam',
      'Valasaravakkam',
      'Alwarthirunagar',
      'Virugambakkam South',
      'Saligramam',
      'Vadapalani',
      'Kodambakkam Powerhouse',
      'Kodambakkam',
      'Panagal Park',
      'Nandanam',
      'Boat Club',
      'Bharathidasan Road',
      'Alwarpet',
      'Thirumayilai',
      'Kutchery Road',
      'Lighthouse',
    ],
  },
  {
    corridor: 'Corridor 5 (Red Line)',
    shortLabel: 'Line 5 Red',
    color: '#DC2626',
    operationalToday: false,
    stations: [
      'Madhavaram Milk Colony',
      'Madhavaram Depot',
      'Assissi Nagar',
      'Manjampakkam',
      'Velmurugan Nagar',
      'Madhavaram Bus Terminal',
      'Shastri Nagar',
      'Retteri Junction',
      'Kolathur',
      'Srinivasa Nagar',
      'Villivakkam',
      'Anna Nagar West',
      'Thirumangalam',
      'Anna Nagar KV',
      'Koyambedu',
      'Koyambedu Market',
      'Natesan Nagar',
      'Virugambakkam North',
      'Alwarthirunagar',
      'Valasaravakkam',
      'Karambakkam',
      'Alapakkam',
      'Porur Junction',
      'Mugalivakkam',
      'Ramapuram',
      'Manapakkam',
      'Chennai Trade Centre',
      'Butt Road',
      'Alandur',
      'St. Thomas Mount',
      'Adambakkam',
      'Vanuvampet',
      'Ullagaram',
      'Madipakkam',
      'Kilkattalai',
      'Echangadu',
      'Kovilambakkam',
      'Vellakkal',
      'Medavakkam Koot Road',
      'Medavakkam Junction',
      'Perumbakkam',
      'Global Hospital',
      'Elcot Park',
      'Sholinganallur',
    ],
  },
];

// Inaugurated 14.64 km Yellow Line western elevated corridor (selected intermediate stations open mid-2027)
const YELLOW_OPERATIONAL_TODAY = [
  'Poonamallee Bypass',
  'Poonamallee',
  'Mullaithottam',
  'Karayanchavadi',
  'Kumananchavadi',
  'Kattupakkam',
  'Iyappanthangal',
  'Thelliyaragaram',
  'Porur Bypass',
  'Porur Junction',
  'Vadapalani',
];

export interface RouteLeg {
  corridor: string;
  shortLabel: string;
  color: string;
  from: string;
  to: string;
  stops: string[];
}

export interface PlannedRoute {
  reachable: boolean;
  origin: string;
  destination: string;
  totalStops: number;
  transfers: number;
  estimatedMinutes: number;
  legs: RouteLeg[];
  allStations: string[];
}

export const ALL_PLANNER_STATIONS: string[] = Array.from(
  new Set(CORRIDOR_SEQUENCES.flatMap((c) => c.stations))
).sort((a, b) => a.localeCompare(b));

export function normalizePlannerStation(name: string): string {
  const low = name.trim().toLowerCase();
  if (low === 'st. thomas mount metro') return 'St. Thomas Mount';
  if (low === 'kodambakkam metro') return 'Kodambakkam';
  if (low === 'panagal park metro') return 'Panagal Park';
  if (low === 'boat club metro') return 'Boat Club';
  if (low === 'bharathidasan road metro') return 'Bharathidasan Road';
  if (low === 'alwarpet metro') return 'Alwarpet';
  if (low === 'thirumayilai metro') return 'Thirumayilai';
  if (low === 'kutchery road metro') return 'Kutchery Road';
  if (low === 'lighthouse metro') return 'Lighthouse';
  if (low === 'royapettah metro') return 'Royapettah';
  if (low === 'sholinganallur metro') return 'Sholinganallur';
  if (low === 'retteri junction metro') return 'Retteri Junction';
  if (low === 'villivakkam metro') return 'Villivakkam';
  if (low === 'thirumangalam junction') return 'Thirumangalam';

  const exact = ALL_PLANNER_STATIONS.find((s) => s.toLowerCase() === low);
  return exact ?? name;
}

interface GraphEdge {
  toStation: string;
  toCorridor: string;
  cost: number;
  isTransfer: boolean;
}

function buildLineSequences(mode: 'today' | 'future'): CorridorLineDef[] {
  if (mode === 'future') return CORRIDOR_SEQUENCES;

  return [
    CORRIDOR_SEQUENCES[0],
    CORRIDOR_SEQUENCES[1],
    {
      corridor: 'Corridor 4 (Yellow Line)',
      shortLabel: 'Line 4 Yellow',
      color: '#EAB308',
      operationalToday: true,
      stations: YELLOW_OPERATIONAL_TODAY,
    },
  ];
}

export function computeMetroRoute(
  rawOrigin: string,
  rawDest: string,
  mode: 'today' | 'future'
): PlannedRoute {
  const origin = normalizePlannerStation(rawOrigin);
  const destination = normalizePlannerStation(rawDest);

  if (!origin || !destination || origin === destination) {
    return {
      reachable: false,
      origin,
      destination,
      totalStops: 0,
      transfers: 0,
      estimatedMinutes: 0,
      legs: [],
      allStations: [],
    };
  }

  const lines = buildLineSequences(mode);
  const lineMeta = new Map(lines.map((l) => [l.corridor, l]));

  // State key: `${station}@@${corridor}`
  const adj = new Map<string, GraphEdge[]>();
  const stationToCorridors = new Map<string, string[]>();

  const addEdge = (fromKey: string, edge: GraphEdge) => {
    const list = adj.get(fromKey) ?? [];
    list.push(edge);
    adj.set(fromKey, list);
  };

  for (const line of lines) {
    for (let i = 0; i < line.stations.length; i++) {
      const st = line.stations[i];
      const list = stationToCorridors.get(st) ?? [];
      if (!list.includes(line.corridor)) list.push(line.corridor);
      stationToCorridors.set(st, list);

      const key = `${st}@@${line.corridor}`;
      if (i > 0) {
        addEdge(key, {
          toStation: line.stations[i - 1],
          toCorridor: line.corridor,
          cost: 2.1,
          isTransfer: false,
        });
      }
      if (i < line.stations.length - 1) {
        addEdge(key, {
          toStation: line.stations[i + 1],
          toCorridor: line.corridor,
          cost: 2.1,
          isTransfer: false,
        });
      }
    }
  }

  // Add transfer edges between lines sharing a station
  for (const [st, corridors] of stationToCorridors.entries()) {
    if (corridors.length < 2) continue;
    for (const c1 of corridors) {
      for (const c2 of corridors) {
        if (c1 === c2) continue;
        addEdge(`${st}@@${c1}`, {
          toStation: st,
          toCorridor: c2,
          cost: 5.5,
          isTransfer: true,
        });
      }
    }
  }

  const originCorridors = stationToCorridors.get(origin) ?? [];
  const destCorridors = stationToCorridors.get(destination) ?? [];
  if (originCorridors.length === 0 || destCorridors.length === 0) {
    return {
      reachable: false,
      origin,
      destination,
      totalStops: 0,
      transfers: 0,
      estimatedMinutes: 0,
      legs: [],
      allStations: [],
    };
  }

  // Dijkstra across (station, corridor) states
  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const queue: { key: string; d: number }[] = [];

  for (const c of originCorridors) {
    const startKey = `${origin}@@${c}`;
    dist.set(startKey, 0);
    prev.set(startKey, null);
    queue.push({ key: startKey, d: 0 });
  }

  let bestEndKey: string | null = null;
  let bestEndDist = Infinity;

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const current = queue.shift()!;
    if (current.d > (dist.get(current.key) ?? Infinity)) continue;

    const [currSt] = current.key.split('@@');
    if (currSt === destination) {
      bestEndKey = current.key;
      bestEndDist = current.d;
      break;
    }

    for (const edge of adj.get(current.key) ?? []) {
      const nextKey = `${edge.toStation}@@${edge.toCorridor}`;
      const nd = current.d + edge.cost;
      if (nd < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, nd);
        prev.set(nextKey, current.key);
        queue.push({ key: nextKey, d: nd });
      }
    }
  }

  if (!bestEndKey || !Number.isFinite(bestEndDist)) {
    return {
      reachable: false,
      origin,
      destination,
      totalStops: 0,
      transfers: 0,
      estimatedMinutes: 0,
      legs: [],
      allStations: [],
    };
  }

  // Reconstruct state path
  const statePath: { station: string; corridor: string }[] = [];
  let cursor: string | null = bestEndKey;
  while (cursor) {
    const [station, corridor] = cursor.split('@@');
    statePath.unshift({ station, corridor });
    cursor = prev.get(cursor) ?? null;
  }

  // Group into continuous Corridor Legs
  const legs: RouteLeg[] = [];
  for (const node of statePath) {
    const lastLeg = legs[legs.length - 1];
    if (!lastLeg || lastLeg.corridor !== node.corridor) {
      const meta = lineMeta.get(node.corridor);
      legs.push({
        corridor: node.corridor,
        shortLabel: meta?.shortLabel ?? node.corridor,
        color: meta?.color ?? '#38BDF8',
        from: node.station,
        to: node.station,
        stops: [node.station],
      });
    } else if (lastLeg.stops[lastLeg.stops.length - 1] !== node.station) {
      lastLeg.stops.push(node.station);
      lastLeg.to = node.station;
    }
  }

  // Filter out degenerate 1-stop legs at origin/destination if any
  const cleanLegs = legs.filter((l) => l.stops.length > 1);
  const allStations: string[] = [];
  let totalStops = 0;
  for (const leg of cleanLegs) {
    totalStops += leg.stops.length - 1;
    for (const st of leg.stops) {
      if (allStations[allStations.length - 1] !== st) {
        allStations.push(st);
      }
    }
  }

  return {
    reachable: cleanLegs.length > 0,
    origin,
    destination,
    totalStops,
    transfers: Math.max(0, cleanLegs.length - 1),
    estimatedMinutes: Math.max(2, Math.round(bestEndDist)),
    legs: cleanLegs,
    allStations,
  };
}
