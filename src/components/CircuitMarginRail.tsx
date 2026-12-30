import React, { useEffect, useRef, useState } from 'react';

interface SectionNode {
  id: string;
  y: number;
  x: number;
  bgColor: string;
  lengthAtNode: number;
}

interface PathSegment {
  y0: number;
  y1: number;
  lenStart: number;
  lenEnd: number;
}

interface TerminalTrace {
  pathD: string;
  length: number;
  startLen: number;
  nodeX: number;
  nodeY: number;
  svgWidth: number;
  bgColor: string;
}

interface RailGeometry {
  width: number;
  height: number;
  mainTop: number;
  maxScroll: number;
  viewportHeight: number;
  pathD: string;
  totalLength: number;
  mainLength: number;
  nodes: SectionNode[];
  segments: PathSegment[];
  terminal: TerminalTrace | null;
}

const DEFAULT_SECTION_IDS = [
  'home',
  'problems',
  'services',
  'industries',
  'methodology',
  'why-ologix',
  'leadership',
  'insights',
  'contact',
] as const;

const EYEBROW_SELECTOR = '[data-backbone-anchor], p.uppercase';

function getOffsetTopRelativeTo(el: HTMLElement, ancestor: HTMLElement): number {
  let y = 0;
  let curr: HTMLElement | null = el;
  while (curr && curr !== ancestor) {
    y += curr.offsetTop;
    curr = curr.offsetParent as HTMLElement | null;
  }
  return y;
}

function getEffectiveBg(section: HTMLElement): string {
  let curr: HTMLElement | null = section;
  while (curr) {
    const bg = window.getComputedStyle(curr).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
      return bg;
    }
    curr = curr.parentElement;
  }
  return window.getComputedStyle(document.documentElement).backgroundColor || '#F7FAFE';
}

function buildCircuitPath(
  points: { y: number; bgColor: string; id: string }[],
  xNode: number,
  xOuter: number,
  xAltOuter: number
): { pathD: string; totalLength: number; nodes: SectionNode[]; segments: PathSegment[] } {
  if (points.length === 0) {
    return { pathD: '', totalLength: 0, nodes: [], segments: [] };
  }

  let currX = xNode;
  let currY = points[0].y;
  let totalLength = 0;
  const cmds: string[] = [`M ${currX.toFixed(1)} ${currY.toFixed(1)}`];
  const segments: PathSegment[] = [];

  const moveTo = (nx: number, ny: number) => {
    const dx = nx - currX;
    const dy = ny - currY;
    const segLen = Math.hypot(dx, dy);
    if (segLen < 0.01) return;
    cmds.push(`L ${nx.toFixed(1)} ${ny.toFixed(1)}`);
    if (ny > currY + 0.01) {
      segments.push({
        y0: currY,
        y1: ny,
        lenStart: totalLength,
        lenEnd: totalLength + segLen,
      });
    }
    totalLength += segLen;
    currX = nx;
    currY = ny;
  };

  const nodes: SectionNode[] = [
    {
      id: points[0].id,
      x: xNode,
      y: points[0].y,
      bgColor: points[0].bgColor,
      lengthAtNode: 0,
    },
  ];

  for (let i = 0; i < points.length - 1; i++) {
    const nextY = points[i + 1].y;
    const span = nextY - currY;

    const laneX = i % 2 === 0 ? xOuter : xAltOuter;
    const rawBend = xNode - laneX;
    const maxSafeBend = Math.max(6, Math.floor((span - 24) / 2));
    const bend = Math.min(rawBend, maxSafeBend);
    const activeLaneX = xNode - bend;

    if (span > 32 && bend >= 4) {
      const isFinalLeg = i === points.length - 2;
      const leadOut = Math.min(28, Math.max(10, Math.floor((span - bend * 2) * 0.12)));
      const leadIn = isFinalLeg
        ? Math.min(Math.max(76, leadOut), Math.max(10, span - bend * 2 - leadOut - 16))
        : Math.min(28, Math.max(10, Math.floor((span - bend * 2) * 0.12)));

      moveTo(xNode, currY + leadOut);
      moveTo(activeLaneX, currY + bend);
      const verticalTarget = nextY - leadIn - bend;
      if (verticalTarget > currY) {
        moveTo(activeLaneX, verticalTarget);
      }
      moveTo(xNode, currY + bend);
      moveTo(xNode, nextY);
    } else {
      moveTo(xNode, nextY);
    }

    nodes.push({
      id: points[i + 1].id,
      x: xNode,
      y: nextY,
      bgColor: points[i + 1].bgColor,
      lengthAtNode: totalLength,
    });
  }

  return {
    pathD: cmds.join(' '),
    totalLength,
    nodes,
    segments,
  };
}

function getLengthForY(segments: PathSegment[], targetY: number, totalLength: number): number {
  if (segments.length === 0) return totalLength;
  if (targetY <= segments[0].y0) return 0;
  const last = segments[segments.length - 1];
  if (targetY >= last.y1) return totalLength;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (targetY <= seg.y1) {
      const span = seg.y1 - seg.y0;
      const ratio = span > 0 ? Math.min(1, Math.max(0, (targetY - seg.y0) / span)) : 1;
      return seg.lenStart + ratio * (seg.lenEnd - seg.lenStart);
    }
  }
  return totalLength;
}

interface CircuitMarginRailProps {
  sectionIds?: readonly string[];
  routeKey?: string;
}

/**
 * Scroll-linked margin backbone rail.
 * - Line drawing writes strokeDashoffset directly to SVG DOM inside a single rAF per scroll frame.
 * - Zero CSS transitions, easing, debounce, throttle, timeouts, or React state updates on scroll.
 * - Zero layout reads (getBoundingClientRect / scrollHeight) inside the scroll callback.
 * - Nodes fade opacity directly in 150ms to match exact bidirectional line progress.
 */
export const CircuitMarginRail: React.FC<CircuitMarginRailProps> = ({
  sectionIds = DEFAULT_SECTION_IDS,
  routeKey = 'home',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const terminalPathRef = useRef<SVGPathElement>(null);
  const nodeFillRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const nodeRingRefs = useRef<Map<string, SVGCircleElement>>(new Map());
  const activeStateRef = useRef<Map<string, boolean>>(new Map());
  const geometryRef = useRef<RailGeometry | null>(null);
  const reducedMotionRef = useRef(false);

  const [geometry, setGeometry] = useState<RailGeometry | null>(null);

  const applyFrameProgress = () => {
    const geo = geometryRef.current;
    const pathEl = pathRef.current;
    if (!geo || !pathEl) return;

    const termPathEl = terminalPathRef.current;
    const setNodeActive = (id: string, active: boolean) => {
      if (activeStateRef.current.get(id) === active) return;
      activeStateRef.current.set(id, active);

      const fillEl = nodeFillRefs.current.get(id);
      if (fillEl) {
        fillEl.style.opacity = active ? '1' : '0';
      }
      const ringEl = nodeRingRefs.current.get(id);
      if (ringEl) {
        ringEl.setAttribute('stroke-opacity', active ? '0.65' : '0.35');
      }
    };

    if (reducedMotionRef.current) {
      pathEl.style.strokeDashoffset = '0';
      if (termPathEl) termPathEl.style.strokeDashoffset = '0';
      for (let i = 0; i < geo.nodes.length; i++) {
        setNodeActive(geo.nodes[i].id, true);
      }
      if (geo.terminal) {
        setNodeActive('contact-card', true);
      }
      return;
    }

    // Pure arithmetic from cached measurements + window.scrollY (zero layout reads on scroll)
    const scrollY = window.scrollY;
    const nearBottom = geo.maxScroll > 0 && scrollY >= geo.maxScroll - 8;

    let drawnLength: number;
    if (nearBottom) {
      drawnLength = geo.totalLength;
    } else {
      const viewportLineY = scrollY + geo.viewportHeight * 0.7 - geo.mainTop;
      drawnLength = getLengthForY(geo.segments, viewportLineY, geo.totalLength);
      if (scrollY < 10 && geo.nodes.length > 0) {
        drawnLength = Math.max(drawnLength, Math.min(geo.mainLength, 48));
      }
    }

    const mainDrawn = Math.min(geo.mainLength, Math.max(0, drawnLength));
    pathEl.style.strokeDashoffset = `${(geo.mainLength - mainDrawn).toFixed(2)}`;

    if (termPathEl && geo.terminal) {
      const termDrawn = Math.min(
        geo.terminal.length,
        Math.max(0, drawnLength - geo.terminal.startLen)
      );
      termPathEl.style.strokeDashoffset = `${(geo.terminal.length - termDrawn).toFixed(2)}`;
    }

    // Exact bidirectional node states matching the drawn tip
    for (let i = 0; i < geo.nodes.length; i++) {
      const node = geo.nodes[i];
      const active = i === 0 || drawnLength >= node.lengthAtNode - 4;
      setNodeActive(node.id, active);
    }

    if (geo.terminal) {
      const termActive =
        nearBottom || drawnLength >= geo.terminal.startLen + geo.terminal.length - 4;
      setNodeActive('contact-card', termActive);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mqWide = window.matchMedia('(min-width: 1280px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mqReduced.matches;

    let scrollRafId: number | null = null;
    let measureRafId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let cancelled = false;

    const scheduleScrollUpdate = () => {
      if (scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = null;
        applyFrameProgress();
      });
    };

    const measure = () => {
      if (cancelled) return;
      if (!mqWide.matches) {
        geometryRef.current = null;
        setGeometry(null);
        return;
      }

      const mainEl = hostRef.current?.closest('main') as HTMLElement | null;
      if (!mainEl) return;

      const mainRect = mainEl.getBoundingClientRect();
      const mainTop = mainRect.top + window.scrollY;
      const viewportHeight = window.innerHeight;
      const docScrollHeight = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      const maxScroll = Math.max(0, docScrollHeight - viewportHeight);

      const rawPoints: { id: string; y: number; bgColor: string; contentLeft: number }[] = [];

      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (!section) continue;

        const eyebrow = section.querySelector<HTMLElement>(EYEBROW_SELECTOR);
        const container =
          section.querySelector<HTMLElement>(':scope > div.mx-auto, :scope > div.relative') ??
          section.closest<HTMLElement>('div.mx-auto');
        const containerStyle = container ? window.getComputedStyle(container) : null;
        const padLeft = containerStyle ? parseFloat(containerStyle.paddingLeft) || 0 : 0;
        const contentLeft = container
          ? container.getBoundingClientRect().left - mainRect.left + padLeft
          : 40;

        const y = eyebrow
          ? getOffsetTopRelativeTo(eyebrow, mainEl) + eyebrow.offsetHeight / 2
          : getOffsetTopRelativeTo(section, mainEl) + 128;

        rawPoints.push({
          id,
          y: Math.round(y),
          bgColor: getEffectiveBg(section),
          contentLeft,
        });
      }

      if (rawPoints.length < 2) return;

      const minContentLeft = Math.min(...rawPoints.map((p) => p.contentLeft));
      const marginWidth = Math.max(36, Math.floor(minContentLeft));
      const xNode =
        marginWidth <= 48
          ? Math.max(18, Math.floor(marginWidth - 18))
          : Math.floor(marginWidth - 26);

      const maxBendSpace = Math.max(10, xNode - 10);
      const outerBend =
        marginWidth <= 48
          ? Math.min(11, maxBendSpace)
          : Math.min(34, Math.floor(maxBendSpace * 0.72));
      const altBend =
        marginWidth <= 48 ? outerBend : Math.min(20, Math.floor(outerBend * 0.6));

      const xOuter = xNode - outerBend;
      const xAltOuter = xNode - altBend;

      const built = buildCircuitPath(rawPoints, xNode, xOuter, xAltOuter);

      let terminal: TerminalTrace | null = null;
      let totalLength = built.totalLength;
      const segments = [...built.segments];
      const contactSection = document.getElementById('contact');
      const contactCard = document.querySelector<HTMLElement>('[data-contact-card]');
      const contactNode = built.nodes.find((n) => n.id === 'contact');

      if (contactSection && contactCard && contactNode) {
        const cardRect = contactCard.getBoundingClientRect();
        const cardLeft = Math.round(cardRect.left - mainRect.left);
        const cardTop = Math.round(getOffsetTopRelativeTo(contactCard, mainEl));
        const corridorY = cardTop - 28;
        const startY = corridorY - 24;
        const bendOutX = xNode + 24;
        const bendInX = cardLeft - 28;

        if (cardLeft > xNode + 80 && corridorY > 0) {
          const pts: [number, number][] = [
            [xNode, startY],
            [bendOutX, corridorY],
            [bendInX, corridorY],
            [cardLeft, cardTop],
          ];
          const termCmds = [`M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`];
          let termLen = 0;
          const startLen = built.totalLength;
          for (let i = 0; i < pts.length - 1; i++) {
            const [x0, y0] = pts[i];
            const [x1, y1] = pts[i + 1];
            const segLen = Math.hypot(x1 - x0, y1 - y0);
            termCmds.push(`L ${x1.toFixed(1)} ${y1.toFixed(1)}`);
            segments.push({
              y0: Math.min(y0, y1),
              y1: Math.max(y0, y1, Math.min(y0, y1) + 1),
              lenStart: startLen + termLen,
              lenEnd: startLen + termLen + segLen,
            });
            termLen += segLen;
          }

          terminal = {
            pathD: termCmds.join(' '),
            length: termLen,
            startLen,
            nodeX: cardLeft,
            nodeY: cardTop,
            svgWidth: Math.ceil(mainEl.clientWidth),
            bgColor: getEffectiveBg(contactSection),
          };
          totalLength = startLen + termLen;
        }
      }

      const nextGeo: RailGeometry = {
        width: marginWidth,
        height: Math.ceil(mainEl.scrollHeight),
        mainTop,
        maxScroll,
        viewportHeight,
        pathD: built.pathD,
        totalLength,
        mainLength: built.totalLength,
        nodes: built.nodes,
        segments,
        terminal,
      };

      const prev = geometryRef.current;
      geometryRef.current = nextGeo;

      // Avoid unnecessary React re-renders if only scroll offsets / viewport height changed
      const pathUnchanged =
        prev !== null &&
        prev.width === nextGeo.width &&
        prev.height === nextGeo.height &&
        prev.pathD === nextGeo.pathD &&
        (prev.terminal?.pathD ?? '') === (nextGeo.terminal?.pathD ?? '') &&
        (prev.terminal?.svgWidth ?? 0) === (nextGeo.terminal?.svgWidth ?? 0);

      if (pathUnchanged) {
        applyFrameProgress();
      } else {
        setGeometry(nextGeo);
      }
    };

    const scheduleMeasure = () => {
      if (measureRafId !== null) return;
      measureRafId = window.requestAnimationFrame(() => {
        measureRafId = null;
        measure();
      });
    };

    const setupResizeObserver = () => {
      resizeObserver?.disconnect();
      if (!mqWide.matches) return;
      const mainEl = hostRef.current?.closest('main') as HTMLElement | null;
      if (mainEl && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(scheduleMeasure);
        resizeObserver.observe(mainEl);
      }
    };

    const handleMediaChange = () => {
      reducedMotionRef.current = mqReduced.matches;
      setupResizeObserver();
      measure();
      applyFrameProgress();
    };

    // Capture-phase load catches lazy images anywhere inside the document once loaded
    const handleImageLoad = (event: Event) => {
      if (event.target instanceof HTMLImageElement) {
        scheduleMeasure();
      }
    };

    activeStateRef.current.clear();
    measure();
    setupResizeObserver();

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('load', scheduleMeasure, { passive: true });
    document.addEventListener('load', handleImageLoad, true);
    mqWide.addEventListener('change', handleMediaChange);
    mqReduced.addEventListener('change', handleMediaChange);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) scheduleMeasure();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', scheduleScrollUpdate);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('load', scheduleMeasure);
      document.removeEventListener('load', handleImageLoad, true);
      mqWide.removeEventListener('change', handleMediaChange);
      mqReduced.removeEventListener('change', handleMediaChange);
      resizeObserver?.disconnect();
      if (scrollRafId !== null) window.cancelAnimationFrame(scrollRafId);
      if (measureRafId !== null) window.cancelAnimationFrame(measureRafId);
    };
  }, [routeKey, sectionIds]);

  // Calibrate exact SVG path length and paint frame progress right after geometry renders
  useEffect(() => {
    const pathEl = pathRef.current;
    const geo = geometryRef.current;
    if (!geometry || !geo || !pathEl) return;

    const exactMainLen = pathEl.getTotalLength();
    if (exactMainLen > 0) {
      const lenDelta = exactMainLen - geo.mainLength;
      geo.mainLength = exactMainLen;
      if (geo.terminal) {
        geo.terminal.startLen += lenDelta;
      }
      geo.totalLength = exactMainLen + (geo.terminal?.length ?? 0);
    }

    pathEl.style.strokeDasharray = `${geo.mainLength.toFixed(2)}`;

    const termPathEl = terminalPathRef.current;
    if (termPathEl && geo.terminal) {
      const exactTermLen = termPathEl.getTotalLength();
      if (exactTermLen > 0) {
        geo.terminal.length = exactTermLen;
        geo.totalLength = geo.mainLength + exactTermLen;
      }
      termPathEl.style.strokeDasharray = `${geo.terminal.length.toFixed(2)}`;
    }

    activeStateRef.current.clear();
    applyFrameProgress();
  }, [geometry]);

  const setFillRef = (id: string) => (el: SVGCircleElement | null) => {
    if (el) nodeFillRefs.current.set(id, el);
    else nodeFillRefs.current.delete(id);
  };

  const setRingRef = (id: string) => (el: SVGCircleElement | null) => {
    if (el) nodeRingRefs.current.set(id, el);
    else nodeRingRefs.current.delete(id);
  };

  return (
    <>
      <div
        ref={hostRef}
        aria-hidden="true"
        className="hidden xl:block pointer-events-none select-none absolute inset-y-0 left-0 z-10 overflow-hidden"
        style={{ width: geometry ? `${geometry.width}px` : '40px' }}
      >
        {geometry && (
          <svg
            width={geometry.width}
            height={geometry.height}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="block h-full w-full"
          >
            {/* Scroll-linked 1.5px circuit trace — zero CSS transition */}
            <path
              ref={pathRef}
              d={geometry.pathD}
              stroke="#1F66B5"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: geometry.mainLength.toFixed(2),
                strokeDashoffset: geometry.mainLength.toFixed(2),
                transition: 'none',
              }}
            />

            {/* One 10px (r=5) node aligned beside each section eyebrow label */}
            {geometry.nodes.map((node) => (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <circle r="5" fill={node.bgColor} />
                <circle
                  ref={setFillRef(node.id)}
                  r="5"
                  fill="#1F66B5"
                  fillOpacity="0.35"
                  style={{
                    opacity: 0,
                    transition: reducedMotionRef.current ? 'none' : 'opacity 150ms ease-out',
                  }}
                />
                <circle
                  ref={setRingRef(node.id)}
                  r="5"
                  fill="none"
                  stroke="#1F66B5"
                  strokeWidth="1.5"
                  strokeOpacity="0.35"
                />
              </g>
            ))}
          </svg>
        )}
      </div>

      {/* Terminal branch routing above Contact into a node at the top-left corner of the form card */}
      {geometry?.terminal && (
        <div
          aria-hidden="true"
          className="hidden xl:block pointer-events-none select-none absolute inset-0 z-20 overflow-hidden"
        >
          <svg
            width={geometry.terminal.svgWidth}
            height={geometry.height}
            viewBox={`0 0 ${geometry.terminal.svgWidth} ${geometry.height}`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="block h-full w-full"
          >
            <path
              ref={terminalPathRef}
              d={geometry.terminal.pathD}
              stroke="#1F66B5"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: geometry.terminal.length.toFixed(2),
                strokeDashoffset: geometry.terminal.length.toFixed(2),
                transition: 'none',
              }}
            />
            <g transform={`translate(${geometry.terminal.nodeX}, ${geometry.terminal.nodeY})`}>
              <circle r="5" fill={geometry.terminal.bgColor} />
              <circle
                ref={setFillRef('contact-card')}
                r="5"
                fill="#1F66B5"
                fillOpacity="0.35"
                style={{
                  opacity: 0,
                  transition: reducedMotionRef.current ? 'none' : 'opacity 150ms ease-out',
                }}
              />
              <circle
                ref={setRingRef('contact-card')}
                r="5"
                fill="none"
                stroke="#1F66B5"
                strokeWidth="1.5"
                strokeOpacity="0.35"
              />
            </g>
          </svg>
        </div>
      )}
    </>
  );
};
