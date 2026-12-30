import React, { useEffect, useRef } from 'react';
import { METHODOLOGY_STAGES } from '../data/siteData';
import { computeTimelineProgress } from '../utils/siteLogic';
import { Reveal, useRevealOnce } from './Reveal';

const CIRCLE_DELAY_CLASSES = [
  'ologix-stage-circle-0',
  'ologix-stage-circle-1',
  'ologix-stage-circle-2',
  'ologix-stage-circle-3',
];

const LINE_DELAY_CLASSES = [
  'ologix-stage-line-0',
  'ologix-stage-line-1',
  'ologix-stage-line-2',
];

export const MethodologySection: React.FC = () => {
  const { ref: timelineRef, visible: timelineVisible, instant: timelineInstant } =
    useRevealOnce<HTMLDivElement>();
  const mobileSpineTrackRef = useRef<HTMLDivElement>(null);
  const mobileSpineFillRef = useRef<HTMLDivElement>(null);
  const nodeFillRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Scroll-linked vertical signature backbone line on mobile (< 768px)
  // Writes directly to DOM styles inside rAF — zero React state updates on scroll.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mqMobile = window.matchMedia('(max-width: 767px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;
    let cachedTop = 0;
    let cachedHeight = 0;
    let cachedNodeRatios: number[] = [];

    const measure = () => {
      const container = timelineRef.current;
      const track = mobileSpineTrackRef.current;
      if (!container || !track || !mqMobile.matches) return;

      const circles = Array.from(
        container.querySelectorAll<HTMLElement>('.ologix-methodology-circle')
      );
      if (circles.length < 2) return;

      const firstRect = circles[0].getBoundingClientRect();
      const lastRect = circles[circles.length - 1].getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      const scrollY = window.scrollY;

      const topOffset = firstRect.top + firstRect.height / 2 - containerRect.top;
      const span = Math.max(0, lastRect.top + lastRect.height / 2 - (firstRect.top + firstRect.height / 2));

      track.style.top = `${topOffset.toFixed(1)}px`;
      track.style.height = `${span.toFixed(1)}px`;

      cachedTop = firstRect.top + firstRect.height / 2 + scrollY;
      cachedHeight = span;
      cachedNodeRatios = circles.map((circle) => {
        const r = circle.getBoundingClientRect();
        const center = r.top + r.height / 2 + scrollY;
        return span > 0 ? Math.min(1, Math.max(0, (center - cachedTop) / span)) : 0;
      });
    };

    const applyProgress = () => {
      const fill = mobileSpineFillRef.current;
      if (!fill) return;

      if (!mqMobile.matches || mqReduced.matches) {
        fill.style.transform = 'scaleY(1)';
        nodeFillRefs.current.forEach((node) => {
          if (node) node.style.opacity = '1';
        });
        return;
      }

      const progress = computeTimelineProgress(
        cachedTop - window.scrollY,
        cachedHeight,
        window.innerHeight,
        0.72
      );
      fill.style.transform = `scaleY(${progress.toFixed(4)})`;

      nodeFillRefs.current.forEach((node, idx) => {
        if (!node) return;
        const threshold = cachedNodeRatios[idx] ?? idx / Math.max(1, METHODOLOGY_STAGES.length - 1);
        const isActive = idx === 0 || progress >= threshold - 0.02;
        node.style.opacity = isActive ? '1' : '0';
      });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        applyProgress();
      });
    };

    const onResize = () => {
      measure();
      applyProgress();
    };

    let ro: ResizeObserver | null = null;
    if (timelineRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(timelineRef.current);
    }

    measure();
    applyProgress();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    mqMobile.addEventListener('change', onResize);
    mqReduced.addEventListener('change', onResize);

    if (document.fonts?.ready) {
      document.fonts.ready.then(onResize);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      mqMobile.removeEventListener('change', onResize);
      mqReduced.removeEventListener('change', onResize);
      ro?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [timelineRef]);

  return (
    <section id="methodology" className="bg-[var(--color-mist)] border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal className="flex flex-col gap-4 mb-8 md:mb-12 lg:mb-14 max-w-2xl">
          <div>
            <p className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              How we work
            </p>
            <h2 className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
              Four clear steps from first review to ongoing support.
            </h2>
          </div>
          <p className="text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[60ch]">
            Agreed checkpoints and written sign-offs keep risk low and everyone informed at every step.
          </p>
        </Reveal>

        <div ref={timelineRef} className="ologix-methodology-grid">
          {/* Mobile (< 768px) signature scroll-linked vertical backbone line */}
          <div
            ref={mobileSpineTrackRef}
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute left-[19px] top-5 bottom-5 w-[2px] bg-[#1F66B5]/20 rounded-full"
          >
            <div
              ref={mobileSpineFillRef}
              className="h-full w-full bg-[var(--color-blue)] origin-top rounded-full"
              style={{ transform: 'scaleY(1)', transition: 'none' }}
            />
          </div>

          {METHODOLOGY_STAGES.map((step, idx) => (
            <div
              key={step.stage}
              data-visible={timelineVisible ? 'true' : 'false'}
              data-instant={timelineInstant ? 'true' : undefined}
              className="ologix-methodology-stage ologix-reveal ologix-delay-0"
            >
              <div className="ologix-methodology-node-col">
                <div
                  data-visible={timelineVisible ? 'true' : 'false'}
                  data-instant={timelineInstant ? 'true' : undefined}
                  className={`ologix-methodology-circle ${CIRCLE_DELAY_CLASSES[idx] ?? 'ologix-stage-circle-3'}`}
                >
                  <span className="relative z-10">{step.stage}</span>
                  <span
                    ref={(el) => {
                      nodeFillRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="ologix-methodology-circle-fill"
                  >
                    {step.stage}
                  </span>
                </div>
                {idx < METHODOLOGY_STAGES.length - 1 && (
                  <div className="ologix-methodology-line-track" aria-hidden="true">
                    <span
                      data-visible={timelineVisible ? 'true' : 'false'}
                      data-instant={timelineInstant ? 'true' : undefined}
                      className={`ologix-methodology-line-fill ${LINE_DELAY_CLASSES[idx] ?? 'ologix-stage-line-2'}`}
                    />
                  </div>
                )}
              </div>

              <div className="ologix-methodology-content">
                <h3 className="lg:pt-6 font-display text-[19px] md:text-[21px] font-bold tracking-[-0.015em] text-[var(--color-navy)] leading-[1.22]">
                  {step.title}
                </h3>

                <p className="mt-2.5 md:mt-3 lg:mt-0 lg:pt-3 lg:pb-6 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
                  {step.summary}
                </p>

                <div className="mt-4 md:mt-5 lg:mt-0 pt-3.5 md:pt-4 border-t border-[var(--color-line)] w-full text-[14px] text-[var(--color-body)] leading-relaxed">
                  <span className="font-semibold text-[var(--color-blue)]">Key output:</span>{' '}
                  <span className="text-[var(--color-navy)] font-medium">{step.output}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
