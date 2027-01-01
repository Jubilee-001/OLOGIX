import React, { useEffect, useRef, useState } from 'react';
import {
  Network,
  Layers,
  Code2,
  ShieldCheck,
} from './Icons';
import { OlogsMark } from './OlogsLogo';
import type { ServiceId } from '../data/siteData';

interface OrbitNodeConfig {
  id: ServiceId;
  label: string;
  icon: React.FC<{ className?: string }>;
  left: string;
  top: string;
  x: number;
  y: number;
}

const ORBIT_NODES: OrbitNodeConfig[] = [
  {
    id: 'network-infrastructure',
    label: 'Networks',
    icon: Network,
    left: '25.6%',
    top: '12.5%',
    x: 230,
    y: 170,
  },
  {
    id: 'hardware-software',
    label: 'Hardware and software',
    icon: Layers,
    left: '74.4%',
    top: '12.5%',
    x: 670,
    y: 170,
  },
  {
    id: 'application-development',
    label: 'Web and applications',
    icon: Code2,
    left: '25.6%',
    top: '87.5%',
    x: 230,
    y: 590,
  },
  {
    id: 'managed-technology',
    label: 'Managed IT',
    icon: ShieldCheck,
    left: '74.4%',
    top: '87.5%',
    x: 670,
    y: 590,
  },
];

const CYCLE_MS = 4000;
const ACTIVE_ORDER = [0, 1, 3, 2];

interface HeroOrbitProps {
  onSelectService?: (id: ServiceId) => void;
}

export const HeroOrbit: React.FC<HeroOrbitProps> = ({ onSelectService }) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const rootRef = useRef<HTMLDivElement>(null);

  const activeNode = ORBIT_NODES[activeIndex];
  const loopActive =
    !isPaused && isInView && isPageVisible && !prefersReducedMotion;

  // Pause looping CSS rotation & cycling timer when scrolled off screen or tab is hidden
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = () => setPrefersReducedMotion(motionQuery.matches);
    motionQuery.addEventListener('change', handleMotionChange);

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
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  // Auto-cycle every 4s only while on screen, tab visible, not hovered/focused, and motion allowed
  useEffect(() => {
    if (typeof window === 'undefined' || !loopActive) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        const orderIndex = ACTIVE_ORDER.indexOf(prev);
        return ACTIVE_ORDER[(orderIndex + 1) % ACTIVE_ORDER.length];
      });
    }, CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [loopActive]);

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
      {/* Desktop orbital diagram follows the reference artwork's 900 × 560 coordinate system. */}
      <div
        className="ologs-orbit-stage ologs-hero-orbit-stage relative mx-auto hidden aspect-[900/560] w-full max-w-[720px] select-none md:block"
        role="group"
        aria-label="Ologs integrated technology service orbit"
      >
        <svg
          width="720"
          height="448"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          viewBox="0 100 900 560"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle
            cx="450"
            cy="380"
            r="240"
            stroke="#1F66B5"
            strokeOpacity="0.55"
            strokeWidth="2.5"
            strokeDasharray="8 10"
            className="ologs-orbit-outer"
            style={{ animationPlayState: loopActive ? 'running' : 'paused' }}
          />

          <g className="ologs-orbit-light" data-paused={String(!loopActive)}>
            <circle
              cx="450"
              cy="380"
              r="240"
              pathLength="1000"
              stroke="#8DC1F5"
              strokeOpacity="0.14"
              strokeWidth="8"
              strokeDasharray="34 966"
              strokeLinecap="round"
              className="ologs-orbit-light-trail"
            />
            <circle
              cx="450"
              cy="380"
              r="240"
              pathLength="1000"
              stroke="#8DC1F5"
              strokeOpacity="0.32"
              strokeWidth="5"
              strokeDasharray="26 974"
              strokeLinecap="round"
              className="ologs-orbit-light-mid"
            />
            <circle
              cx="450"
              cy="380"
              r="240"
              pathLength="1000"
              stroke="#B8DDFF"
              strokeOpacity="0.68"
              strokeWidth="3"
              strokeDasharray="12 988"
              strokeLinecap="round"
              className="ologs-orbit-light-core"
            />
            <circle
              cx="450"
              cy="380"
              r="240"
              pathLength="1000"
              stroke="#1F66B5"
              strokeOpacity="0.95"
              strokeWidth="7"
              strokeDasharray="0.1 999.9"
              strokeLinecap="round"
              className="ologs-orbit-light-dot"
            />
          </g>

          {ORBIT_NODES.map((node, index) => {
            const isActive = index === activeIndex;
            const connectorLength = Math.hypot(node.x - 450, node.y - 380);
            return (
              <g key={node.id}>
                <line
                  data-orbit-connector={node.id}
                  x1="450"
                  y1="380"
                  x2={node.x}
                  y2={node.y}
                  stroke={isActive ? '#102B50' : '#1F66B5'}
                  strokeOpacity={isActive ? '0.95' : '0.42'}
                  strokeWidth={isActive ? '3' : '2.5'}
                  strokeLinecap="round"
                  className={isActive ? 'ologs-connector-active' : 'ologs-orbit-connector'}
                  style={
                    {
                      '--connector-len': `${connectorLength.toFixed(1)}`,
                    } as React.CSSProperties
                  }
                />
                {isActive && (
                  <circle
                    cx="450"
                    cy="380"
                    r="5"
                    fill="#1F66B5"
                    className="ologs-connector-dot"
                    style={
                      {
                        '--travel-x': `${node.x - 450}px`,
                        '--travel-y': `${node.y - 380}px`,
                      } as React.CSSProperties
                    }
                  />
                )}
              </g>
            );
          })}

          <ellipse
            cx="450"
            cy="380"
            rx="230"
            ry="125"
            transform="rotate(32 450 380)"
            stroke="#1F66B5"
            strokeOpacity="0.55"
            strokeWidth="2.5"
          />
          <ellipse
            cx="450"
            cy="380"
            rx="230"
            ry="125"
            transform="rotate(-32 450 380)"
            stroke="#1F66B5"
            strokeOpacity="0.55"
            strokeWidth="2.5"
          />
          <circle
            cx="450"
            cy="380"
            r="74"
            fill="#FFFFFF"
            stroke="var(--color-line)"
            strokeWidth="1.5"
          />
        </svg>

        {ORBIT_NODES.map((node, index) => {
          const Icon = node.icon;
          const isActive = index === activeIndex;
          return (
            <button
              key={node.id}
              type="button"
              data-orbit-card={node.id}
              aria-pressed={isActive}
              aria-label={node.label}
              onClick={() => {
                setActiveIndex(index);
                onSelectService?.(node.id);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              className={`ologs-orbit-pill ${isActive ? 'is-active' : ''}`}
              style={{ left: node.left, top: node.top }}
            >
              <span className={`ologs-orbit-pill-icon ${isActive ? 'is-active' : ''}`}>
                <Icon className="h-[62%] w-[62%]" aria-hidden="true" />
              </span>
              <span className="ologs-orbit-pill-label">{node.label}</span>
            </button>
          );
        })}

        <div className="ologs-orbit-hub absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
          <OlogsMark className="ologs-orbit-hub-mark" theme="dark" />
          <span className="ologs-orbit-hub-wordmark font-display font-bold tracking-[0.12em] text-[#102B50]">
            OLOGS
          </span>
        </div>
      </div>

      {/* Mobile (< 768px): Compact 2 × 2 grid of tappable service tiles */}
      <div
        className="ologs-hero-mobile-tiles md:hidden grid grid-cols-2 gap-3"
        role="group"
        aria-label="Ologs integrated technology service pillars"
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
