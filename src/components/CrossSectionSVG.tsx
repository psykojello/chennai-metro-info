import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import type { HotspotLayer } from '../types/infra';

interface CrossSectionSVGProps {
  layers: HotspotLayer[];
}

function getLayerVisualMeta(layer: HotspotLayer) {
  const lvl = layer.level.toLowerCase();
  const title = layer.title.toLowerCase();
  const status = layer.status.toLowerCase();

  let badgeColor = 'bg-slate-800 text-slate-300 border-slate-700';
  let accentHex = '#94A3B8';
  let zone: 'elevated' | 'surface' | 'underground' = 'surface';

  if (lvl.includes('+')) {
    zone = 'elevated';
    accentHex = title.includes('flyover') || title.includes('separator') ? '#F97316' : '#EAB308';
  } else if (lvl.includes('-')) {
    zone = 'underground';
    accentHex = layer.agency.toLowerCase().includes('blue')
      ? '#3B82F6'
      : layer.agency.toLowerCase().includes('purple')
        ? '#A855F7'
        : '#EAB308';
  } else {
    zone = 'surface';
    accentHex = '#38BDF8';
  }

  if (status.includes('operational')) {
    badgeColor = 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
  } else if (status.includes('trial') || status.includes('testing')) {
    badgeColor = 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
  } else if (status.includes('under construction')) {
    badgeColor = 'bg-amber-500/15 text-amber-300 border-amber-500/30';
  } else {
    badgeColor = 'bg-rose-500/15 text-rose-300 border-rose-500/30';
  }

  return { badgeColor, accentHex, zone };
}

export const CrossSectionSVG: React.FC<CrossSectionSVGProps> = ({ layers }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleLayer = (idx: number) => {
    setExpandedIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-amber-400" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Vertical Infrastructure Cutaway
          </h4>
        </div>
        <span className="text-[11px] text-slate-400">Click layer for notes</span>
      </div>

      {/* Inline Architectural Cutaway SVG Schematic */}
      <div className="relative overflow-hidden rounded-lg border border-slate-800/90 bg-slate-950/90 p-2">
        <svg
          viewBox="0 0 380 140"
          className="w-full h-32"
          role="img"
          aria-label="Vertical cross-section diagram showing elevated flyovers, street level, and underground metro tunnels"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="earthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c1917" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
          </defs>

          {/* Sky & Subsurface Split */}
          <rect x="0" y="0" width="380" height="58" fill="url(#skyGrad)" />
          <rect x="0" y="58" width="380" height="82" fill="url(#earthGrad)" />

          {/* Ground Datum Line (0.0m) */}
          <line x1="0" y1="58" x2="380" y2="58" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="8" y="53" fill="#7dd3fc" fontSize="8" fontFamily="monospace">
            0.0m SURFACE
          </text>

          {/* Elevated Portal / Viaduct Silhouette */}
          <path d="M 65 28 L 315 28" stroke="#f97316" strokeWidth="5" strokeLinecap="round" />
          <path d="M 110 28 L 110 58 M 270 28 L 270 58" stroke="#94a3b8" strokeWidth="3.5" />
          <rect x="155" y="18" width="70" height="8" rx="2" fill="#fb923c" opacity="0.85" />
          <text x="190" y="13" textAnchor="middle" fill="#fdba74" fontSize="8" fontFamily="monospace">
            ELEVATED DECK
          </text>

          {/* Shallow Underground Concourse Box */}
          <rect
            x="105"
            y="72"
            width="170"
            height="26"
            rx="3"
            fill="#422006"
            stroke="#eab308"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <text x="190" y="88" textAnchor="middle" fill="#fde047" fontSize="8" fontFamily="monospace">
            SHALLOW STATION BOX
          </text>

          {/* Deep Twin Tunnels */}
          <circle cx="152" cy="118" r="12" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" />
          <circle cx="228" cy="118" r="12" fill="#0f172a" stroke="#3b82f6" strokeWidth="2" />
          <text x="190" y="121" textAnchor="middle" fill="#93c5fd" fontSize="8" fontFamily="monospace">
            DEEP TUNNELS
          </text>

          {/* Depth Axis Markers */}
          <text x="372" y="29" textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            +8.5m+
          </text>
          <text x="372" y="88" textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            -14m
          </text>
          <text x="372" y="121" textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace">
            -22m+
          </text>
        </svg>
      </div>

      {/* Stacked Interactive Layer Cards */}
      <div className="relative space-y-2 pl-3 before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-orange-400 before:via-sky-400 before:to-blue-500">
        {layers.map((layer, index) => {
          const { badgeColor, accentHex } = getLayerVisualMeta(layer);
          const isExpanded = expandedIndex === index;

          return (
            <div
              key={`${layer.level}-${layer.title}`}
              className="relative rounded-lg border border-slate-800 bg-slate-950/80 transition-colors hover:border-slate-700"
            >
              {/* Timeline dot */}
              <span
                aria-hidden="true"
                className="absolute -left-[13px] top-4 h-2.5 w-2.5 rounded-full ring-2 ring-slate-950"
                style={{ backgroundColor: accentHex }}
              />

              <button
                type="button"
                onClick={() => toggleLayer(index)}
                aria-expanded={isExpanded}
                className="w-full text-left px-3 py-2.5 flex items-start justify-between gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-slate-100 bg-slate-800 px-1.5 py-0.5 rounded">
                      {layer.level}
                    </span>
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${badgeColor}`}>
                      {layer.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-100 leading-snug">
                    {layer.title}
                  </p>
                  <p className="text-[11px] text-slate-400">{layer.agency}</p>
                </div>

                <span className="mt-1 shrink-0 text-slate-400">
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </span>
              </button>

              {isExpanded && (
                <div className="px-3 pb-3 pt-0.5 text-xs leading-relaxed text-slate-300 border-t border-slate-800/70">
                  {layer.engineering_note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
