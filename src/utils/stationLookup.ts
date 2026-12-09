import type {
  CorridorFeature,
  CorridorGeoJSON,
  InfraStatus,
  StationInfo,
  StationsMap,
} from '../types/infra';

export function normalizeStationKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

const CORRIDOR_SHORT_META: Record<string, { shortLabel: string; color: string }> = {
  'Corridor 1 (Blue Line)': { shortLabel: 'Line 1 Blue', color: '#2563EB' },
  'Corridor 2 (Green Line)': { shortLabel: 'Line 2 Green', color: '#16A34A' },
  'Corridor 3 (Purple Line)': { shortLabel: 'Line 3 Purple', color: '#9333EA' },
  'Corridor 4 (Yellow Line)': { shortLabel: 'Line 4 Yellow', color: '#EAB308' },
  'Corridor 5 (Red Line)': { shortLabel: 'Line 5 Red', color: '#DC2626' },
  'Corridor 6 (Planned)': { shortLabel: 'Line 6 Planned', color: '#06B6D4' },
};

export function resolveStationInfo(
  stationName: string,
  stationsMap: StationsMap,
  geojson: CorridorGeoJSON | null,
  fallback?: {
    corridor?: string;
    status?: InfraStatus;
    coordinates?: [number, number];
    color?: string;
  }
): StationInfo {
  const key = normalizeStationKey(stationName);

  // Direct or fuzzy alias match in curated stations.json
  if (stationsMap[key]) return stationsMap[key];
  const withoutMetro = key.replace(/\s+metro$/, '');
  if (stationsMap[withoutMetro]) return stationsMap[withoutMetro];
  if (stationsMap[`${key} metro`]) return stationsMap[`${key} metro`];
  if (key.includes('poonamallee') && stationsMap['poonamallee bypass']) {
    return stationsMap['poonamallee bypass'];
  }
  if (key.includes('thirumangalam') && stationsMap['thirumangalam junction']) {
    return stationsMap['thirumangalam junction'];
  }
  if (key.includes('sholinganallur') && stationsMap['sholinganallur metro']) {
    return stationsMap['sholinganallur metro'];
  }

  // Fallback from GeoJSON feature if present
  let matchedFeature: CorridorFeature | undefined;
  if (geojson) {
    matchedFeature = geojson.features.find(
      (f) =>
        f.geometry.type === 'Point' &&
        (normalizeStationKey(f.properties.name) === key ||
          normalizeStationKey(f.properties.name).includes(withoutMetro))
    );
  }

  const corridor =
    matchedFeature?.properties.corridor ??
    fallback?.corridor ??
    'Corridor 4 (Yellow Line)';
  const status: InfraStatus =
    matchedFeature?.properties.status ?? fallback?.status ?? 'under_construction';
  const coords: [number, number] =
    matchedFeature && matchedFeature.geometry.type === 'Point'
      ? matchedFeature.geometry.coordinates
      : (fallback?.coordinates ?? [80.245, 13.045]);

  const meta = CORRIDOR_SHORT_META[corridor] ?? {
    shortLabel: corridor,
    color: fallback?.color ?? '#38BDF8',
  };

  const isOp = status === 'operational';
  const isTrials = status === 'trials';
  const isPlanned = status === 'planned';

  const lineBadge = {
    corridor,
    shortLabel: meta.shortLabel,
    color: meta.color,
    status,
  };

  return {
    id: key.replace(/[^a-z0-9]+/g, '-'),
    name: matchedFeature?.properties.name ?? stationName,
    coordinates: coords,
    structural_type: corridor.includes('3') || corridor.includes('1') ? 'underground' : 'elevated',
    depth_or_height: isOp ? 'Phase 1 Operational Station' : 'Phase 2 Station Structure',
    present_status: status,
    present_lines: isOp || isTrials ? [lineBadge] : [],
    present_summary: isOp
      ? `Currently operating passenger revenue service on ${corridor} with standard AFC gates, escalators, and feeder bus connectivity.`
      : isTrials
        ? `Viaduct and station structure largely complete; ${corridor} signalling and train oscillation trial runs are currently active.`
        : isPlanned
          ? `Proposed station alignment in DPR appraisal stage along ${corridor}.`
          : `Active civil station construction underway along ${corridor} (diaphragm walls, concourse slabs, or elevated pier arms).`,
    present_facilities: isOp
      ? ['AFC Concourse & Escalators', 'Feeder Bus / Auto Access']
      : isTrials
        ? ['Completed Viaduct Deck', 'Testing & Trial Operations']
        : ['Active Construction Barricading', 'Utility Diversion'],
    future_status: status,
    future_lines: [lineBadge],
    future_summary: isOp
      ? `Continues as a core ${corridor} rapid transit stop with upgraded last-mile feeder integration and smart-card interoperability.`
      : `Will open for driverless CBTC metro service on ${corridor}, cutting cross-city travel times with barrier-free platform screen doors.`,
    future_target: isOp ? 'Operational' : isTrials ? '2026-Q4' : isPlanned ? '2031 (Proposed)' : '2027–2028',
    interchanges: [`MTC Bus Feeder`, `${corridor} Network`],
  };
}
