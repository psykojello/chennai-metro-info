export type AgencyType = 'CMRL' | 'TN_HIGHWAYS' | 'GCC' | 'INDIAN_RAILWAYS';

export type AlignmentType = 'elevated' | 'underground' | 'at_grade';

export type InfraStatus =
  | 'operational'
  | 'trials'
  | 'under_construction'
  | 'planned';

export type MapViewMode = 'geographic' | 'schematic';

export interface CorridorFeatureProperties {
  osm_id?: string;
  package_id: string;
  feature_type?: 'station' | 'alignment';
  name: string;
  corridor: string;
  agency: AgencyType;
  alignment_type?: AlignmentType;
  status: InfraStatus;
  color: string;
}

export interface CorridorFeature {
  type: 'Feature';
  geometry:
    | {
        type: 'LineString';
        coordinates: [number, number][];
      }
    | {
        type: 'Point';
        coordinates: [number, number];
      };
  properties: CorridorFeatureProperties;
}

export interface CorridorGeoJSON {
  type: 'FeatureCollection';
  features: CorridorFeature[];
}

export interface StretchProgress {
  overall_pct: number;
  civil_pct: number;
  tunneling_pct: number;
  systems_pct: number;
}

export interface StretchMilestone {
  date: string;
  summary: string;
}

export interface StretchMetadata {
  package_id: string;
  name: string;
  corridor: string;
  agency: AgencyType;
  contractor: string;
  length_km: number;
  stations: string[];
  progress: StretchProgress;
  target_completion: string;
  latest_milestone: StretchMilestone;
  source_url: string;
}

export type StretchesMap = Record<string, StretchMetadata>;

export interface HotspotLayer {
  level: string;
  agency: string;
  title: string;
  status: string;
  engineering_note: string;
}

export interface HotspotVisuals {
  before_image: string;
  before_caption: string;
  after_image: string;
  after_caption: string;
}

export interface Hotspot {
  id: string;
  name: string;
  coordinates: [number, number];
  summary: string;
  agencies_involved: string[];
  layers: HotspotLayer[];
  visuals?: HotspotVisuals;
}

export interface StationLineBadge {
  corridor: string;
  shortLabel: string;
  color: string;
  status: InfraStatus;
}

export interface StationInfo {
  id: string;
  name: string;
  coordinates: [number, number];
  structural_type: 'elevated' | 'underground' | 'multi-level';
  depth_or_height: string;
  present_status: InfraStatus;
  present_lines: StationLineBadge[];
  present_summary: string;
  present_facilities: string[];
  future_status: InfraStatus;
  future_lines: StationLineBadge[];
  future_summary: string;
  future_target: string;
  interchanges: string[];
  hotspot_id?: string;
}

export type StationsMap = Record<string, StationInfo>;

export interface NewsLineTag {
  corridor: string;
  label: string;
  color: string;
}

export interface NewsArticle {
  id: string;
  corridor: string;
  package_id?: string;
  tag: string;
  headline: string;
  summary: string;
  date: string;
  source: string;
  url: string;
  image: string;
  lines_mentioned: NewsLineTag[];
}

export type AgencyFilter = 'ALL' | 'CMRL' | 'TN_HIGHWAYS' | 'HOTSPOTS';

export interface FilterState {
  agency: AgencyFilter;
  statuses: InfraStatus[];
  alignments: AlignmentType[];
  corridorFocus: string | null;
}

export type SelectedItem =
  | { kind: 'stretch'; stretch: StretchMetadata; feature?: CorridorFeatureProperties }
  | { kind: 'hotspot'; hotspot: Hotspot }
  | { kind: 'station'; station: StationInfo }
  | null;
