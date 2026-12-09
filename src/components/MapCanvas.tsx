import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import Map, {
  Layer,
  Marker,
  NavigationControl,
  Source,
  type LayerProps,
  type MapLayerMouseEvent,
  type MapRef,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import type {
  CorridorFeatureProperties,
  CorridorGeoJSON,
  FilterState,
  Hotspot,
  StretchesMap,
} from '../types/infra';

const CARTO_DARK_MATTER_STYLE =
  'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

interface FlyToTarget {
  coordinates: [number, number];
  zoom: number;
  nonce: number;
}

interface MapCanvasProps {
  geojson: CorridorGeoJSON | null;
  stretches: StretchesMap;
  hotspots: Hotspot[];
  filters: FilterState;
  plannedRouteCoords?: [number, number][];
  selectedHotspotId?: string | null;
  selectedPackageId?: string | null;
  selectedStationName?: string | null;
  flyToTarget: FlyToTarget | null;
  onSelectStretch: (packageId: string, featureProps: CorridorFeatureProperties) => void;
  onSelectStation: (featureProps: CorridorFeatureProperties, coordinates: [number, number]) => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
}

interface HoverTooltipState {
  x: number;
  y: number;
  title: string;
  subtitle: string;
  pct?: number;
  color: string;
}

const INTERACTIVE_LAYER_IDS = [
  'stations-circle',
  'corridors-operational',
  'corridors-trials',
  'corridors-uc-elevated',
  'corridors-uc-underground',
  'corridors-planned',
];

export const MapCanvas: React.FC<MapCanvasProps> = ({
  geojson,
  stretches,
  hotspots,
  filters,
  plannedRouteCoords,
  selectedHotspotId,
  selectedPackageId,
  selectedStationName,
  flyToTarget,
  onSelectStretch,
  onSelectStation,
  onSelectHotspot,
}) => {
  const mapRef = useRef<MapRef>(null);
  const [hoveredPackageId, setHoveredPackageId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<HoverTooltipState | null>(null);

  useEffect(() => {
    if (!flyToTarget || !mapRef.current) return;
    mapRef.current.flyTo({
      center: flyToTarget.coordinates,
      zoom: flyToTarget.zoom,
      duration: 1200,
      essential: true,
    });
  }, [flyToTarget]);

  const filteredGeojson = useMemo<CorridorGeoJSON | null>(() => {
    if (!geojson) return null;
    if (filters.agency === 'HOTSPOTS') {
      return { type: 'FeatureCollection', features: [] };
    }

    const features = geojson.features.filter((feature) => {
      const p = feature.properties;

      if (filters.corridorFocus && p.corridor !== filters.corridorFocus) {
        return false;
      }

      if (filters.agency === 'CMRL' && p.agency !== 'CMRL') return false;
      if (filters.agency === 'TN_HIGHWAYS' && p.agency !== 'TN_HIGHWAYS') {
        return false;
      }

      if (!filters.statuses.includes(p.status)) return false;

      if (feature.geometry.type === 'LineString') {
        const align = p.alignment_type ?? 'at_grade';
        if (align === 'elevated' && !filters.alignments.includes('elevated')) {
          return false;
        }
        if (
          align === 'underground' &&
          !filters.alignments.includes('underground')
        ) {
          return false;
        }
        if (
          align === 'at_grade' &&
          !filters.alignments.includes('elevated') &&
          !filters.alignments.includes('underground')
        ) {
          return false;
        }
      }

      return true;
    });

    return { type: 'FeatureCollection', features };
  }, [geojson, filters]);

  const plannedRouteGeojson = useMemo(() => {
    if (!plannedRouteCoords || plannedRouteCoords.length < 2) return null;
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          geometry: {
            type: 'LineString' as const,
            coordinates: plannedRouteCoords,
          },
          properties: {},
        },
      ],
    };
  }, [plannedRouteCoords]);

  const activeHighlightPackageId = hoveredPackageId ?? selectedPackageId ?? '';
  const drawerOpen = Boolean(
    selectedHotspotId || selectedPackageId || selectedStationName
  );

  // Layer specifications matching DESIGN_DOCUMENT.md
  const operationalLayer: LayerProps = {
    id: 'corridors-operational',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'operational'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 14, 5],
      'line-opacity': 0.95,
    },
  };

  const trialsGlowLayer: LayerProps = {
    id: 'corridors-trials-glow',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'trials'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#22D3EE',
      'line-width': 10,
      'line-opacity': 0.25,
      'line-blur': 4,
    },
  };

  const trialsLayer: LayerProps = {
    id: 'corridors-trials',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'trials'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 14, 5.5],
      'line-dasharray': [2, 1],
      'line-opacity': 0.98,
    },
  };

  const ucUndergroundGlowLayer: LayerProps = {
    id: 'corridors-uc-underground-glow',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'under_construction'],
      ['==', ['get', 'alignment_type'], 'underground'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 8, 14, 13],
      'line-opacity': 0.24,
      'line-blur': 4,
    },
  };

  const ucUndergroundLayer: LayerProps = {
    id: 'corridors-uc-underground',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'under_construction'],
      ['==', ['get', 'alignment_type'], 'underground'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 2.8, 14, 4.5],
      'line-dasharray': [1, 1.5],
      'line-opacity': 0.92,
    },
  };

  const ucElevatedLayer: LayerProps = {
    id: 'corridors-uc-elevated',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'under_construction'],
      ['!=', ['get', 'alignment_type'], 'underground'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 14, 5],
      'line-dasharray': [1, 1.5],
      'line-opacity': 0.95,
    },
  };

  const plannedLayer: LayerProps = {
    id: 'corridors-planned',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'status'], 'planned'],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': ['get', 'color'],
      'line-width': 2.5,
      'line-dasharray': [3, 2],
      'line-opacity': 0.6,
    },
  };

  const highlightLayer: LayerProps = {
    id: 'corridors-hover-highlight',
    type: 'line',
    filter: [
      'all',
      ['==', ['geometry-type'], 'LineString'],
      ['==', ['get', 'package_id'], activeHighlightPackageId],
    ],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#FFFFFF',
      'line-width': ['interpolate', ['linear'], ['zoom'], 10, 7, 14, 10],
      'line-opacity': 0.35,
    },
  };

  const stationsLayer: LayerProps = {
    id: 'stations-circle',
    type: 'circle',
    minzoom: 10.0,
    filter: ['==', ['geometry-type'], 'Point'],
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 10.0, 3.2, 14, 6.5],
      'circle-color': [
        'case',
        ['==', ['get', 'status'], 'operational'],
        '#020617',
        '#0f172a',
      ],
      'circle-stroke-width': [
        'case',
        ['==', ['get', 'status'], 'operational'],
        2.4,
        2.0,
      ],
      'circle-stroke-color': ['get', 'color'],
    },
  };

  const stationLabelsLayer: LayerProps = {
    id: 'stations-label',
    type: 'symbol',
    minzoom: 12.2,
    filter: ['==', ['geometry-type'], 'Point'],
    layout: {
      'text-field': ['get', 'name'],
      'text-size': 11,
      'text-offset': [0, 1.15],
      'text-anchor': 'top',
      'text-allow-overlap': false,
    },
    paint: {
      'text-color': '#E2E8F0',
      'text-halo-color': '#020617',
      'text-halo-width': 1.5,
    },
  };

  const handleMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature || !feature.properties) {
        setHoveredPackageId(null);
        setTooltip(null);
        return;
      }

      const props = feature.properties as unknown as CorridorFeatureProperties;
      const pkgId = props.package_id;
      const stretch = stretches[pkgId];
      const isStation = props.feature_type === 'station';

      setHoveredPackageId(isStation ? null : pkgId);
      setTooltip({
        x: event.point.x,
        y: event.point.y,
        title: isStation ? props.name : stretch?.name ?? props.name,
        subtitle: isStation
          ? `Station · ${props.corridor} (Click for Present & Future)`
          : stretch
            ? `${props.corridor} · ${pkgId}`
            : props.corridor,
        pct: isStation ? undefined : stretch?.progress.overall_pct,
        color: props.color || '#38BDF8',
      });
    },
    [stretches]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredPackageId(null);
    setTooltip(null);
  }, []);

  const handleClick = useCallback(
    (event: MapLayerMouseEvent) => {
      const feature = event.features?.[0];
      if (!feature || !feature.properties) return;
      const props = feature.properties as unknown as CorridorFeatureProperties;
      if (props.feature_type === 'station' && feature.geometry.type === 'Point') {
        const coords = feature.geometry.coordinates as [number, number];
        onSelectStation(props, coords);
        return;
      }
      if (props.package_id) {
        onSelectStretch(props.package_id, props);
      }
    },
    [onSelectStretch, onSelectStation]
  );

  return (
    <div className="relative h-full w-full bg-slate-950">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: 80.245,
          latitude: 13.045,
          zoom: 11.8,
        }}
        mapStyle={CARTO_DARK_MATTER_STYLE}
        interactiveLayerIds={INTERACTIVE_LAYER_IDS}
        cursor={tooltip ? 'pointer' : 'grab'}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        attributionControl={true}
      >
        <NavigationControl
          position="bottom-right"
          showCompass={false}
          style={
            drawerOpen
              ? { marginRight: '452px', transition: 'margin-right 200ms ease' }
              : { transition: 'margin-right 200ms ease' }
          }
        />

        {filteredGeojson && (
          <Source id="chennai-corridors" type="geojson" data={filteredGeojson}>
            <Layer {...highlightLayer} />
            <Layer {...plannedLayer} />
            <Layer {...ucUndergroundGlowLayer} />
            <Layer {...ucUndergroundLayer} />
            <Layer {...ucElevatedLayer} />
            <Layer {...trialsGlowLayer} />
            <Layer {...trialsLayer} />
            <Layer {...operationalLayer} />
            <Layer {...stationsLayer} />
            <Layer {...stationLabelsLayer} />
          </Source>
        )}

        {plannedRouteGeojson && (
          <Source id="planned-route" type="geojson" data={plannedRouteGeojson}>
            <Layer
              id="planned-route-glow"
              type="line"
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={{
                'line-color': '#34D399',
                'line-width': 12,
                'line-opacity': 0.35,
                'line-blur': 4,
              }}
            />
            <Layer
              id="planned-route-line"
              type="line"
              layout={{ 'line-cap': 'round', 'line-join': 'round' }}
              paint={{
                'line-color': '#F8FAFC',
                'line-width': 4.5,
                'line-opacity': 0.95,
              }}
            />
          </Source>
        )}

        {plannedRouteCoords && plannedRouteCoords.length >= 2 && (
          <>
            <Marker
              longitude={plannedRouteCoords[0][0]}
              latitude={plannedRouteCoords[0][1]}
              anchor="bottom"
            >
              <div className="rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-950 shadow-lg border border-white">
                START
              </div>
            </Marker>
            <Marker
              longitude={plannedRouteCoords[plannedRouteCoords.length - 1][0]}
              latitude={plannedRouteCoords[plannedRouteCoords.length - 1][1]}
              anchor="bottom"
            >
              <div className="rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-lg border border-white">
                END
              </div>
            </Marker>
          </>
        )}

        {/* Multi-Agency Overlap Junction Pulsing Pins (shown in All or Hotspots focus) */}
        {(filters.agency === 'ALL' || filters.agency === 'HOTSPOTS') &&
          hotspots.map((hotspot) => {
          const isSelected = selectedHotspotId === hotspot.id;
          return (
            <Marker
              key={hotspot.id}
              longitude={hotspot.coordinates[0]}
              latitude={hotspot.coordinates[1]}
              anchor="center"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                onSelectHotspot(hotspot);
              }}
            >
              <button
                type="button"
                aria-label={`Inspect hotspot: ${hotspot.name}`}
                className="group relative flex items-center justify-center focus:outline-none"
              >
                <span className="hotspot-pulse-ring absolute h-7 w-7 rounded-full bg-amber-500/70" />
                <span
                  className={`relative flex h-4 w-4 items-center justify-center rounded-full border-2 border-white shadow-lg transition-transform group-hover:scale-125 ${
                    isSelected ? 'bg-rose-500 scale-125' : 'bg-amber-500'
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </span>
                <span className="pointer-events-none absolute left-6 whitespace-nowrap rounded-md border border-amber-500/40 bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold text-amber-200 opacity-0 shadow-lg backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  {hotspot.name}
                </span>
              </button>
            </Marker>
          );
          })}
      </Map>

      {/* Compact Hover Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none fixed z-40 max-w-[290px] rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 py-2 backdrop-blur-md shadow-xl"
          style={{
            left: Math.min(tooltip.x + 14, window.innerWidth - 310),
            top: Math.max(tooltip.y - 12, 12),
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: tooltip.color }}
            />
            <p className="text-xs font-semibold text-white leading-snug truncate">
              {tooltip.title}
            </p>
          </div>
          <div className="mt-1 flex items-center justify-between gap-3 text-[11px]">
            <span className="text-slate-400 truncate">{tooltip.subtitle}</span>
            {tooltip.pct !== undefined && (
              <span className="shrink-0 font-mono font-semibold text-sky-300">
                {tooltip.pct}% Complete
              </span>
            )}
          </div>
        </div>
      )}

      {/* Bottom-Left Compact Legend */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-10 hidden md:flex items-center gap-4 rounded-xl border border-slate-800/80 bg-slate-950/80 px-3.5 py-2 text-[11px] text-slate-300 backdrop-blur-md shadow-lg">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 bg-blue-500 rounded-full" />
          Operational
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-b-2 border-dashed border-cyan-400" />
          Trials
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 border-b-2 border-dotted border-amber-400" />
          Under Construction
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/30" />
          Multi-Agency Hotspot
        </span>
      </div>
    </div>
  );
};
