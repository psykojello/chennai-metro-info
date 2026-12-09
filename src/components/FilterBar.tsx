import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  ChevronDown,
  Clock,
  Filter,
  GitBranch,
  Layers,
  Map as MapIcon,
  MapPin,
  Navigation,
  Newspaper,
  Search,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import type {
  AgencyFilter,
  AlignmentType,
  FilterState,
  Hotspot,
  InfraStatus,
  MapViewMode,
} from '../types/infra';
import {
  ALL_PLANNER_STATIONS,
  type PlannedRoute,
} from '../utils/routePlanner';

export interface QuickJumpOption {
  id: string;
  label: string;
  coordinates: [number, number];
  zoom: number;
  hotspotId?: string;
  packageId?: string;
}

export const QUICK_JUMP_OPTIONS: QuickJumpOption[] = [
  {
    id: 'nandanam-signal',
    label: 'Nandanam Signal (4-Layer)',
    coordinates: [80.2396, 13.0319],
    zoom: 15.2,
    hotspotId: 'nandanam-signal',
  },
  {
    id: 'vadapalani',
    label: 'Vadapalani Cross-Over',
    coordinates: [80.2121, 13.0509],
    zoom: 15.0,
    hotspotId: 'vadapalani-junction',
  },
  {
    id: 'thirumayilai',
    label: 'Thirumayilai Interchange',
    coordinates: [80.2676, 13.0368],
    zoom: 15.0,
    hotspotId: 'thirumayilai-interchange',
  },
  {
    id: 'porur',
    label: 'Porur Double-Decker',
    coordinates: [80.1568, 13.0359],
    zoom: 14.8,
    hotspotId: 'porur-junction',
  },
  {
    id: 'poonamallee',
    label: 'Poonamallee (Trial Runs)',
    coordinates: [80.095, 13.0472],
    zoom: 14.2,
    packageId: 'C4-ECV-01',
  },
];

export interface CorridorPillOption {
  corridor: string | null;
  label: string;
  color: string;
  packageId?: string;
}

export const CORRIDOR_PILLS: CorridorPillOption[] = [
  { corridor: null, label: 'All Lines', color: '#94A3B8' },
  {
    corridor: 'Corridor 1 (Blue Line)',
    label: 'Blue 1',
    color: '#2563EB',
    packageId: 'C1-OP-01',
  },
  {
    corridor: 'Corridor 2 (Green Line)',
    label: 'Green 2',
    color: '#16A34A',
    packageId: 'C2-OP-01',
  },
  {
    corridor: 'Corridor 3 (Purple Line)',
    label: 'Purple 3',
    color: '#9333EA',
    packageId: 'C3-UG-01',
  },
  {
    corridor: 'Corridor 4 (Yellow Line)',
    label: 'Yellow 4',
    color: '#EAB308',
    packageId: 'C4-ECV-01',
  },
  {
    corridor: 'Corridor 5 (Red Line)',
    label: 'Red 5',
    color: '#DC2626',
    packageId: 'C5-ECV-01',
  },
  {
    corridor: 'Anna Salai Arterial Flyover',
    label: 'Flyover',
    color: '#F97316',
    packageId: 'SH-ANNA-FLYOVER',
  },
];

export interface StationSearchOption {
  name: string;
  corridor: string;
  color: string;
  status: InfraStatus;
  coordinates: [number, number];
}

const ROUTE_PRESETS: { label: string; from: string; to: string }[] = [
  { label: 'Anna Nagar → Taramani', from: 'Anna Nagar East', to: 'Taramani' },
  { label: 'Poonamallee → Thirumayilai', from: 'Poonamallee Bypass', to: 'Thirumayilai' },
  { label: 'Porur → Airport', from: 'Porur Junction', to: 'Chennai International Airport' },
  { label: 'Madhavaram → Sholinganallur', from: 'Madhavaram Milk Colony', to: 'Sholinganallur' },
];

interface FilterBarProps {
  filters: FilterState;
  viewMode: MapViewMode;
  stationOptions: StationSearchOption[];
  routeOrigin: string;
  routeDest: string;
  todayRoute: PlannedRoute | null;
  futureRoute: PlannedRoute | null;
  onChangeRouteOrigin: (station: string) => void;
  onChangeRouteDest: (station: string) => void;
  onSwapRoute: () => void;
  onClearRoute: () => void;
  onChangeViewMode: (mode: MapViewMode) => void;
  onChangeFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onQuickJump: (option: QuickJumpOption) => void;
  onSelectCorridorPill: (option: CorridorPillOption) => void;
  onSelectStationOption: (station: StationSearchOption) => void;
  hotspots: Hotspot[];
  stats: {
    linesCount: number;
    stationsCount: number;
    hotspotsCount: number;
  };
}

const AGENCY_PILLS: { value: AgencyFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'CMRL', label: 'CMRL Metro' },
  { value: 'TN_HIGHWAYS', label: 'TN Highways Flyovers' },
  { value: 'HOTSPOTS', label: 'Multi-Agency Hotspots' },
];

const STATUS_OPTIONS: { value: InfraStatus; label: string; dotClass: string }[] = [
  { value: 'operational', label: 'Operational', dotClass: 'bg-emerald-400' },
  { value: 'trials', label: 'Trials', dotClass: 'bg-cyan-400' },
  { value: 'under_construction', label: 'Under Construction', dotClass: 'bg-amber-400' },
  { value: 'planned', label: 'Planned', dotClass: 'bg-slate-400' },
];

const ALIGNMENT_OPTIONS: { value: AlignmentType; label: string }[] = [
  { value: 'elevated', label: 'Elevated' },
  { value: 'underground', label: 'Underground' },
];

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  viewMode,
  stationOptions,
  routeOrigin,
  routeDest,
  todayRoute,
  futureRoute,
  onChangeRouteOrigin,
  onChangeRouteDest,
  onSwapRoute,
  onClearRoute,
  onChangeViewMode,
  onChangeFilters,
  onQuickJump,
  onSelectCorridorPill,
  onSelectStationOption,
  stats,
}) => {
  const [panelTab, setPanelTab] = useState<'explore' | 'planner'>('explore');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedJump, setSelectedJump] = useState('');
  const [stationQuery, setStationQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const matchingStations = useMemo(() => {
    const q = stationQuery.trim().toLowerCase();
    if (!q) return [];
    return stationOptions
      .filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.corridor.toLowerCase().includes(q)
      )
      .slice(0, 7);
  }, [stationQuery, stationOptions]);

  const toggleStatus = (status: InfraStatus) => {
    onChangeFilters((prev) => {
      const exists = prev.statuses.includes(status);
      const next = exists
        ? prev.statuses.filter((s) => s !== status)
        : [...prev.statuses, status];
      return { ...prev, statuses: next.length > 0 ? next : [status] };
    });
  };

  const toggleAlignment = (alignment: AlignmentType) => {
    onChangeFilters((prev) => {
      const exists = prev.alignments.includes(alignment);
      const next = exists
        ? prev.alignments.filter((a) => a !== alignment)
        : [...prev.alignments, alignment];
      return { ...prev, alignments: next.length > 0 ? next : [alignment] };
    });
  };

  const handleJumpChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedJump(val);
    const option = QUICK_JUMP_OPTIONS.find((opt) => opt.id === val);
    if (option) {
      onQuickJump(option);
      setMobileOpen(false);
    }
  };

  const viewSwitcher = (
    <div
      role="group"
      aria-label="Map display mode"
      className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-700/80 shrink-0"
    >
      <button
        type="button"
        onClick={() => onChangeViewMode('geographic')}
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
          viewMode === 'geographic'
            ? 'bg-sky-500 text-slate-950 shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <MapIcon className="h-3 w-3" />
        Geo
      </button>
      <button
        type="button"
        onClick={() => onChangeViewMode('schematic')}
        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
          viewMode === 'schematic'
            ? 'bg-sky-500 text-slate-950 shadow-sm'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <GitBranch className="h-3 w-3" />
        Metro Map
      </button>
    </div>
  );

  const panelModeTabs = (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900/90 p-1 border border-slate-800">
      <button
        type="button"
        onClick={() => setPanelTab('explore')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-[11px] font-semibold transition-colors ${
          panelTab === 'explore'
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Layers className="h-3 w-3 text-sky-400" />
        Explore &amp; News
      </button>
      <button
        type="button"
        onClick={() => setPanelTab('planner')}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1 text-[11px] font-semibold transition-colors ${
          panelTab === 'planner'
            ? 'bg-slate-800 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <Navigation className="h-3 w-3 text-emerald-400" />
        Now vs Future Trip
      </button>
    </div>
  );

  const plannerContent = (
    <div className="space-y-3">
      {/* Presets */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Popular Commute Comparisons
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ROUTE_PRESETS.map((preset) => {
            const active =
              routeOrigin === preset.from && routeDest === preset.to;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onChangeRouteOrigin(preset.from);
                  onChangeRouteDest(preset.to);
                }}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium border transition-colors ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-200 border-emerald-500/50'
                    : 'bg-slate-900/80 text-slate-300 border-slate-700/70 hover:border-slate-500'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* From / To Station Selectors */}
      <div className="flex items-center gap-2">
        <div className="flex-1 space-y-1.5">
          <select
            aria-label="Origin station"
            value={routeOrigin}
            onChange={(e) => onChangeRouteOrigin(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">From station…</option>
            {ALL_PLANNER_STATIONS.map((st) => (
              <option key={`from-${st}`} value={st}>
                {st}
              </option>
            ))}
          </select>
          <select
            aria-label="Destination station"
            value={routeDest}
            onChange={(e) => onChangeRouteDest(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            <option value="">To station…</option>
            {ALL_PLANNER_STATIONS.map((st) => (
              <option key={`to-${st}`} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSwapRoute}
            aria-label="Swap origin and destination"
            className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
          {(routeOrigin || routeDest) && (
            <button
              type="button"
              onClick={onClearRoute}
              aria-label="Clear planned route"
              className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Comparison Results: Today vs Future */}
      {routeOrigin && routeDest && routeOrigin !== routeDest && (
        <div className="space-y-2 pt-1 border-t border-slate-800/80">
          {/* Today */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-sky-300">
                <Clock className="h-3 w-3" />
                Today (2026)
              </span>
              {todayRoute?.reachable ? (
                <span className="font-mono font-semibold text-slate-200">
                  ~{todayRoute.estimatedMinutes} min · {todayRoute.totalStops} stops ·{' '}
                  {todayRoute.transfers} transfer{todayRoute.transfers === 1 ? '' : 's'}
                </span>
              ) : (
                <span className="text-amber-300 font-medium">
                  No full Metro path yet
                </span>
              )}
            </div>
            {todayRoute?.reachable ? (
              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                {todayRoute.legs.map((leg, i) => (
                  <React.Fragment key={`t-${leg.corridor}-${i}`}>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold border border-slate-700 bg-slate-950 text-slate-100"
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: leg.color }}
                      />
                      {leg.shortLabel} ({leg.stops.length - 1})
                    </span>
                    {i < todayRoute.legs.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-slate-500" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-snug">
                Requires road/bus feeder — one or both endpoints await Phase 2 opening.
              </p>
            )}
          </div>

          {/* Future Phase 2 */}
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                <Sparkles className="h-3 w-3" />
                Phase 2 Network (2028+)
              </span>
              {futureRoute?.reachable && (
                <span className="font-mono font-semibold text-emerald-100">
                  ~{futureRoute.estimatedMinutes} min · {futureRoute.totalStops} stops ·{' '}
                  {futureRoute.transfers} transfer{futureRoute.transfers === 1 ? '' : 's'}
                </span>
              )}
            </div>
            {futureRoute?.reachable && (
              <div className="flex flex-wrap items-center gap-1 text-[10px]">
                {futureRoute.legs.map((leg, i) => (
                  <React.Fragment key={`f-${leg.corridor}-${i}`}>
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold border border-emerald-500/30 bg-slate-950 text-slate-100">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: leg.color }}
                      />
                      {leg.shortLabel}: {leg.from} → {leg.to}
                    </span>
                    {i < futureRoute.legs.length - 1 && (
                      <ArrowRight className="h-3 w-3 text-emerald-400" />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  const controlsContent = (
    <div className="space-y-3">
      {/* Instant Station Finder */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={stationQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
            onChange={(e) => setStationQuery(e.target.value)}
            placeholder={`Search ${stationOptions.length} metro stations (e.g. Thiruvanmiyur, Perambur)…`}
            aria-label="Search metro stations"
            className="w-full rounded-lg border border-slate-700/80 bg-slate-900/90 py-1.5 pl-8 pr-7 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
          {stationQuery && (
            <button
              type="button"
              onClick={() => setStationQuery('')}
              aria-label="Clear station search"
              className="absolute right-2 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {searchFocused && matchingStations.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-40 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-700 bg-slate-950/95 p-1 shadow-2xl backdrop-blur-xl">
            {matchingStations.map((st) => (
              <button
                key={`${st.name}-${st.corridor}`}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelectStationOption(st);
                  setStationQuery('');
                  setSearchFocused(false);
                  setMobileOpen(false);
                }}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-slate-800/90 transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: st.color }}
                  />
                  <span className="font-semibold text-slate-100 truncate">
                    {st.name}
                  </span>
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">
                  {st.corridor.replace('Corridor ', 'Line ')}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Browse Line & News Strip */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Newspaper className="h-3 w-3 text-amber-400" />
          Select Line for Progress &amp; News
        </span>
        <div className="flex flex-wrap gap-1.5">
          {CORRIDOR_PILLS.map((pill) => {
            const active = filters.corridorFocus === pill.corridor;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => {
                  onSelectCorridorPill(pill);
                  if (pill.corridor) setMobileOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold transition-all border ${
                  active
                    ? 'bg-slate-100 text-slate-950 border-white shadow-sm'
                    : 'bg-slate-900/80 text-slate-200 border-slate-700/70 hover:border-slate-500 hover:bg-slate-800'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: pill.color }}
                />
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Agency Pills */}
      <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Layers className="h-3 w-3 text-sky-400" />
          Agency &amp; Layer Focus
        </span>
        <div className="flex flex-wrap gap-1.5">
          {AGENCY_PILLS.map((pill) => {
            const active = filters.agency === pill.value;
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() =>
                  onChangeFilters((prev) => ({ ...prev, agency: pill.value }))
                }
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-sky-500 text-slate-950 shadow-sm shadow-sky-500/30 font-semibold'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-white border border-slate-700/60'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status + Alignment Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/80">
        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Progress Status
          </span>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_OPTIONS.map((opt) => {
              const active = filters.statuses.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleStatus(opt.value)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors border ${
                    active
                      ? 'bg-slate-800 text-slate-100 border-slate-600'
                      : 'bg-slate-900/40 text-slate-500 border-slate-800/70 hover:text-slate-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? opt.dotClass : 'bg-slate-600'
                    }`}
                  />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Alignment Elevation
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ALIGNMENT_OPTIONS.map((opt) => {
              const active = filters.alignments.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => toggleAlignment(opt.value)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors border ${
                    active
                      ? 'bg-slate-800 text-slate-100 border-slate-600'
                      : 'bg-slate-900/40 text-slate-500 border-slate-800/70 hover:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Jump Dropdown */}
      <div className="pt-1 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
        <label
          htmlFor="quick-jump-select"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-300 shrink-0"
        >
          <MapPin className="h-3.5 w-3.5" />
          Jump to Junction
        </label>
        <div className="relative flex-1">
          <select
            id="quick-jump-select"
            value={selectedJump}
            onChange={handleJumpChange}
            className="w-full appearance-none rounded-lg border border-slate-700 bg-slate-900/95 px-3 py-1.5 pr-8 text-xs font-medium text-slate-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="" disabled>
              Select major interchange…
            </option>
            {QUICK_JUMP_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Floating Top-Left Glassmorphic Control Panel */}
      <div className="pointer-events-none fixed top-4 left-4 z-20 hidden sm:flex flex-col gap-2.5 max-w-[475px]">
        <div className="pointer-events-auto rounded-2xl border border-slate-700/70 bg-slate-950/82 p-4 backdrop-blur-xl shadow-2xl space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400">
                <TrainFront className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-tight text-white truncate">
                  Chennai Civic &amp; Metro Tracker
                </h1>
                <p className="text-[11px] text-slate-400 truncate">
                  {stats.linesCount} segments · {stats.stationsCount} stations ·{' '}
                  {stats.hotspotsCount} hotspots
                </p>
              </div>
            </div>

            {viewSwitcher}
          </div>

          {panelModeTabs}
          {panelTab === 'explore' ? controlsContent : plannerContent}
        </div>
      </div>

      {/* Mobile Compact Header + View Toggle + Filter Trigger */}
      <div className="fixed top-3 inset-x-3 z-20 sm:hidden flex items-center justify-between gap-2 rounded-xl border border-slate-700/80 bg-slate-950/90 px-2.5 py-2 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-1.5 min-w-0">
          <TrainFront className="h-4 w-4 text-sky-400 shrink-0" />
          <span className="text-xs font-bold text-white truncate">
            Chennai Metro
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {viewSwitcher}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-xs font-medium text-slate-100 border border-slate-700"
          >
            {mobileOpen ? (
              <X className="h-3.5 w-3.5" />
            ) : (
              <>
                <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" /> Menu
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Bottom Sheet Filter/Planner Drawer */}
      {mobileOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 sm:hidden max-h-[78vh] overflow-y-auto rounded-t-2xl border-t border-slate-700 bg-slate-950/95 p-4 backdrop-blur-xl shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <Filter className="h-3.5 w-3.5 text-sky-400" />
              Explore &amp; Trip Planner
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {panelModeTabs}
          {panelTab === 'explore' ? controlsContent : plannerContent}
        </div>
      )}
    </>
  );
};
