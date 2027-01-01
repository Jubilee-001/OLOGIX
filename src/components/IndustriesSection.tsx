import React, { useCallback, useEffect, useRef, useState } from 'react';
import { INDUSTRIES } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';
import { Pause, Play } from './Icons';

const CARD_DELAYS = ['ologs-delay-50', 'ologs-delay-100', 'ologs-delay-150', 'ologs-delay-200'];
const AUTO_ADVANCE_MS = 6000;
const MANUAL_RESUME_DELAY_MS = 8000;
const SLIDE_DURATION_MS = 400;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Sector-specific architectural isometric icons rendered inline at 72×74.
 * On card hover or keyboard focus, the .signal path redraws once via CSS.
 */
const IndustryIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'financial-services':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 72 74"
          width="72"
          height="74"
          aria-hidden="true"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="block h-[74px] w-[72px] shrink-0"
        >
          <path d="M36 48L66 58L36 68L6 58Z" fill="#EAF3FD" stroke="#8DC1F5" />
          <path d="M6 58v4l30 10 30-10v-4" fill="none" stroke="#8DC1F5" />
          <path d="M36 8L58 21H14Z" fill="#0F2A4F" />
          <circle cx="36" cy="17" r="2.5" fill="#8DC1F5" />
          <rect x="17" y="24" width="7" height="25" fill="#1F66B5" />
          <rect x="32.5" y="24" width="7" height="25" fill="#1F66B5" />
          <rect x="48" y="24" width="7" height="25" fill="#1F66B5" />
          <path
            className="signal"
            pathLength="100"
            d="M15 53h42"
            fill="none"
            stroke="#0F2A4F"
            strokeWidth="5"
          />
        </svg>
      );
    case 'manufacturing-logistics':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 72 74"
          width="72"
          height="74"
          aria-hidden="true"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="block h-[74px] w-[72px] shrink-0"
        >
          <path d="M36 48L66 58L36 68L6 58Z" fill="#EAF3FD" stroke="#8DC1F5" />
          <path d="M6 58v4l30 10 30-10v-4" fill="none" stroke="#8DC1F5" />
          <path d="M10 56V30l13 8v-8l13 8V14h8v42Z" fill="#0F2A4F" />
          <rect x="15" y="44" width="6" height="6" fill="#8DC1F5" />
          <rect x="27" y="44" width="6" height="6" fill="#8DC1F5" />
          <path d="M50 34l13 6-13 6-13-6Z" fill="#8DC1F5" />
          <path d="M37 40l13 6v14l-13-6Z" fill="#1F66B5" />
          <path d="M63 40l-13 6v14l13-6Z" fill="#17508F" />
          <path
            className="signal"
            pathLength="100"
            d="M46 11c3-5 8 0 12-5"
            fill="none"
            stroke="#1F66B5"
            strokeWidth="2"
          />
        </svg>
      );
    case 'healthcare-education':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 72 74"
          width="72"
          height="74"
          aria-hidden="true"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="block h-[74px] w-[72px] shrink-0"
        >
          <path d="M36 48L66 58L36 68L6 58Z" fill="#EAF3FD" stroke="#8DC1F5" />
          <path d="M6 58v4l30 10 30-10v-4" fill="none" stroke="#8DC1F5" />
          <path d="M36 8L65 20L36 32L7 20Z" fill="#0F2A4F" />
          <path d="M20 27v12c9 7 23 7 32 0V27l-16 7Z" fill="#1F66B5" />
          <path d="M60 22v17" stroke="#1F66B5" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 72 74"
          width="72"
          height="74"
          aria-hidden="true"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="block h-[74px] w-[72px] shrink-0"
        >
          <path d="M36 48L66 58L36 68L6 58Z" fill="#EAF3FD" stroke="#8DC1F5" />
          <path d="M6 58v4l30 10 30-10v-4" fill="none" stroke="#8DC1F5" />
          <rect x="14" y="20" width="19" height="37" fill="#0F2A4F" />
          <rect x="39" y="31" width="19" height="26" fill="#1F66B5" />
          <rect x="18" y="26" width="4" height="4" fill="#8DC1F5" />
          <rect x="18" y="35" width="4" height="4" fill="#8DC1F5" />
          <rect x="18" y="44" width="4" height="4" fill="#8DC1F5" />
          <rect x="25" y="26" width="4" height="4" fill="#8DC1F5" />
          <rect x="25" y="35" width="4" height="4" fill="#8DC1F5" />
          <rect x="25" y="44" width="4" height="4" fill="#8DC1F5" />
          <rect x="43" y="37" width="4" height="4" fill="#FFFFFF" />
          <rect x="43" y="46" width="4" height="4" fill="#FFFFFF" />
          <rect x="50" y="37" width="4" height="4" fill="#FFFFFF" />
          <rect x="50" y="46" width="4" height="4" fill="#FFFFFF" />
          <path
            className="signal"
            pathLength="100"
            d="M23.5 20V9h25v22"
            fill="none"
            stroke="#1F66B5"
            strokeWidth="2"
          />
          <circle cx="23.5" cy="9" r="3" fill="#1F66B5" />
          <circle cx="48.5" cy="9" r="3" fill="#1F66B5" />
        </svg>
      );
  }
};

/**
 * Small sector-specific architectural line patterns revealed in the top-right
 * corner on card hover or keyboard focus. Purely decorative (aria-hidden).
 */
const SectorCornerPattern: React.FC<{ id: string }> = ({ id }) => {
  const baseClass =
    'pointer-events-none absolute top-0 right-0 h-[88px] w-[88px] opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none';

  switch (id) {
    case 'financial-services':
      return (
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none" className={baseClass} aria-hidden="true">
          <path d="M28 0V20H48V40H68V60H88" stroke="#8DC1F5" strokeWidth="1.25" strokeOpacity="0.65" />
          <path d="M48 0V20H68V40H88" stroke="#1F66B5" strokeWidth="1.25" strokeOpacity="0.32" />
          <path d="M68 0V20H88" stroke="#1F66B5" strokeWidth="1.25" strokeOpacity="0.22" />
          <line x1="28" y1="20" x2="88" y2="20" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.45" />
          <line x1="68" y1="0" x2="68" y2="60" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="48" cy="20" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
          <circle cx="68" cy="40" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
          <rect x="68" y="0" width="20" height="20" fill="#1F66B5" fillOpacity="0.045" />
        </svg>
      );
    case 'manufacturing-logistics':
      return (
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none" className={baseClass} aria-hidden="true">
          <path d="M24 0L44 20H88" stroke="#8DC1F5" strokeWidth="1.25" strokeOpacity="0.6" />
          <path d="M42 0L60 18L48 30L66 48H88" stroke="#1F66B5" strokeWidth="1.25" strokeOpacity="0.3" />
          <path d="M60 0L88 28" stroke="#1F66B5" strokeWidth="1.25" strokeOpacity="0.24" />
          <path d="M56 32L72 32L88 48" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="44" cy="20" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
          <circle cx="66" cy="48" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
          <polygon points="72,0 88,0 88,16" fill="#1F66B5" fillOpacity="0.045" />
        </svg>
      );
    case 'healthcare-education':
      return (
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none" className={baseClass} aria-hidden="true">
          <path d="M88 24A24 24 0 0 1 64 0" stroke="#1F66B5" strokeWidth="1.25" strokeOpacity="0.28" />
          <path d="M88 42A42 42 0 0 1 46 0" stroke="#8DC1F5" strokeWidth="1.25" strokeOpacity="0.6" />
          <path d="M88 60A60 60 0 0 1 28 0" stroke="#1F66B5" strokeWidth="1" strokeOpacity="0.18" />
        </svg>
      );
    default:
      return (
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none" className={baseClass} aria-hidden="true">
          <rect x="40" y="0" width="24" height="20" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.55" />
          <rect x="64" y="0" width="24" height="20" fill="#1F66B5" fillOpacity="0.04" stroke="#1F66B5" strokeWidth="1.1" strokeOpacity="0.28" />
          <rect x="52" y="20" width="18" height="20" stroke="#1F66B5" strokeWidth="1.1" strokeOpacity="0.24" />
          <rect x="70" y="20" width="18" height="20" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.55" />
          <rect x="70" y="40" width="18" height="20" fill="#1F66B5" fillOpacity="0.04" stroke="#8DC1F5" strokeWidth="1" strokeOpacity="0.45" />
          <line x1="26" y1="20" x2="88" y2="20" stroke="#1F66B5" strokeWidth="1" strokeOpacity="0.2" />
          <circle cx="52" cy="20" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
          <circle cx="70" cy="40" r="2.25" fill="#1F66B5" fillOpacity="0.45" />
        </svg>
      );
  }
};

export const IndustriesSection: React.FC = () => {
  const { ref: gridRef, visible: gridVisible, instant: gridInstant } = useRevealOnce<HTMLDivElement>();
  const [activeSlide, setActiveSlide] = useState(0);
  const [timerCycle, setTimerCycle] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isTouching, setIsTouching] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInCooldown, setIsInCooldown] = useState(false);
  const [centeredSlide, setCenteredSlide] = useState<number | null>(0);
  const [leavingSlide, setLeavingSlide] = useState<number | null>(null);
  const [supportsAtProperty, setSupportsAtProperty] = useState(true);

  const activeSlideRef = useRef(0);
  const centeredSlideRef = useRef<number | null>(0);
  const leavingTimerRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const slideRafRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef<'auto' | 'dot' | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const cooldownTimerRef = useRef<number | null>(null);
  const remainingMsRef = useRef(AUTO_ADVANCE_MS);
  const tickStartedAtRef = useRef<number | null>(null);
  const isTouchingRef = useRef(false);
  const touchStartLeftRef = useRef(0);
  const manualScrolledDuringTouchRef = useRef(false);
  const lastProgrammaticLeftRef = useRef(0);
  const ignoreScrollUntilRef = useRef(0);

  useEffect(() => {
    activeSlideRef.current = activeSlide;
  }, [activeSlide]);

  useEffect(() => {
    isTouchingRef.current = isTouching;
  }, [isTouching]);

  // Watch mobile breakpoint, reduced-motion preference, and CSS @property support
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setSupportsAtProperty(typeof window.CSSPropertyRule !== 'undefined');

    const mobileMq = window.matchMedia('(max-width: 767px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncMobile = () => setIsMobile(mobileMq.matches);
    const syncMotion = () => setPrefersReducedMotion(motionMq.matches);

    syncMobile();
    syncMotion();

    mobileMq.addEventListener('change', syncMobile);
    motionMq.addEventListener('change', syncMotion);
    return () => {
      mobileMq.removeEventListener('change', syncMobile);
      motionMq.removeEventListener('change', syncMotion);
    };
  }, []);

  // Track browser tab visibility
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncVisibility = () => setIsTabVisible(!document.hidden);
    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  // Track whether the carousel is currently on screen
  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [gridRef]);

  const updateCenteredSlide = useCallback((next: number | null) => {
    const prev = centeredSlideRef.current;
    if (prev === next) return;
    if (leavingTimerRef.current !== null) {
      window.clearTimeout(leavingTimerRef.current);
      leavingTimerRef.current = null;
    }
    if (prev !== null && prev !== next) {
      setLeavingSlide(prev);
      leavingTimerRef.current = window.setTimeout(() => {
        leavingTimerRef.current = null;
        setLeavingSlide(null);
      }, 220);
    } else if (next !== null) {
      setLeavingSlide(null);
    }
    centeredSlideRef.current = next;
    setCenteredSlide(next);
  }, []);

  const cancelSlideAnimation = useCallback(() => {
    if (slideRafRef.current !== null) {
      window.cancelAnimationFrame(slideRafRef.current);
      slideRafRef.current = null;
    }
    const el = gridRef.current;
    if (el) {
      el.style.scrollSnapType = '';
    }
    programmaticScrollRef.current = null;
  }, [gridRef]);

  const animateCarouselTo = useCallback(
    (index: number, options: { instant: boolean; source: 'auto' | 'dot' }) => {
      const el = gridRef.current;
      if (!el) return;
      const target = el.children[index] as HTMLElement | undefined;
      if (!target) return;

      cancelSlideAnimation();

      const maxLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const targetLeft = Math.max(
        0,
        Math.min(maxLeft, target.offsetLeft - (el.clientWidth - target.offsetWidth) / 2)
      );

      setActiveSlide(index);

      if (options.instant || Math.abs(targetLeft - el.scrollLeft) < 1) {
        lastProgrammaticLeftRef.current = targetLeft;
        ignoreScrollUntilRef.current = performance.now() + 120;
        el.scrollLeft = targetLeft;
        updateCenteredSlide(index);
        return;
      }

      updateCenteredSlide(null);
      programmaticScrollRef.current = options.source;
      lastProgrammaticLeftRef.current = targetLeft;
      el.style.scrollSnapType = 'none';
      const startLeft = el.scrollLeft;
      const delta = targetLeft - startLeft;
      const startTime = performance.now();

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / SLIDE_DURATION_MS);
        const nextLeft = startLeft + delta * easeOutCubic(progress);
        el.scrollLeft = nextLeft;

        if (progress < 1) {
          slideRafRef.current = window.requestAnimationFrame(step);
        } else {
          lastProgrammaticLeftRef.current = targetLeft;
          ignoreScrollUntilRef.current = performance.now() + 120;
          el.scrollLeft = targetLeft;
          el.style.scrollSnapType = '';
          slideRafRef.current = null;
          programmaticScrollRef.current = null;
          updateCenteredSlide(index);
        }
      };

      slideRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelSlideAnimation, gridRef, updateCenteredSlide]
  );

  const enterManualCooldown = useCallback(() => {
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    remainingMsRef.current = AUTO_ADVANCE_MS;
    tickStartedAtRef.current = null;
    setTimerCycle((c) => c + 1);
    setIsInCooldown(true);

    cooldownTimerRef.current = window.setTimeout(() => {
      cooldownTimerRef.current = null;
      setIsInCooldown(false);
    }, MANUAL_RESUME_DELAY_MS);
  }, []);

  // Track horizontal scrolling, touch, wheel, and focus interactions on the carousel
  useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof window === 'undefined') return;

    const getNearestCentered = () => {
      const viewportCenter = el.scrollLeft + el.clientWidth / 2;
      let nearest = 0;
      let minDist = Number.POSITIVE_INFINITY;
      for (let i = 0; i < el.children.length; i++) {
        const child = el.children[i] as HTMLElement;
        const childCenter = child.offsetLeft + child.offsetWidth / 2;
        const dist = Math.abs(childCenter - viewportCenter);
        if (dist < minDist) {
          minDist = dist;
          nearest = i;
        }
      }
      return { nearest, minDist };
    };

    const handleScroll = () => {
      if (programmaticScrollRef.current === null) {
        const isTrailingProgrammatic =
          !isTouchingRef.current &&
          performance.now() <= ignoreScrollUntilRef.current &&
          Math.abs(el.scrollLeft - lastProgrammaticLeftRef.current) <= 2;

        if (!isTrailingProgrammatic) {
          if (isTouchingRef.current) {
            manualScrolledDuringTouchRef.current = true;
          }
          enterManualCooldown();
        }
      }

      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        if (programmaticScrollRef.current !== null) return;
        const { nearest, minDist } = getNearestCentered();
        setActiveSlide((prev) => (prev === nearest ? prev : nearest));
        updateCenteredSlide(minDist <= 20 ? nearest : null);
      });
    };

    const handleTouchStart = () => {
      ignoreScrollUntilRef.current = 0;
      if (programmaticScrollRef.current !== null) {
        cancelSlideAnimation();
      }
      touchStartLeftRef.current = el.scrollLeft;
      manualScrolledDuringTouchRef.current = false;
      setIsTouching(true);
    };

    const handleTouchEnd = () => {
      setIsTouching(false);
      if (
        manualScrolledDuringTouchRef.current ||
        Math.abs(el.scrollLeft - touchStartLeftRef.current) > 2
      ) {
        manualScrolledDuringTouchRef.current = false;
        enterManualCooldown();
      }
    };

    const handleWheel = () => {
      ignoreScrollUntilRef.current = 0;
      if (programmaticScrollRef.current !== null) {
        cancelSlideAnimation();
      }
    };

    const handleFocusIn = () => setIsFocused(true);
    const handleFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !el.contains(next)) {
        setIsFocused(false);
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    el.addEventListener('wheel', handleWheel, { passive: true });
    el.addEventListener('focusin', handleFocusIn);
    el.addEventListener('focusout', handleFocusOut);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('focusin', handleFocusIn);
      el.removeEventListener('focusout', handleFocusOut);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, [cancelSlideAnimation, enterManualCooldown, gridRef, updateCenteredSlide]);

  // Cleanup active timers/animations on unmount
  useEffect(() => {
    return () => {
      cancelSlideAnimation();
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
      }
      if (leavingTimerRef.current !== null) {
        window.clearTimeout(leavingTimerRef.current);
      }
    };
  }, [cancelSlideAnimation]);

  const isAutoAllowed = isMobile && !prefersReducedMotion;
  const isBorderPaused = isUserPaused || !isInView || !isTabVisible || isTouching || isFocused;
  const borderMode = prefersReducedMotion || !supportsAtProperty ? 'plain' : 'animated';
  const shouldTick =
    isAutoAllowed &&
    !isUserPaused &&
    isInView &&
    isTabVisible &&
    !isTouching &&
    !isFocused &&
    !isInCooldown;

  // Synchronized 6-second auto-advance timer with pause/resume accounting
  useEffect(() => {
    if (!shouldTick) {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      if (tickStartedAtRef.current !== null) {
        const elapsed = performance.now() - tickStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        tickStartedAtRef.current = null;
      }
      return;
    }

    const waitMs = Math.max(16, remainingMsRef.current);
    tickStartedAtRef.current = performance.now();

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      tickStartedAtRef.current = null;
      remainingMsRef.current = AUTO_ADVANCE_MS;
      const nextIdx = (activeSlideRef.current + 1) % INDUSTRIES.length;
      setTimerCycle((c) => c + 1);
      animateCarouselTo(nextIdx, { instant: false, source: 'auto' });
    }, waitMs);

    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      if (tickStartedAtRef.current !== null) {
        const elapsed = performance.now() - tickStartedAtRef.current;
        remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
        tickStartedAtRef.current = null;
      }
    };
  }, [animateCarouselTo, shouldTick, timerCycle]);

  const handleDotClick = (index: number) => {
    animateCarouselTo(index, { instant: prefersReducedMotion, source: 'dot' });
    if (!prefersReducedMotion) {
      enterManualCooldown();
    }
  };

  const handleToggleAutoPlay = () => {
    if (prefersReducedMotion) return;
    if (isUserPaused) {
      if (cooldownTimerRef.current !== null) {
        window.clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
      setIsInCooldown(false);
      remainingMsRef.current = AUTO_ADVANCE_MS;
      tickStartedAtRef.current = null;
      setTimerCycle((c) => c + 1);
      setIsUserPaused(false);
    } else {
      setIsUserPaused(true);
    }
  };

  return (
    <section id="industries" className="overflow-x-clip bg-[var(--color-white)] border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal sequence className="max-w-2xl mb-8 md:mb-12">
          <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            Industries
          </p>
          <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
            Who we work with
          </h2>
        </Reveal>

        <div className="-mx-5 md:contents">
          <div
            ref={gridRef}
            data-visible={gridVisible ? 'true' : 'false'}
            data-instant={gridInstant ? 'true' : undefined}
            data-motion-carousel="true"
            className="ologs-industries-grid"
            role="region"
            aria-label="Industries served"
          >
            {INDUSTRIES.map((industry, idx) => (
              <div
                key={industry.id}
                data-visible={gridVisible ? 'true' : 'false'}
                data-instant={gridInstant ? 'true' : undefined}
                className={`ologs-reveal ologs-industries-item ${CARD_DELAYS[idx] ?? 'ologs-delay-200'}`}
              >
                <article
                  tabIndex={0}
                  data-centered={centeredSlide === idx ? 'true' : 'false'}
                  data-leaving={leavingSlide === idx ? 'true' : 'false'}
                  data-border-mode={borderMode}
                  data-border-paused={isBorderPaused ? 'true' : 'false'}
                  className="group ologs-industries-card relative flex flex-col h-full rounded-[12px] bg-[var(--color-white)] border border-[var(--color-line)] p-5 md:p-6 transition-[transform,border-color] duration-200 ease-out focus-visible:-translate-y-1 focus-visible:border-[var(--color-blue)] motion-reduce:transition-none motion-reduce:focus-visible:translate-y-0 min-w-0"
                >
                  <div
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[11px]"
                    aria-hidden="true"
                  >
                    <SectorCornerPattern id={industry.id} />
                  </div>

                  <div className="relative z-10 flex items-center justify-start pb-5 border-b border-[var(--color-pale)]">
                    <IndustryIcon id={industry.id} />
                  </div>

                  <h3 className="relative z-10 pt-5 font-display text-[19px] md:text-[20px] font-semibold leading-[1.25] tracking-[-0.015em] text-[var(--color-navy)]">
                    {industry.title}
                  </h3>

                  <p className="relative z-10 pt-4 md:pt-2.5 text-[16px] leading-[1.55] tracking-[0.002em] text-[var(--color-body)]">
                    {industry.summary}
                  </p>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile carousel pagination dots with timer fill and 44px pause/play button */}
        <div
          className="md:hidden mt-4 flex items-center justify-center gap-1"
          aria-label="Industry cards pagination"
        >
          <div className="flex items-center justify-center">
            {INDUSTRIES.map((industry, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={industry.id}
                  type="button"
                  onClick={() => handleDotClick(idx)}
                  aria-label={`View ${industry.title}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="inline-flex h-11 min-w-[28px] items-center justify-center px-1.5 cursor-pointer"
                >
                  {isActive ? (
                    <span className="relative block h-2 w-7 overflow-hidden rounded-full bg-[var(--color-line)]">
                      {prefersReducedMotion ? (
                        <span className="absolute inset-0 rounded-full bg-[var(--color-blue)]" />
                      ) : isInCooldown ? (
                        <span className="absolute inset-0 origin-left scale-x-0 rounded-full bg-[var(--color-blue)]" />
                      ) : (
                        <span
                          key={`${activeSlide}-${timerCycle}`}
                          className="ologs-dot-progress-fill absolute inset-0 rounded-full bg-[var(--color-blue)]"
                          style={{ animationPlayState: shouldTick ? 'running' : 'paused' }}
                        />
                      )}
                    </span>
                  ) : (
                    <span className="block h-2 w-2 rounded-full bg-[var(--color-line)] transition-colors duration-200 motion-reduce:transition-none" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleAutoPlay}
            disabled={prefersReducedMotion}
            aria-pressed={isUserPaused}
            aria-label={
              prefersReducedMotion
                ? 'Auto-advance disabled due to reduced motion'
                : isUserPaused
                ? 'Play industry carousel'
                : 'Pause industry carousel'
            }
            className="ml-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--color-navy)] cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-line)] bg-[var(--color-white)] transition-colors duration-200 motion-reduce:transition-none">
              {isUserPaused || prefersReducedMotion ? (
                <Play className="h-3 w-3 translate-x-[0.5px] fill-current" strokeWidth={2} />
              ) : (
                <Pause className="h-3 w-3 fill-current" strokeWidth={2} />
              )}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};

