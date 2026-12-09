import React, { useRef, useState } from 'react';
import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import type { FilterState, Hotspot, InfraStatus } from '../types/infra';

interface SchematicStation {
  name: string;
  x: number;
  y: number;
  labelPos: 'top' | 'bottom' | 'left' | 'right' | 'tr' | 'bl';
  lines: string[];
  status: InfraStatus;
  interchange?: boolean;
  hotspotId?: string;
}

interface SchematicLine {
  id: string;
  corridor: string;
  packageId: string;
  label: string;
  color: string;
  status: InfraStatus;
  alignment: 'elevated' | 'underground';
  agency: 'CMRL' | 'TN_HIGHWAYS';
  path: string;
  dashed?: string;
  glow?: boolean;
}

const SCHEMATIC_LINES: SchematicLine[] = [
  {
    id: 'blue-line',
    corridor: 'Corridor 1 (Blue Line)',
    packageId: 'C1-OP-01',
    label: 'Line 1 Blue',
    color: '#2563EB',
    status: 'operational',
    alignment: 'underground',
    agency: 'CMRL',
    path: 'M 1060 55 L 1060 325 L 950 385 L 905 460 L 760 605 L 540 825 L 360 1005',
  },
  {
    id: 'green-line',
    corridor: 'Corridor 2 (Green Line)',
    packageId: 'C2-OP-01',
    label: 'Line 2 Green',
    color: '#16A34A',
    status: 'operational',
    alignment: 'elevated',
    agency: 'CMRL',
    path: 'M 950 385 L 495 385 L 420 460 L 420 605 L 540 825 L 540 910',
  },
  {
    id: 'purple-line-ug',
    corridor: 'Corridor 3 (Purple Line)',
    packageId: 'C3-UG-01',
    label: 'Line 3 Purple (Underground)',
    color: '#9333EA',
    status: 'under_construction',
    alignment: 'underground',
    agency: 'CMRL',
    dashed: '10 6',
    glow: true,
    path: 'M 790 65 L 790 250 L 735 385 L 820 430 L 905 460 L 1010 515 L 1075 605 L 1075 765',
  },
  {
    id: 'purple-line-omr',
    corridor: 'Corridor 3 (Purple Line)',
    packageId: 'C3-ECV-01',
    label: 'Line 3 Purple (OMR Elevated)',
    color: '#9333EA',
    status: 'under_construction',
    alignment: 'elevated',
    agency: 'CMRL',
    dashed: '10 6',
    path: 'M 1075 765 L 1075 1120',
  },
  {
    id: 'yellow-line-trials',
    corridor: 'Corridor 4 (Yellow Line)',
    packageId: 'C4-ECV-01',
    label: 'Line 4 Yellow (Trials)',
    color: '#EAB308',
    status: 'trials',
    alignment: 'elevated',
    agency: 'CMRL',
    dashed: '12 5',
    glow: true,
    path: 'M 65 605 L 250 605',
  },
  {
    id: 'yellow-line-main',
    corridor: 'Corridor 4 (Yellow Line)',
    packageId: 'C4-UG-02',
    label: 'Line 4 Yellow',
    color: '#EAB308',
    status: 'under_construction',
    alignment: 'underground',
    agency: 'CMRL',
    dashed: '8 6',
    path: 'M 250 605 L 1225 605',
  },
  {
    id: 'red-line',
    corridor: 'Corridor 5 (Red Line)',
    packageId: 'C5-ECV-01',
    label: 'Line 5 Red',
    color: '#DC2626',
    status: 'under_construction',
    alignment: 'elevated',
    agency: 'CMRL',
    dashed: '9 6',
    path: 'M 790 65 L 615 115 L 495 215 L 495 385 L 420 460 L 250 605 L 340 715 L 450 785 L 540 825 L 540 910 L 620 960 L 820 960 L 1075 960',
  },
  {
    id: 'anna-flyover',
    corridor: 'Anna Salai Arterial Flyover',
    packageId: 'SH-ANNA-FLYOVER',
    label: 'Anna Salai Flyover',
    color: '#F97316',
    status: 'under_construction',
    alignment: 'elevated',
    agency: 'TN_HIGHWAYS',
    dashed: '10 4',
    path: 'M 818 562 L 768 612 L 708 672',
  },
];

// Complete CMRL Phase 1 & Phase 2 stations arranged on the octilinear canvas
const SCHEMATIC_STATIONS: SchematicStation[] = [
  // BLUE LINE (Corridor 1 - Operational)
  { name: 'Wimco Nagar Depot', x: 1060, y: 55, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Wimco Nagar', x: 1060, y: 85, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Thiruvottriyur', x: 1060, y: 115, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Thiruvottriyur Theradi', x: 1060, y: 145, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Kaladipet', x: 1060, y: 175, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Tollgate', x: 1060, y: 205, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'New Washermanpet', x: 1060, y: 235, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Tondiarpet', x: 1060, y: 265, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Washermanpet', x: 1060, y: 295, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'High Court', x: 1060, y: 325, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Central Metro', x: 950, y: 385, labelPos: 'tr', lines: ['Corridor 1 (Blue Line)', 'Corridor 2 (Green Line)'], status: 'operational', interchange: true },
  { name: 'Government Estate', x: 932, y: 415, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'LIC', x: 918, y: 438, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Thousand Lights', x: 905, y: 460, labelPos: 'right', lines: ['Corridor 1 (Blue Line)', 'Corridor 3 (Purple Line)'], status: 'operational', interchange: true },
  { name: 'AG-DMS', x: 855, y: 510, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Teynampet', x: 808, y: 557, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Nandanam', x: 760, y: 605, labelPos: 'bl', lines: ['Corridor 1 (Blue Line)', 'Corridor 4 (Yellow Line)'], status: 'operational', interchange: true, hotspotId: 'nandanam-signal' },
  { name: 'Saidapet', x: 700, y: 665, labelPos: 'right', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Little Mount', x: 650, y: 715, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Guindy', x: 595, y: 770, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Alandur', x: 540, y: 825, labelPos: 'right', lines: ['Corridor 1 (Blue Line)', 'Corridor 2 (Green Line)', 'Corridor 5 (Red Line)'], status: 'operational', interchange: true },
  { name: 'Nanganallur Road', x: 480, y: 885, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Meenambakkam', x: 420, y: 945, labelPos: 'left', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },
  { name: 'Chennai International Airport', x: 360, y: 1005, labelPos: 'bottom', lines: ['Corridor 1 (Blue Line)'], status: 'operational' },

  // GREEN LINE (Corridor 2 - Operational)
  { name: 'Egmore', x: 880, y: 385, labelPos: 'top', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Nehru Park', x: 810, y: 385, labelPos: 'bottom', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Kilpauk', x: 735, y: 385, labelPos: 'top', lines: ['Corridor 2 (Green Line)', 'Corridor 3 (Purple Line)'], status: 'operational', interchange: true },
  { name: "Pachaiyappa's College", x: 675, y: 385, labelPos: 'bottom', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Shenoy Nagar', x: 615, y: 385, labelPos: 'top', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Anna Nagar East', x: 555, y: 385, labelPos: 'bottom', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Thirumangalam', x: 495, y: 385, labelPos: 'top', lines: ['Corridor 2 (Green Line)', 'Corridor 5 (Red Line)'], status: 'operational', interchange: true },
  { name: 'Koyambedu', x: 420, y: 460, labelPos: 'left', lines: ['Corridor 2 (Green Line)', 'Corridor 5 (Red Line)'], status: 'operational', interchange: true },
  { name: 'CMBT', x: 420, y: 505, labelPos: 'right', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Arumbakkam', x: 420, y: 550, labelPos: 'left', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Vadapalani', x: 420, y: 605, labelPos: 'tr', lines: ['Corridor 2 (Green Line)', 'Corridor 4 (Yellow Line)'], status: 'operational', interchange: true, hotspotId: 'vadapalani-junction' },
  { name: 'Ashok Nagar', x: 462, y: 680, labelPos: 'right', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'Ekkattuthangal', x: 500, y: 750, labelPos: 'left', lines: ['Corridor 2 (Green Line)'], status: 'operational' },
  { name: 'St. Thomas Mount Metro', x: 540, y: 910, labelPos: 'left', lines: ['Corridor 2 (Green Line)', 'Corridor 5 (Red Line)'], status: 'operational', interchange: true },

  // PURPLE LINE (Corridor 3 - Complete Future Stops: Madhavaram -> SIPCOT 2)
  { name: 'Madhavaram Milk Colony', x: 790, y: 65, labelPos: 'top', lines: ['Corridor 3 (Purple Line)', 'Corridor 5 (Red Line)'], status: 'under_construction', interchange: true },
  { name: 'Thapalpetti', x: 790, y: 95, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Moolakadai', x: 790, y: 125, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Sembiyam', x: 790, y: 155, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Perambur', x: 790, y: 185, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Ayanavaram', x: 790, y: 215, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Otteri', x: 790, y: 245, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Purasaiwakkam', x: 765, y: 310, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Chetpet', x: 785, y: 412, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Nungambakkam', x: 845, y: 440, labelPos: 'top', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Royapettah', x: 965, y: 492, labelPos: 'top', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Dr. Radhakrishnan Salai', x: 1020, y: 545, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Thirumayilai', x: 1075, y: 605, labelPos: 'tr', lines: ['Corridor 3 (Purple Line)', 'Corridor 4 (Yellow Line)'], status: 'under_construction', interchange: true, hotspotId: 'thirumayilai-interchange' },
  { name: 'Mandaiveli', x: 1075, y: 645, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Greenways Road', x: 1075, y: 678, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Adyar Junction', x: 1075, y: 710, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Thiruvanmiyur', x: 1075, y: 742, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Taramani', x: 1075, y: 774, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Nehru Nagar', x: 1075, y: 806, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Kandanchavadi', x: 1075, y: 838, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Perungudi', x: 1075, y: 870, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Thoraipakkam', x: 1075, y: 902, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Okkiyampet', x: 1075, y: 932, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Sholinganallur', x: 1075, y: 960, labelPos: 'right', lines: ['Corridor 3 (Purple Line)', 'Corridor 5 (Red Line)'], status: 'under_construction', interchange: true },
  { name: 'Semmencheri', x: 1075, y: 998, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Navalur', x: 1075, y: 1036, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'Siruseri', x: 1075, y: 1074, labelPos: 'left', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },
  { name: 'SIPCOT 2', x: 1075, y: 1112, labelPos: 'right', lines: ['Corridor 3 (Purple Line)'], status: 'under_construction' },

  // YELLOW LINE (Corridor 4 - Trials West / Construction East)
  { name: 'Poonamallee Bypass', x: 65, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)'], status: 'trials' },
  { name: 'Karayanchavadi', x: 125, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'trials' },
  { name: 'Iyappanthangal', x: 185, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)'], status: 'trials' },
  { name: 'Porur Junction', x: 250, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)', 'Corridor 5 (Red Line)'], status: 'trials', interchange: true, hotspotId: 'porur-junction' },
  { name: 'Valasaravakkam', x: 310, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)', 'Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Saligramam', x: 365, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Kodambakkam Powerhouse', x: 495, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Kodambakkam', x: 580, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Panagal Park', x: 665, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Boat Club', x: 855, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Bharathidasan Road', x: 930, y: 605, labelPos: 'top', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Alwarpet', x: 1002, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Kutchery Road', x: 1148, y: 605, labelPos: 'bottom', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },
  { name: 'Lighthouse', x: 1225, y: 605, labelPos: 'right', lines: ['Corridor 4 (Yellow Line)'], status: 'under_construction' },

  // RED LINE (Corridor 5 - Orbital Future Stops)
  { name: 'Retteri Junction', x: 615, y: 115, labelPos: 'top', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Kolathur', x: 555, y: 165, labelPos: 'left', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Villivakkam', x: 495, y: 235, labelPos: 'left', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Anna Nagar West', x: 495, y: 310, labelPos: 'left', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Ramapuram', x: 340, y: 715, labelPos: 'left', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Butt Road', x: 445, y: 785, labelPos: 'left', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Madipakkam', x: 635, y: 960, labelPos: 'bottom', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Kilkattalai', x: 740, y: 960, labelPos: 'top', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Medavakkam', x: 855, y: 960, labelPos: 'bottom', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
  { name: 'Elcot Park', x: 965, y: 960, labelPos: 'top', lines: ['Corridor 5 (Red Line)'], status: 'under_construction' },
];

interface MetroSchematicProps {
  filters: FilterState;
  hotspots: Hotspot[];
  selectedCorridor?: string | null;
  selectedStationName?: string | null;
  highlightedRouteStations?: string[];
  drawerOpen?: boolean;
  onSelectLine: (corridor: string, packageId: string) => void;
  onSelectStation: (stationName: string, lines: string[], status: InfraStatus) => void;
  onSelectHotspot: (hotspot: Hotspot) => void;
}

function getLabelOffset(pos: SchematicStation['labelPos']) {
  switch (pos) {
    case 'top':
      return { dx: 0, dy: -12, anchor: 'middle' as const };
    case 'bottom':
      return { dx: 0, dy: 17, anchor: 'middle' as const };
    case 'left':
      return { dx: -11, dy: 3.5, anchor: 'end' as const };
    case 'right':
      return { dx: 11, dy: 3.5, anchor: 'start' as const };
    case 'tr':
      return { dx: 10, dy: -9, anchor: 'start' as const };
    case 'bl':
      return { dx: -10, dy: 15, anchor: 'end' as const };
  }
}

export const MetroSchematic: React.FC<MetroSchematicProps> = ({
  filters,
  hotspots,
  selectedCorridor,
  selectedStationName,
  highlightedRouteStations = [],
  drawerOpen = false,
  onSelectLine,
  onSelectStation,
  onSelectHotspot,
}) => {
  const [zoom, setZoom] = useState(0.86);
  const [pan, setPan] = useState({ x: 165, y: 12 });
  const [dragging, setDragging] = useState(false);
  const [hoveredStation, setHoveredStation] = useState<string | null>(null);
  const dragOrigin = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const isLineVisible = (line: SchematicLine) => {
    if (filters.corridorFocus && line.corridor !== filters.corridorFocus) {
      return false;
    }
    if (filters.agency === 'HOTSPOTS') return false;
    if (filters.agency === 'CMRL' && line.agency !== 'CMRL') return false;
    if (filters.agency === 'TN_HIGHWAYS' && line.agency !== 'TN_HIGHWAYS') {
      return false;
    }
    if (!filters.statuses.includes(line.status)) return false;
    if (
      line.alignment === 'elevated' &&
      !filters.alignments.includes('elevated')
    ) {
      return false;
    }
    if (
      line.alignment === 'underground' &&
      !filters.alignments.includes('underground')
    ) {
      return false;
    }
    return true;
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-interactive="true"]')) return;
    setDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    setPan({
      x: dragOrigin.current.panX + (e.clientX - dragOrigin.current.x),
      y: dragOrigin.current.panY + (e.clientY - dragOrigin.current.y),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((z) => Math.min(2.4, Math.max(0.55, Number((z + delta).toFixed(2)))));
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-950 select-none">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <svg
        viewBox="0 0 1440 1160"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={`h-full w-full ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        role="img"
        aria-label="Simplified Chennai Metro & Civic Schematic Map"
      >
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Bay of Bengal Coastline Accent */}
          <path
            d="M 1290 0 Q 1320 300 1295 620 T 1220 1160 L 1440 1160 L 1440 0 Z"
            fill="#0c192c"
            opacity="0.7"
          />
          <text
            x="1335"
            y="580"
            fill="#38bdf8"
            opacity="0.35"
            fontSize="14"
            fontWeight="600"
            letterSpacing="5"
            transform="rotate(-90 1335 580)"
          >
            BAY OF BENGAL
          </text>

          {/* Corridor Lines */}
          {SCHEMATIC_LINES.map((line) => {
            const visible = isLineVisible(line);
            const isSelected = selectedCorridor === line.corridor;
            return (
              <g
                key={line.id}
                data-interactive="true"
                onClick={() => onSelectLine(line.corridor, line.packageId)}
                className="cursor-pointer group"
                style={{ opacity: visible ? 1 : 0.14 }}
              >
                <path
                  d={line.path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={16}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {(line.glow || isSelected) && (
                  <path
                    d={line.path}
                    fill="none"
                    stroke={isSelected ? '#FFFFFF' : line.color}
                    strokeWidth={isSelected ? 13 : 11}
                    strokeOpacity={isSelected ? 0.32 : 0.22}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <path
                  d={line.path}
                  fill="none"
                  stroke={line.color}
                  strokeWidth={isSelected ? 7.5 : 5.5}
                  strokeDasharray={line.dashed}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-all group-hover:brightness-125"
                />
              </g>
            );
          })}

          {/* Multi-Agency Hotspot Rings (only when ALL or HOTSPOTS active) */}
          {(filters.agency === 'ALL' || filters.agency === 'HOTSPOTS') &&
            SCHEMATIC_STATIONS.filter((st) => st.hotspotId).map((st) => {
              const hotspot = hotspots.find((h) => h.id === st.hotspotId);
              if (!hotspot) return null;
              return (
                <g
                  key={`hotspot-${st.hotspotId}`}
                  data-interactive="true"
                  onClick={() => onSelectHotspot(hotspot)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={16}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    strokeDasharray="4 3"
                    opacity={0.9}
                  />
                </g>
              );
            })}

          {/* Stations & Labels */}
          {SCHEMATIC_STATIONS.map((st) => {
            const offset = getLabelOffset(st.labelPos);
            const isSelected =
              selectedStationName?.toLowerCase() === st.name.toLowerCase();
            const normName = st.name
              .toLowerCase()
              .replace(' metro', '')
              .replace(' junction', '');
            const routeIdx = highlightedRouteStations.findIndex(
              (r) =>
                r.toLowerCase().replace(' junction', '') === normName ||
                r.toLowerCase() === st.name.toLowerCase()
            );
            const isOnRoute = routeIdx !== -1;
            const hasActiveRoute = highlightedRouteStations.length > 0;
            const isActiveLine =
              filters.statuses.includes(st.status) &&
              (!filters.corridorFocus || st.lines.includes(filters.corridorFocus));

            const isHovered = hoveredStation === `${st.name}-${st.x}-${st.y}`;
            return (
              <g
                key={`${st.name}-${st.x}-${st.y}`}
                data-interactive="true"
                onClick={() => onSelectStation(st.name, st.lines, st.status)}
                onMouseEnter={() => setHoveredStation(`${st.name}-${st.x}-${st.y}`)}
                onMouseLeave={() => setHoveredStation(null)}
                className="cursor-pointer group"
                style={{
                  opacity: hasActiveRoute
                    ? isOnRoute
                      ? 1
                      : 0.25
                    : isActiveLine || filters.agency === 'HOTSPOTS'
                      ? 1
                      : 0.2,
                }}
              >
                <circle cx={st.x} cy={st.y} r={14} fill="transparent" />
                {isOnRoute && (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={12}
                    fill="none"
                    stroke={
                      routeIdx === 0
                        ? '#10B981'
                        : routeIdx === highlightedRouteStations.length - 1
                          ? '#F43F5E'
                          : '#34D399'
                    }
                    strokeWidth={3}
                  />
                )}
                {st.interchange ? (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={isSelected ? 9.5 : isHovered ? 9 : 7.5}
                    fill="#020617"
                    stroke={st.hotspotId && filters.agency !== 'CMRL' ? '#F59E0B' : '#F8FAFC'}
                    strokeWidth={3}
                  />
                ) : (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r={isSelected ? 6.5 : isHovered ? 6.3 : 4.8}
                    fill="#020617"
                    stroke={st.status === 'operational' ? '#E2E8F0' : '#94A3B8'}
                    strokeWidth={2}
                  />
                )}

                <text
                  x={st.x + offset.dx}
                  y={st.y + offset.dy}
                  textAnchor={offset.anchor}
                  fill={isSelected ? '#38BDF8' : st.interchange ? '#F8FAFC' : '#CBD5E1'}
                  fontSize={st.interchange ? 11.5 : 9.8}
                  fontWeight={st.interchange ? 700 : 500}
                  className="drop-shadow-[0_1px_2px_rgba(2,6,23,0.95)]"
                >
                  {st.name.replace(' Metro', '').replace(' Junction', '')}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Bottom-Right Zoom & Reset Controls */}
      <div
        className="fixed bottom-4 z-10 flex flex-col gap-1.5 rounded-xl border border-slate-700/70 bg-slate-950/85 p-1.5 backdrop-blur-xl shadow-xl transition-all duration-200"
        style={{ right: drawerOpen ? '456px' : '16px' }}
      >
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.2).toFixed(2))))}
          aria-label="Zoom in schematic"
          className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.2).toFixed(2))))}
          aria-label="Zoom out schematic"
          className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(0.86);
            setPan({ x: 165, y: 12 });
          }}
          aria-label="Reset schematic view"
          className="rounded-lg p-1.5 text-slate-200 hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* Bottom-Left Schematic Legend */}
      <div className="pointer-events-none fixed bottom-4 left-4 z-10 hidden md:flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-950/85 px-3 py-2 text-[11px] text-slate-300 backdrop-blur-md shadow-lg">
        {!drawerOpen && (
          <span className="inline-flex items-center gap-1.5 font-medium text-sky-300">
            <Maximize2 className="h-3.5 w-3.5" />
            Click line or station
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1 w-3.5 bg-blue-500 rounded-full" /> Operational
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-3.5 border-b-2 border-dashed border-yellow-400" /> Phase 2 / Future Stops
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-white" /> Interchange
        </span>
      </div>
    </div>
  );
};
