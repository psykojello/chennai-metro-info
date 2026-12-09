import { useCallback, useEffect, useMemo, useState } from 'react';
import { DetailDrawer } from './components/DetailDrawer';
import {
  FilterBar,
  type CorridorPillOption,
  type QuickJumpOption,
  type StationSearchOption,
} from './components/FilterBar';
import { MapCanvas } from './components/MapCanvas';
import { MetroSchematic } from './components/MetroSchematic';
import type {
  CorridorFeatureProperties,
  CorridorGeoJSON,
  FilterState,
  Hotspot,
  InfraStatus,
  MapViewMode,
  NewsArticle,
  SelectedItem,
  StationsMap,
  StretchesMap,
} from './types/infra';
import { resolveStationInfo } from './utils/stationLookup';
import { computeMetroRoute } from './utils/routePlanner';
import { assetUrl } from './utils/assetUrl';

export function App() {
  const [geojson, setGeojson] = useState<CorridorGeoJSON | null>(null);
  const [stretches, setStretches] = useState<StretchesMap>({});
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [stations, setStations] = useState<StationsMap>({});
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [selected, setSelected] = useState<SelectedItem>(null);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'overview' | 'news'>(
    'overview'
  );
  const [viewMode, setViewMode] = useState<MapViewMode>('geographic');
  const [routeOrigin, setRouteOrigin] = useState<string>('');
  const [routeDest, setRouteDest] = useState<string>('');
  const [loadError, setLoadError] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    agency: 'CMRL',
    statuses: ['operational', 'trials', 'under_construction', 'planned'],
    alignments: ['elevated', 'underground'],
    corridorFocus: null,
  });

  const [flyToTarget, setFlyToTarget] = useState<{
    coordinates: [number, number];
    zoom: number;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadAllData() {
      try {
        const [geoRes, stretchRes, hotspotRes, stationRes, newsRes] =
          await Promise.all([
            fetch(assetUrl('/data/corridors.geojson')),
            fetch(assetUrl('/data/stretches.json')),
            fetch(assetUrl('/data/hotspots.json')),
            fetch(assetUrl('/data/stations.json')),
            fetch(assetUrl('/data/news.json')),
          ]);

        if (
          !geoRes.ok ||
          !stretchRes.ok ||
          !hotspotRes.ok ||
          !stationRes.ok ||
          !newsRes.ok
        ) {
          throw new Error('Failed to load civic infrastructure datasets.');
        }

        const [geoData, stretchData, hotspotData, stationData, newsData] =
          (await Promise.all([
            geoRes.json(),
            stretchRes.json(),
            hotspotRes.json(),
            stationRes.json(),
            newsRes.json(),
          ])) as [
            CorridorGeoJSON,
            StretchesMap,
            Hotspot[],
            StationsMap,
            NewsArticle[],
          ];

        if (!active) return;
        setGeojson(geoData);
        setStretches(stretchData);
        setHotspots(hotspotData);
        setStations(stationData);
        setNews(newsData);
      } catch (err) {
        if (!active) return;
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load map datasets.'
        );
      }
    }

    loadAllData();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!geojson) {
      return { linesCount: 0, stationsCount: 0, hotspotsCount: hotspots.length };
    }
    let linesCount = 0;
    let stationsCount = 0;
    for (const f of geojson.features) {
      if (f.geometry.type === 'LineString') linesCount++;
      else if (f.geometry.type === 'Point') stationsCount++;
    }
    return { linesCount, stationsCount, hotspotsCount: hotspots.length };
  }, [geojson, hotspots.length]);

  const stationOptions = useMemo<StationSearchOption[]>(() => {
    if (!geojson) return [];
    const seen = new Set<string>();
    const out: StationSearchOption[] = [];
    for (const f of geojson.features) {
      if (f.geometry.type !== 'Point') continue;
      const key = f.properties.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name: f.properties.name,
        corridor: f.properties.corridor,
        color: f.properties.color,
        status: f.properties.status,
        coordinates: f.geometry.coordinates,
      });
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }, [geojson]);

  const handleSelectStretch = useCallback(
    (
      packageId: string,
      featureProps?: CorridorFeatureProperties,
      openNewsTab = false
    ) => {
      setDrawerInitialTab(openNewsTab ? 'news' : 'overview');
      const stretch = stretches[packageId];
      if (stretch) {
        setSelected({ kind: 'stretch', stretch, feature: featureProps });
        return;
      }

      if (featureProps) {
        setSelected({
          kind: 'stretch',
          feature: featureProps,
          stretch: {
            package_id: packageId,
            name: featureProps.name,
            corridor: featureProps.corridor,
            agency: featureProps.agency,
            contractor: 'Chennai Metro Rail Limited (CMRL)',
            length_km: 1.0,
            stations: [],
            progress: {
              overall_pct: featureProps.status === 'operational' ? 100 : 50,
              civil_pct: featureProps.status === 'operational' ? 100 : 55,
              tunneling_pct: 0,
              systems_pct: featureProps.status === 'operational' ? 100 : 25,
            },
            target_completion:
              featureProps.status === 'operational' ? 'Operational' : '2028',
            latest_milestone: {
              date: '2026-12-01',
              summary: `Alignment synced from OpenStreetMap (${featureProps.status.replace('_', ' ')}).`,
            },
            source_url: 'https://chennaimetrorail.org',
          },
        });
      }
    },
    [stretches]
  );

  const handleSelectGeoStation = useCallback(
    (props: CorridorFeatureProperties, coordinates: [number, number]) => {
      const station = resolveStationInfo(props.name, stations, geojson, {
        corridor: props.corridor,
        status: props.status,
        coordinates,
        color: props.color,
      });
      setSelected({ kind: 'station', station });
    },
    [stations, geojson]
  );

  const handleSelectStationByName = useCallback(
    (name: string, lines?: string[], status?: InfraStatus) => {
      const station = resolveStationInfo(name, stations, geojson, {
        corridor: lines?.[0],
        status,
      });
      setSelected({ kind: 'station', station });
    },
    [stations, geojson]
  );

  const handleSelectStationOption = useCallback(
    (opt: StationSearchOption) => {
      setFilters((prev) => ({
        ...prev,
        corridorFocus: null,
        agency: prev.agency === 'TN_HIGHWAYS' || prev.agency === 'HOTSPOTS' ? 'CMRL' : prev.agency,
      }));
      setFlyToTarget({
        coordinates: opt.coordinates,
        zoom: 14.8,
        nonce: Date.now(),
      });
      const station = resolveStationInfo(opt.name, stations, geojson, {
        corridor: opt.corridor,
        status: opt.status,
        coordinates: opt.coordinates,
        color: opt.color,
      });
      setSelected({ kind: 'station', station });
    },
    [stations, geojson]
  );

  const handleSelectHotspot = useCallback((hotspot: Hotspot) => {
    setSelected({ kind: 'hotspot', hotspot });
    setFlyToTarget({
      coordinates: hotspot.coordinates,
      zoom: 15.2,
      nonce: Date.now(),
    });
  }, []);

  const handleOpenHotspotById = useCallback(
    (hotspotId: string) => {
      const match = hotspots.find((h) => h.id === hotspotId);
      if (match) {
        handleSelectHotspot(match);
      }
    },
    [hotspots, handleSelectHotspot]
  );

  const handleQuickJump = useCallback(
    (option: QuickJumpOption) => {
      setFlyToTarget({
        coordinates: option.coordinates,
        zoom: option.zoom,
        nonce: Date.now(),
      });

      if (option.hotspotId) {
        const match = hotspots.find((h) => h.id === option.hotspotId);
        if (match) {
          setSelected({ kind: 'hotspot', hotspot: match });
        }
      } else if (option.packageId && stretches[option.packageId]) {
        setDrawerInitialTab('overview');
        setSelected({
          kind: 'stretch',
          stretch: stretches[option.packageId],
        });
      }
    },
    [hotspots, stretches]
  );

  const handleSelectCorridorPill = useCallback(
    (pill: CorridorPillOption) => {
      setFilters((prev) => ({
        ...prev,
        agency:
          pill.corridor === 'Anna Salai Arterial Flyover'
            ? 'ALL'
            : prev.agency === 'HOTSPOTS'
              ? 'CMRL'
              : prev.agency,
        corridorFocus: prev.corridorFocus === pill.corridor ? null : pill.corridor,
      }));

      if (pill.corridor && pill.packageId && stretches[pill.packageId]) {
        setDrawerInitialTab('news');
        setSelected({
          kind: 'stretch',
          stretch: stretches[pill.packageId],
          feature: {
            package_id: pill.packageId,
            name: stretches[pill.packageId].name,
            corridor: pill.corridor,
            agency: stretches[pill.packageId].agency,
            status: 'under_construction',
            color: pill.color,
          },
        });
      } else if (!pill.corridor) {
        setFilters((prev) => ({ ...prev, corridorFocus: null }));
      }
    },
    [stretches]
  );

  const todayRoute = useMemo(() => {
    if (!routeOrigin || !routeDest || routeOrigin === routeDest) return null;
    return computeMetroRoute(routeOrigin, routeDest, 'today');
  }, [routeOrigin, routeDest]);

  const futureRoute = useMemo(() => {
    if (!routeOrigin || !routeDest || routeOrigin === routeDest) return null;
    return computeMetroRoute(routeOrigin, routeDest, 'future');
  }, [routeOrigin, routeDest]);

  const plannedRouteCoords = useMemo<[number, number][]>(() => {
    if (!futureRoute?.reachable || !geojson) return [];
    const coordMap = new Map<string, [number, number]>();
    for (const f of geojson.features) {
      if (f.geometry.type !== 'Point') continue;
      const norm = f.properties.name
        .toLowerCase()
        .replace(/\s+metro$/, '')
        .replace(/\s+junction$/, '')
        .trim();
      if (!coordMap.has(norm)) {
        coordMap.set(norm, f.geometry.coordinates);
      }
      coordMap.set(f.properties.name.toLowerCase().trim(), f.geometry.coordinates);
    }

    const coords: [number, number][] = [];
    for (const st of futureRoute.allStations) {
      const low = st.toLowerCase().trim();
      const short = low.replace(/\s+junction$/, '').trim();
      const pt = coordMap.get(low) ?? coordMap.get(short);
      if (pt) coords.push(pt);
    }
    return coords;
  }, [futureRoute, geojson]);

  const drawerOpen = selected !== null;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      {viewMode === 'geographic' ? (
        <MapCanvas
          geojson={geojson}
          stretches={stretches}
          hotspots={hotspots}
          filters={filters}
          plannedRouteCoords={plannedRouteCoords}
          selectedHotspotId={
            selected?.kind === 'hotspot' ? selected.hotspot.id : null
          }
          selectedPackageId={
            selected?.kind === 'stretch' ? selected.stretch.package_id : null
          }
          selectedStationName={
            selected?.kind === 'station' ? selected.station.name : null
          }
          flyToTarget={flyToTarget}
          onSelectStretch={(pkgId, props) => handleSelectStretch(pkgId, props, false)}
          onSelectStation={handleSelectGeoStation}
          onSelectHotspot={handleSelectHotspot}
        />
      ) : (
        <MetroSchematic
          filters={filters}
          hotspots={hotspots}
          selectedCorridor={
            selected?.kind === 'stretch' ? selected.stretch.corridor : null
          }
          selectedStationName={
            selected?.kind === 'station' ? selected.station.name : null
          }
          highlightedRouteStations={futureRoute?.allStations ?? []}
          drawerOpen={drawerOpen}
          onSelectLine={(_corridor, packageId) =>
            handleSelectStretch(packageId, undefined, false)
          }
          onSelectStation={(name, lines, status) =>
            handleSelectStationByName(name, lines, status)
          }
          onSelectHotspot={handleSelectHotspot}
        />
      )}

      <FilterBar
        filters={filters}
        viewMode={viewMode}
        stationOptions={stationOptions}
        routeOrigin={routeOrigin}
        routeDest={routeDest}
        todayRoute={todayRoute}
        futureRoute={futureRoute}
        onChangeRouteOrigin={setRouteOrigin}
        onChangeRouteDest={setRouteDest}
        onSwapRoute={() => {
          setRouteOrigin(routeDest);
          setRouteDest(routeOrigin);
        }}
        onClearRoute={() => {
          setRouteOrigin('');
          setRouteDest('');
        }}
        onChangeViewMode={setViewMode}
        onChangeFilters={setFilters}
        onQuickJump={handleQuickJump}
        onSelectCorridorPill={handleSelectCorridorPill}
        onSelectStationOption={handleSelectStationOption}
        hotspots={hotspots}
        stats={stats}
      />

      <DetailDrawer
        selected={selected}
        news={news}
        initialTab={drawerInitialTab}
        onClose={() => setSelected(null)}
        onSelectStationByName={(name) => handleSelectStationByName(name)}
        onOpenHotspotById={handleOpenHotspotById}
      />

      {loadError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 rounded-xl border border-rose-500/40 bg-rose-950/90 px-4 py-2.5 text-xs font-medium text-rose-200 shadow-xl backdrop-blur-md"
        >
          {loadError}
        </div>
      )}
    </main>
  );
}

export default App;
