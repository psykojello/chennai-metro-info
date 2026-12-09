import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  HardHat,
  Layers,
  MapPin,
  Newspaper,
  Route,
  Sparkles,
  TrainFront,
  X,
} from 'lucide-react';
import type {
  InfraStatus,
  NewsArticle,
  SelectedItem,
  StretchMetadata,
} from '../types/infra';
import { CrossSectionSVG } from './CrossSectionSVG';
import { RenderCompareSlider } from './RenderCompareSlider';
import { assetUrl } from '../utils/assetUrl';

interface DetailDrawerProps {
  selected: SelectedItem;
  news: NewsArticle[];
  initialTab?: 'overview' | 'news';
  onClose: () => void;
  onSelectStationByName: (name: string) => void;
  onOpenHotspotById: (hotspotId: string) => void;
}

function formatAgencyLabel(agency: StretchMetadata['agency']): string {
  switch (agency) {
    case 'CMRL':
      return 'CMRL Metro Rail';
    case 'TN_HIGHWAYS':
      return 'TN State Highways';
    case 'GCC':
      return 'Greater Chennai Corp.';
    case 'INDIAN_RAILWAYS':
      return 'Indian Railways / MRTS';
  }
}

function statusPillMeta(status: InfraStatus): { label: string; classes: string } {
  switch (status) {
    case 'operational':
      return {
        label: 'Operational',
        classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
      };
    case 'trials':
      return {
        label: 'Trial Runs Active',
        classes: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
      };
    case 'under_construction':
      return {
        label: 'Under Construction',
        classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
      };
    case 'planned':
      return {
        label: 'Planned (DPR)',
        classes: 'bg-slate-700/60 text-slate-300 border-slate-600',
      };
  }
}

interface ProgressBarRowProps {
  label: string;
  value: number;
  barColorClass: string;
}

const ProgressBarRow: React.FC<ProgressBarRowProps> = ({
  label,
  value,
  barColorClass,
}) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="text-slate-300 font-medium">{label}</span>
      <span className="font-mono font-semibold text-slate-100">{value}%</span>
    </div>
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
      <div
        className={`h-full rounded-full transition-all duration-500 ${barColorClass}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  </div>
);

const NewsCardList: React.FC<{ articles: NewsArticle[]; emptyLabel: string }> = ({
  articles,
  emptyLabel,
}) => {
  if (articles.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 text-center text-xs text-slate-400">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {articles.map((article) => (
        <article
          key={article.id}
          className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/75 transition-colors hover:border-slate-700"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
            <img
              src={assetUrl(article.image)}
              alt={article.headline}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2">
              <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200 border border-sky-400/30 backdrop-blur-sm">
                {article.tag}
              </span>
              <span className="font-mono text-[10px] text-slate-300 bg-slate-950/70 px-1.5 py-0.5 rounded">
                {article.date}
              </span>
            </div>
          </div>

          <div className="p-3.5 space-y-2.5">
            {article.lines_mentioned && article.lines_mentioned.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {article.lines_mentioned.map((line) => (
                  <span
                    key={`${article.id}-${line.label}`}
                    className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold border"
                    style={{
                      backgroundColor: `${line.color}18`,
                      borderColor: `${line.color}55`,
                      color: '#F1F5F9',
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: line.color }}
                    />
                    {line.label}
                  </span>
                ))}
              </div>
            )}
            <h4 className="text-sm font-semibold text-white leading-snug">
              {article.headline}
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">
              {article.summary}
            </p>
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[11px]">
              <span className="text-slate-400 font-medium">{article.source}</span>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:text-sky-300"
              >
                Read Update
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
};

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  selected,
  news,
  initialTab = 'overview',
  onClose,
  onSelectStationByName,
  onOpenHotspotById,
}) => {
  const [stretchTab, setStretchTab] = useState<'overview' | 'news'>(initialTab);

  useEffect(() => {
    setStretchTab(initialTab);
  }, [selected, initialTab]);

  if (!selected) return null;

  const stretchNews =
    selected.kind === 'stretch'
      ? news.filter(
          (n) =>
            n.corridor === selected.stretch.corridor ||
            n.package_id === selected.stretch.package_id ||
            n.lines_mentioned?.some(
              (l) => l.corridor === selected.stretch.corridor
            )
        )
      : [];

  const stationNews =
    selected.kind === 'station'
      ? news.filter((n) => {
          const allCorridors = new Set([
            ...selected.station.present_lines.map((l) => l.corridor),
            ...selected.station.future_lines.map((l) => l.corridor),
          ]);
          return (
            allCorridors.has(n.corridor) ||
            n.lines_mentioned?.some((l) => allCorridors.has(l.corridor))
          );
        })
      : [];

  return (
    <aside
      aria-label="Infrastructure Details"
      className="fixed inset-x-0 bottom-0 top-14 z-30 flex flex-col bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 shadow-2xl sm:inset-y-0 sm:left-auto sm:right-0 sm:top-0 sm:w-[440px] sm:border-t-0 sm:border-l"
    >
      {/* Sticky Drawer Header */}
      <div className="border-b border-slate-800/90 px-5 py-4 bg-slate-950/90 space-y-3">
        <div className="flex items-start justify-between gap-3">
          {selected.kind === 'stretch' && (
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300 border border-slate-700">
                  {selected.stretch.package_id}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200 border border-slate-700/80">
                  {selected.feature?.color && (
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: selected.feature.color }}
                    />
                  )}
                  {selected.stretch.corridor}
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-snug">
                {selected.stretch.name}
              </h2>
            </div>
          )}

          {selected.kind === 'hotspot' && (
            <div className="space-y-1.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-500/30">
                <AlertTriangle className="h-3 w-3" />
                MULTI-AGENCY HOTSPOT
              </div>
              <h2 className="text-base font-bold text-white leading-snug">
                {selected.hotspot.name}
              </h2>
            </div>
          )}

          {selected.kind === 'station' && (
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-sky-300 border border-sky-500/30">
                  <TrainFront className="h-3 w-3" />
                  {selected.station.structural_type} Station
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {selected.station.depth_or_height}
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-snug">
                {selected.station.name}
              </h2>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stretch Mode Tab Switcher: Overview vs Line News */}
        {selected.kind === 'stretch' && (
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setStretchTab('overview')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                stretchTab === 'overview'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              Progress &amp; Stations
            </button>
            <button
              type="button"
              onClick={() => setStretchTab('news')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                stretchTab === 'news'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Newspaper className="h-3.5 w-3.5 text-amber-400" />
              Line News ({stretchNews.length})
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {selected.kind === 'stretch' && stretchTab === 'overview' && (
          <>
            {/* Agency, Contractor, Target Completion Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Building2 className="h-3.5 w-3.5 text-sky-400" />
                  Implementing Agency
                </div>
                <p className="text-xs font-semibold text-slate-100">
                  {formatAgencyLabel(selected.stretch.agency)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                  Target Commissioning
                </div>
                <p className="text-xs font-semibold text-slate-100 font-mono">
                  {selected.stretch.target_completion}
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <HardHat className="h-3.5 w-3.5 text-amber-400" />
                    Contractor / Executing Wing
                  </div>
                  <p className="text-xs font-semibold text-slate-100 truncate">
                    {selected.stretch.contractor}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] text-slate-400 block">Length</span>
                  <span className="font-mono text-xs font-bold text-slate-100">
                    {selected.stretch.length_km} km
                  </span>
                </div>
              </div>
            </div>

            {/* Segmented Progress Bars */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Construction Progress
                </h3>
                <span className="font-mono text-sm font-bold text-sky-400">
                  {selected.stretch.progress.overall_pct}% Overall
                </span>
              </div>

              <ProgressBarRow
                label="Overall Package Completion"
                value={selected.stretch.progress.overall_pct}
                barColorClass="bg-sky-500"
              />
              <ProgressBarRow
                label="Civil & Viaduct / Station Works"
                value={selected.stretch.progress.civil_pct}
                barColorClass="bg-amber-400"
              />
              {selected.stretch.progress.tunneling_pct > 0 && (
                <ProgressBarRow
                  label="TBM Tunneling & Shafts"
                  value={selected.stretch.progress.tunneling_pct}
                  barColorClass="bg-purple-400"
                />
              )}
              <ProgressBarRow
                label="Systems, Track & Signalling"
                value={selected.stretch.progress.systems_pct}
                barColorClass="bg-emerald-400"
              />
            </div>

            {/* Latest Milestone + News Teaser */}
            <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-sky-300 uppercase tracking-wide text-[11px]">
                  Latest Milestone
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {selected.stretch.latest_milestone.date}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-200">
                {selected.stretch.latest_milestone.summary}
              </p>
              <div className="flex items-center justify-between gap-2 pt-1">
                <a
                  href={selected.stretch.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-sky-400 hover:text-sky-300 transition-colors"
                >
                  Official Agency Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
                {stretchNews.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setStretchTab('news')}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
                  >
                    <Newspaper className="h-3 w-3" />
                    Browse {stretchNews.length} News Articles
                  </button>
                )}
              </div>
            </div>

            {/* Clickable Station Pill Chain */}
            {selected.stretch.stations.length > 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <TrainFront className="h-3.5 w-3.5 text-amber-400" />
                    Stations in Package ({selected.stretch.stations.length})
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Click station for info
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {selected.stretch.stations.map((station, idx) => (
                    <span
                      key={station}
                      className="inline-flex items-center gap-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectStationByName(station)}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-1 text-[11px] font-medium text-slate-200 border border-slate-700/80 hover:border-sky-400/70 hover:bg-slate-800 hover:text-white transition-colors"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                        {station}
                      </button>
                      {idx < selected.stretch.stations.length - 1 && (
                        <span className="text-slate-600 text-xs" aria-hidden="true">
                          →
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {selected.kind === 'stretch' && stretchTab === 'news' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Latest Coverage — {selected.stretch.corridor}
              </h3>
              <span className="text-[11px] text-slate-400">
                {stretchNews.length} article{stretchNews.length === 1 ? '' : 's'}
              </span>
            </div>
            <NewsCardList
              articles={stretchNews}
              emptyLabel="No recent news articles logged for this corridor yet."
            />
          </div>
        )}

        {selected.kind === 'hotspot' && (
          <>
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-slate-300">
                {selected.hotspot.summary}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {selected.hotspot.agencies_involved.map((agency) => (
                  <span
                    key={agency}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-200 border border-slate-700/80"
                  >
                    <Route className="h-3 w-3 text-amber-400" />
                    {agency}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-rose-400" />
                {selected.hotspot.coordinates[1].toFixed(4)}° N,{' '}
                {selected.hotspot.coordinates[0].toFixed(4)}° E
              </div>
            </div>

            {selected.hotspot.visuals && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Site Reality vs. Architectural Render
                </h3>
                <RenderCompareSlider
                  beforeImage={assetUrl(selected.hotspot.visuals.before_image)}
                  afterImage={assetUrl(selected.hotspot.visuals.after_image)}
                  beforeCaption={selected.hotspot.visuals.before_caption}
                  afterCaption={selected.hotspot.visuals.after_caption}
                />
              </div>
            )}

            <CrossSectionSVG layers={selected.hotspot.layers} />
          </>
        )}

        {selected.kind === 'station' && (
          <>
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-rose-400" />
                {selected.station.coordinates[1].toFixed(4)}° N,{' '}
                {selected.station.coordinates[0].toFixed(4)}° E
              </span>
              {selected.station.hotspot_id && (
                <button
                  type="button"
                  onClick={() => onOpenHotspotById(selected.station.hotspot_id!)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 font-sans text-[11px] font-semibold text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors"
                >
                  4-Layer Cutaway
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* PRESENT STATUS CARD */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-200">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  Present Status (Today)
                </div>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                    statusPillMeta(selected.station.present_status).classes
                  }`}
                >
                  {statusPillMeta(selected.station.present_status).label}
                </span>
              </div>

              {selected.station.present_lines.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {selected.station.present_lines.map((line) => (
                    <span
                      key={line.shortLabel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-100 border border-slate-700"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: line.color }}
                      />
                      {line.shortLabel}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] font-medium text-amber-300/90">
                  Not yet open for passenger service — active construction site.
                </p>
              )}

              <p className="text-xs leading-relaxed text-slate-300">
                {selected.station.present_summary}
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {selected.station.present_facilities.map((fac) => (
                  <span
                    key={fac}
                    className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] font-medium text-slate-300 border border-slate-700/70"
                  >
                    {fac}
                  </span>
                ))}
              </div>
            </div>

            {/* FUTURE VISION CARD */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                  Future Network Role
                </div>
                <span className="font-mono text-[11px] font-semibold text-emerald-200 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">
                  {selected.station.future_target}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selected.station.future_lines.map((line) => (
                  <span
                    key={`future-${line.shortLabel}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/90 px-2.5 py-1 text-[11px] font-semibold text-slate-100 border border-slate-700"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: line.color }}
                    />
                    {line.shortLabel}
                  </span>
                ))}
              </div>

              <p className="text-xs leading-relaxed text-slate-200">
                {selected.station.future_summary}
              </p>

              <div className="space-y-1.5 pt-1 border-t border-emerald-500/20">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/80">
                  Planned Transfers &amp; Multi-Modal Links
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.station.interchanges.map((link) => (
                    <span
                      key={link}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-900/90 px-2 py-0.5 text-[11px] font-medium text-emerald-100 border border-emerald-500/25"
                    >
                      <Route className="h-3 w-3 text-emerald-400" />
                      {link}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Related Line News */}
            {stationNews.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <Newspaper className="h-3.5 w-3.5 text-amber-400" />
                  Related Line News ({stationNews.length})
                </div>
                <NewsCardList
                  articles={stationNews.slice(0, 3)}
                  emptyLabel="No news articles available."
                />
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
