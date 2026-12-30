import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Network,
  Layers,
  Code2,
  ShieldCheck,
} from './Icons';
import { OlogixMark } from './OlogixLogo';
import type { ServiceId } from '../data/siteData';

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface OrbitNodeConfig {
  id: ServiceId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const ORBIT_NODES: OrbitNodeConfig[] = [
  {
    id: 'network-infrastructure',
    label: 'Networks',
    icon: Network,
  },
  {
    id: 'hardware-software',
    label: 'Hardware and software',
    icon: Layers,
  },
  {
    id: 'application-development',
    label: 'Web and applications',
    icon: Code2,
  },
  {
    id: 'managed-technology',
    label: 'Managed IT',
    icon: ShieldCheck,
  },
];

interface ConnectorGeom {
  id: ServiceId;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  length: number;
}

interface StageGeom {
  width: number;
  height: number;
  cx: number;
  cy: number;
  hubRadius: number;
  outerRingRadius: number;
  ellipseRx: number;
  ellipseRy: number;
  connectors: ConnectorGeom[];
}

const CYCLE_MS = 4000;

interface HeroOrbitProps {
  onSelectService?: (id: ServiceId) => void;
}

export const HeroOrbit: React.FC<HeroOrbitProps> = ({ onSelectService }) => {
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [geom, setGeom] = useState<StageGeom | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const activeNode = ORBIT_NODES[activeIndex];
  const loopActive = !isPaused && isInView && isPageVisible;

  // Pause looping CSS rotation & cycling timer when scrolled off screen or tab is hidden
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const node = rootRef.current;
    let observer: IntersectionObserver | null = null;

    if (node && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry ? entry.isIntersecting : true);
        },
        { threshold: 0 }
      );
      observer.observe(node);
    }

    const handleVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Auto-cycle every 4s only while on screen, tab visible, not hovered/focused, and motion allowed
  useEffect(() => {
    if (typeof window === 'undefined' || !loopActive) return;
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mqReduced.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ORBIT_NODES.length);
    }, CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [loopActive]);

  // Measure exact hub & card anchor edges so connectors never overlap awkwardly at any desktop/tablet width
  useIsoLayoutEffect(() => {
    const measure = () => {
      const stage = stageRef.current;
      const hub = hubRef.current;
      if (!stage || !hub) return;

      const stageRect = stage.getBoundingClientRect();
      if (stageRect.width < 10 || stageRect.height < 10) return;

      const hubRect = hub.getBoundingClientRect();
      const cx = hubRect.left - stageRect.left + hubRect.width / 2;
      const cy = hubRect.top - stageRect.top + hubRect.height / 2;
      const hubRadius = hubRect.width / 2;

      const connectors: ConnectorGeom[] = [];
      let minVertGapToCard = Infinity;

      ORBIT_NODES.forEach((node, idx) => {
        const card = cardRefs.current[idx];
        if (!card) return;
        const r = card.getBoundingClientRect();
        const cardLeft = r.left - stageRect.left;
        const cardRight = r.right - stageRect.left;
        const cardTop = r.top - stageRect.top;
        const cardBottom = r.bottom - stageRect.top;

        const isTop = idx < 2;
        const isLeft = idx % 2 === 0;

        // Anchor smoothly on the card's inner edge facing the center hub
        const targetX = isLeft
          ? Math.min(cardRight - 22, cardLeft + r.width * 0.72)
          : Math.max(cardLeft + 22, cardRight - r.width * 0.72);
        const targetY = isTop ? cardBottom : cardTop;

        minVertGapToCard = Math.min(
          minVertGapToCard,
          isTop ? cy - hubRadius - cardBottom : cardTop - (cy + hubRadius)
        );

        const dx = targetX - cx;
        const dy = targetY - cy;
        const dist = Math.hypot(dx, dy) || 1;

        const x1 = cx + (dx / dist) * hubRadius;
        const y1 = cy + (dy / dist) * hubRadius;
        const x2 = targetX;
        const y2 = targetY;

        connectors.push({
          id: node.id,
          x1,
          y1,
          x2,
          y2,
          length: Math.hypot(x2 - x1, y2 - y1),
        });
      });

      // Keep one dashed outer ring & two ellipses cleanly inside the clear space between card rows
      const maxRingSpace = Number.isFinite(minVertGapToCard)
        ? hubRadius + Math.max(36, minVertGapToCard - 12)
        : hubRadius + 56;
      const outerRingRadius = Math.min(138, Math.max(hubRadius + 38, maxRingSpace));
      const ellipseRx = outerRingRadius - 4;
      const ellipseRy = Math.round(outerRingRadius * 0.56);

      setGeom({
        width: stageRect.width,
        height: stageRect.height,
        cx,
        cy,
        hubRadius,
        outerRingRadius,
        ellipseRx,
        ellipseRy,
        connectors,
      });
    };

    measure();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', measure, { passive: true });
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure);
    }

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const handleMouseEnterStage = () => setIsPaused(true);
  const handleMouseLeaveStage = () => setIsPaused(false);
  const handleFocusStage = () => setIsPaused(true);
  const handleBlurStage = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsPaused(false);
    }
  };

  return (
    <div
      ref={rootRef}
      className="w-full"
      onMouseEnter={handleMouseEnterStage}
      onMouseLeave={handleMouseLeaveStage}
      onFocusCapture={handleFocusStage}
      onBlurCapture={handleBlurStage}
    >
      {/* Tablet & Desktop (>= 768px): Decluttered orbital stage with spread cards and >=48px center logo clearance */}
      <div
        ref={stageRef}
        className="hidden md:flex relative w-full flex-col justify-between gap-[64px] xl:gap-[72px] py-2 select-none"
        role="group"
        aria-label="Ologix integrated technology service orbit"
      >
        {/* Background SVG layer: one dashed outer ring, two ellipses, and active connector draw + traveling dot */}
        {geom && (
          <svg
            width={geom.width}
            height={geom.height}
            viewBox={`0 0 ${geom.width} ${geom.height}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Subtle frosted halo centered behind hub so orbit rings stay crisp over glass panels */}
            <defs>
              <radialGradient id="ologixStageGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
                <stop offset="58%" stopColor="#EAF3FD" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#EAF3FD" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle
              cx={geom.cx}
              cy={geom.cy}
              r={geom.outerRingRadius * 1.32}
              fill="url(#ologixStageGlow)"
            />

            {/* Two crisp intersecting diagonal ellipses */}
            <ellipse
              cx={geom.cx}
              cy={geom.cy}
              rx={geom.ellipseRx}
              ry={geom.ellipseRy}
              transform={`rotate(-34 ${geom.cx} ${geom.cy})`}
              stroke="#1F66B5"
              strokeOpacity="0.36"
              strokeWidth="1.45"
            />
            <ellipse
              cx={geom.cx}
              cy={geom.cy}
              rx={geom.ellipseRx}
              ry={geom.ellipseRy}
              transform={`rotate(34 ${geom.cx} ${geom.cy})`}
              stroke="#1F66B5"
              strokeOpacity="0.36"
              strokeWidth="1.45"
            />

            {/* Single dashed outer orbital ring rotating smoothly clockwise on CSS GPU compositor */}
            <circle
              cx={geom.cx}
              cy={geom.cy}
              r={geom.outerRingRadius}
              stroke="#1F66B5"
              strokeOpacity="0.68"
              strokeWidth="1.75"
              strokeDasharray="6 6"
              className="ologix-orbit-outer"
              style={{ animationPlayState: isInView && isPageVisible ? 'running' : 'paused' }}
            />

            {/* Inactive connector lines */}
            {geom.connectors.map((c) => {
              if (c.id === activeNode.id) return null;
              return (
                <line
                  key={`idle-${c.id}`}
                  x1={c.x1}
                  y1={c.y1}
                  x2={c.x2}
                  y2={c.y2}
                  stroke="#1F66B5"
                  strokeOpacity="0.48"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              );
            })}

            {/* Active connector draws from centre + small dot travels along it */}
            {geom.connectors
              .filter((c) => c.id === activeNode.id)
              .map((c) => {
                const travelX = c.x2 - c.x1;
                const travelY = c.y2 - c.y1;
                return (
                  <g key={`active-${c.id}`}>
                    <line
                      x1={c.x1}
                      y1={c.y1}
                      x2={c.x2}
                      y2={c.y2}
                      stroke="#1F66B5"
                      strokeOpacity="0.95"
                      strokeWidth="2.25"
                      strokeLinecap="round"
                      className="ologix-connector-active"
                      style={{ '--connector-len': `${c.length.toFixed(1)}` } as React.CSSProperties}
                    />
                    <circle
                      cx={c.x1}
                      cy={c.y1}
                      r="4.25"
                      fill="#1F66B5"
                      className="ologix-connector-dot"
                      style={
                        {
                          '--travel-x': `${travelX.toFixed(1)}px`,
                          '--travel-y': `${travelY.toFixed(1)}px`,
                        } as React.CSSProperties
                      }
                    />
                  </g>
                );
              })}
          </svg>
        )}

        {/* Top row: 2 spread service cards */}
        <div className="relative z-10 grid grid-cols-2 gap-4 xl:gap-6">
          {ORBIT_NODES.slice(0, 2).map((node, idx) => {
            const Icon = node.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={node.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  onSelectService?.(node.id);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                aria-label={node.label}
                className={`min-h-[60px] w-full rounded-[12px] px-3.5 py-3 text-left transition-colors duration-200 cursor-pointer border bg-[rgba(255,255,255,0.88)] backdrop-blur-[8px] shadow-[0_6px_20px_rgba(15,42,79,0.08)] flex items-center ${
                  isActive
                    ? 'border-[#1F66B5]'
                    : 'border-[var(--color-line)] hover:border-[#1F66B5]/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#1F66B5] text-white'
                        : 'bg-[var(--color-pale)] text-[var(--color-navy)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="font-display text-[15px] font-bold text-[var(--color-navy)] leading-[1.25] min-w-0">
                    {node.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center row: clean OLOGIX logo hub with generous clear space (>= 64px top/bottom) */}
        <div className="relative z-10 flex items-center justify-center">
          <div
            ref={hubRef}
            className="h-[112px] w-[112px] xl:h-[120px] xl:w-[120px] rounded-full bg-[rgba(255,255,255,0.88)] backdrop-blur-[8px] border border-[var(--color-line)] shadow-[0_6px_20px_rgba(15,42,79,0.08)] flex flex-col items-center justify-center"
          >
            <OlogixMark className="h-10 w-10 xl:h-11 xl:w-11" theme="dark" />
            <span className="mt-1 font-display text-[14px] font-bold tracking-[0.12em] text-[#102B50] leading-none">
              OLOGIX
            </span>
          </div>
        </div>

        {/* Bottom row: 2 spread service cards */}
        <div className="relative z-10 grid grid-cols-2 gap-4 xl:gap-6">
          {ORBIT_NODES.slice(2, 4).map((node, offsetIdx) => {
            const idx = offsetIdx + 2;
            const Icon = node.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={node.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  onSelectService?.(node.id);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                aria-label={node.label}
                className={`min-h-[60px] w-full rounded-[12px] px-3.5 py-3 text-left transition-colors duration-200 cursor-pointer border bg-[rgba(255,255,255,0.88)] backdrop-blur-[8px] shadow-[0_6px_20px_rgba(15,42,79,0.08)] flex items-center ${
                  isActive
                    ? 'border-[#1F66B5]'
                    : 'border-[var(--color-line)] hover:border-[#1F66B5]/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#1F66B5] text-white'
                        : 'bg-[var(--color-pale)] text-[var(--color-navy)]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="font-display text-[15px] font-bold text-[var(--color-navy)] leading-[1.25] min-w-0">
                    {node.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile (< 768px): Compact 2 × 2 grid of tappable service tiles */}
      <div
        className="md:hidden grid grid-cols-2 gap-3"
        role="group"
        aria-label="Ologix integrated technology service pillars"
      >
        {ORBIT_NODES.map((node, idx) => {
          const Icon = node.icon;
          const isActive = idx === activeIndex;
          return (
            <button
              key={`${node.id}-mobile-card`}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                onSelectService?.(node.id);
              }}
              aria-pressed={isActive}
              className={`min-h-[88px] rounded-[12px] p-3 text-left border transition-colors cursor-pointer min-w-0 flex flex-col justify-start gap-2.5 bg-[var(--color-white)] shadow-[0_4px_16px_rgba(15,42,79,0.06)] ${
                isActive
                  ? 'border-[#1F66B5]'
                  : 'border-[var(--color-line)] hover:border-[#1F66B5]/60 active:bg-[var(--color-mist)]'
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#1F66B5] text-white'
                    : 'bg-[var(--color-pale)] text-[var(--color-navy)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="font-display text-[14.5px] font-bold text-[var(--color-navy)] leading-[1.25] break-words">
                {node.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
