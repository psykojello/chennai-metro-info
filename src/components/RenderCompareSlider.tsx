import React, { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface RenderCompareSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeCaption: string;
  afterCaption: string;
}

export const RenderCompareSlider: React.FC<RenderCompareSliderProps> = ({
  beforeImage,
  afterImage,
  beforeCaption,
  afterCaption,
}) => {
  const [position, setPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, Math.round(pct * 10) / 10)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(2, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(98, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(2);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(98);
    }
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900 select-none touch-none cursor-ew-resize shadow-lg"
      >
        {/* After / Official Render Layer (Full background) */}
        <img
          src={afterImage}
          alt={afterCaption}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Before / Current Site Layer (Clipped from right) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImage}
            alt={beforeCaption}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Corner Badges */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-amber-300 backdrop-blur-sm border border-amber-500/30">
          CURRENT SITE
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-300 backdrop-blur-sm border border-emerald-500/30">
          OFFICIAL RENDER
        </span>

        {/* Divider Line & Accessible Handle */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Compare current site and official architectural render"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(position)}
          onKeyDown={handleKeyDown}
          style={{ left: `${position}%` }}
          className="absolute inset-y-0 -translate-x-1/2 flex items-center justify-center focus:outline-none group"
        >
          <div className="h-full w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.8)]" />
          <div className="absolute flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-900/95 text-white shadow-lg transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-amber-400">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Captions */}
      <div className="grid grid-cols-2 gap-2 text-[11px] leading-snug text-slate-400">
        <div className="rounded-lg bg-slate-900/60 px-2.5 py-1.5 border border-slate-800/80">
          <span className="font-semibold text-amber-400">Now: </span>
          {beforeCaption}
        </div>
        <div className="rounded-lg bg-slate-900/60 px-2.5 py-1.5 border border-slate-800/80">
          <span className="font-semibold text-emerald-400">Target: </span>
          {afterCaption}
        </div>
      </div>
    </div>
  );
};
