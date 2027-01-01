import React, { useEffect, useRef, useState } from 'react';
import { WHY_HIGHLIGHTS } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';

const CARD_DELAYS = ['ologs-delay-50', 'ologs-delay-100', 'ologs-delay-150', 'ologs-delay-200'];

interface CountUpMetricProps {
  value: string;
  active: boolean;
  instant: boolean;
}

const COUNT_TARGETS: Record<string, { end: number; decimals: number; suffix: string }> = {
  '99.98%': { end: 99.98, decimals: 2, suffix: '%' },
  '100%': { end: 100, decimals: 0, suffix: '%' },
};

const CountUpMetric: React.FC<CountUpMetricProps> = ({ value, active, instant }) => {
  const target = COUNT_TARGETS[value];
  // Final value is always rendered initially in the HTML (and for no-JS / reduced-motion)
  const [display, setDisplay] = useState<string>(value);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (!target || !active || instant || hasRunRef.current) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    hasRunRef.current = true;
    setIsAnimating(true);
    const duration = 900;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / duration));
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target.end * eased;
      const formatted =
        target.decimals > 0
          ? current.toFixed(target.decimals)
          : String(Math.round(current));
      setDisplay(`${formatted}${target.suffix}`);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
        setIsAnimating(false);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, active, instant, value]);

  if (!target || !isAnimating) {
    return <>{value}</>;
  }

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{display}</span>
    </>
  );
};

export const WhyOlogs: React.FC = () => {
  const { ref: gridRef, visible: gridVisible, instant: gridInstant } =
    useRevealOnce<HTMLDivElement>();

  return (
    <section
      id="why-ologs"
      className="relative overflow-x-clip bg-[var(--color-navy)] border-b border-[#2C4A75]"
    >
      {/* Faint edge circuit traces framing the dark navy section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          width="1440"
          height="720"
          className="h-full w-full"
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <g
            stroke="#8DC1F5"
            strokeOpacity="0.14"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Top-left edge trace */}
            <path d="M0 96 H72 L112 136 H164" />
            <circle cx="169" cy="136" r="3.5" fill="#0F2A4F" />

            {/* Bottom-left edge trace */}
            <path d="M0 634 H110 L152 592 H214" />
            <circle cx="219" cy="592" r="3.5" fill="#0F2A4F" />

            {/* Top-right edge trace */}
            <path d="M1440 68 H1312 L1264 116 H1192" />
            <circle cx="1187" cy="116" r="3.5" fill="#0F2A4F" />
            <path d="M1440 102 H1358 L1320 140" />

            {/* Bottom-right edge trace */}
            <path d="M1440 644 H1286 L1242 600 H1176" />
            <circle cx="1171" cy="600" r="3.5" fill="#0F2A4F" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-14 items-start">
          {/* Left intro — sticky on desktop */}
          <Reveal sequence className="lg:col-span-4 lg:sticky lg:top-28 self-start min-w-0">
            <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-sky)] uppercase">
              Why Ologs
            </p>
            <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-white)]">
              Built to stay reliable, run with clarity.
            </h2>
            <p data-reveal-step="text" className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[#C5D5EA] max-w-[60ch]">
              The true test of a technology partner comes long after launch day. Every project is built around clear ownership, written records and dependable uptime.
            </p>
          </Reveal>

          {/* Right 2x2 grid with thin section dividers, 40px padding, and 56px sky numerals */}
          <div
            ref={gridRef}
            className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 border-t border-[#2C4A75] min-w-0"
          >
            {WHY_HIGHLIGHTS.map((item, idx) => (
              <div
                key={item.index}
                data-visible={gridVisible ? 'true' : 'false'}
                data-instant={gridInstant ? 'true' : undefined}
                className={`ologs-reveal ${CARD_DELAYS[idx] ?? 'ologs-delay-200'} p-5 md:p-[40px] border-b border-[#2C4A75] min-w-0 ${
                  idx % 2 === 0 ? 'sm:border-r sm:border-r-[#2C4A75]' : ''
                }`}
              >
                <div className="font-display text-[44px] lg:text-[48px] xl:text-[56px] font-bold tracking-[-0.03em] text-[var(--color-sky)] tabular leading-none whitespace-nowrap">
                  <CountUpMetric
                    value={item.metric}
                    active={gridVisible}
                    instant={gridInstant}
                  />
                </div>
                <p className="mt-3 text-[14px] font-medium text-[#C5D5EA]">
                  {item.metricLabel}
                </p>

                <h3 className="mt-7 font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.015em] text-[var(--color-white)] leading-[1.22]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[#C5D5EA]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
