import React, { useEffect, useRef, useState } from 'react';
import {
  Network,
  Layers,
  Code2,
  ShieldCheck,
  FileText,
  ChevronDown,
} from './Icons';
import { SERVICE_PILLARS, type ServiceId, type ServicePillar } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';

const SERVICE_ICONS: Record<ServiceId, React.FC<{ className?: string }>> = {
  'network-infrastructure': Network,
  'hardware-software': Layers,
  'application-development': Code2,
  'managed-technology': ShieldCheck,
};

const SERVICE_DELAYS = [
  'ologs-delay-50',
  'ologs-delay-100',
  'ologs-delay-150',
  'ologs-delay-200',
];

interface ServiceIllustrationProps {
  id: ServiceId;
  visible: boolean;
  instant: boolean;
}

const ServiceIllustration: React.FC<ServiceIllustrationProps> = ({
  id,
  visible,
  instant,
}) => {
  const drawProps = (len: number, delayClass = 'ologs-delay-0') => ({
    'data-visible': visible ? 'true' : 'false',
    'data-instant': instant ? 'true' : undefined,
    className: `ologs-stroke-draw ${delayClass}`,
    style: { '--stroke-len': String(len) } as React.CSSProperties,
  });

  if (id === 'network-infrastructure') {
    return (
      <svg
        width="160"
        height="112"
        viewBox="0 0 160 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-full h-auto"
      >
        <g stroke="#8DC1F5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="80" y1="56" x2="32" y2="26" {...drawProps(60, 'ologs-delay-0')} />
          <line x1="80" y1="56" x2="128" y2="24" {...drawProps(62, 'ologs-delay-50')} />
          <line x1="80" y1="56" x2="136" y2="74" {...drawProps(62, 'ologs-delay-100')} />
          <line x1="80" y1="56" x2="78" y2="96" {...drawProps(44, 'ologs-delay-100')} />
          <line x1="80" y1="56" x2="26" y2="78" {...drawProps(62, 'ologs-delay-150')} />
          <line x1="32" y1="26" x2="128" y2="24" {...drawProps(100, 'ologs-delay-150')} strokeOpacity="0.6" />
          <line x1="26" y1="78" x2="78" y2="96" {...drawProps(60, 'ologs-delay-200')} strokeOpacity="0.6" />
        </g>
        <g stroke="#1F66B5" strokeWidth="1.5" fill="#FFFFFF">
          <circle cx="32" cy="26" r="7" {...drawProps(46, 'ologs-delay-50')} />
          <circle cx="128" cy="24" r="7" {...drawProps(46, 'ologs-delay-100')} />
          <circle cx="136" cy="74" r="6" {...drawProps(40, 'ologs-delay-150')} />
          <circle cx="78" cy="96" r="6" {...drawProps(40, 'ologs-delay-150')} />
          <circle cx="26" cy="78" r="6" {...drawProps(40, 'ologs-delay-200')} />
          <circle cx="80" cy="56" r="11" fill="#EAF3FD" {...drawProps(72, 'ologs-delay-0')} />
        </g>
        <circle cx="80" cy="56" r="3.5" fill="#1F66B5" />
      </svg>
    );
  }

  if (id === 'hardware-software') {
    return (
      <svg
        width="160"
        height="112"
        viewBox="0 0 160 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-full h-auto"
      >
        <g stroke="#1F66B5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="22" y="14" width="116" height="22" rx="5" fill="#EAF3FD" {...drawProps(276, 'ologs-delay-0')} />
          <rect x="22" y="45" width="116" height="22" rx="5" fill="#FFFFFF" {...drawProps(276, 'ologs-delay-100')} />
          <rect x="22" y="76" width="116" height="22" rx="5" fill="#FFFFFF" {...drawProps(276, 'ologs-delay-150')} />
        </g>
        <g stroke="#8DC1F5" strokeWidth="1.5" strokeLinecap="round">
          <line x1="56" y1="25" x2="122" y2="25" {...drawProps(68, 'ologs-delay-50')} />
          <line x1="56" y1="56" x2="112" y2="56" {...drawProps(58, 'ologs-delay-150')} />
          <line x1="56" y1="87" x2="104" y2="87" {...drawProps(50, 'ologs-delay-200')} />
        </g>
        <g fill="#1F66B5">
          <circle cx="36" cy="25" r="2.5" />
          <circle cx="45" cy="25" r="2.5" fill="#8DC1F5" />
          <circle cx="36" cy="56" r="2.5" />
          <circle cx="45" cy="56" r="2.5" fill="#8DC1F5" />
          <circle cx="36" cy="87" r="2.5" />
          <circle cx="45" cy="87" r="2.5" fill="#8DC1F5" />
        </g>
      </svg>
    );
  }

  if (id === 'application-development') {
    return (
      <svg
        width="160"
        height="112"
        viewBox="0 0 160 112"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-full h-auto"
      >
        <rect
          x="18"
          y="14"
          width="124"
          height="84"
          rx="7"
          fill="#FFFFFF"
          stroke="#1F66B5"
          strokeWidth="1.5"
          {...drawProps(416, 'ologs-delay-0')}
        />
        <line
          x1="18"
          y1="34"
          x2="142"
          y2="34"
          stroke="#1F66B5"
          strokeWidth="1.5"
          {...drawProps(126, 'ologs-delay-50')}
        />
        <g fill="#8DC1F5">
          <circle cx="31" cy="24" r="2.5" fill="#1F66B5" />
          <circle cx="41" cy="24" r="2.5" />
          <circle cx="51" cy="24" r="2.5" />
        </g>
        <line
          x1="54"
          y1="34"
          x2="54"
          y2="98"
          stroke="#8DC1F5"
          strokeWidth="1.5"
          {...drawProps(66, 'ologs-delay-100')}
        />
        <g stroke="#8DC1F5" strokeWidth="1.5" strokeLinecap="round">
          <line x1="28" y1="48" x2="44" y2="48" {...drawProps(18, 'ologs-delay-100')} />
          <line x1="28" y1="60" x2="44" y2="60" {...drawProps(18, 'ologs-delay-150')} />
          <line x1="28" y1="72" x2="40" y2="72" {...drawProps(14, 'ologs-delay-150')} />
        </g>
        <rect
          x="66"
          y="46"
          width="64"
          height="24"
          rx="4"
          fill="#EAF3FD"
          stroke="#8DC1F5"
          strokeWidth="1.25"
          {...drawProps(176, 'ologs-delay-150')}
        />
        <g stroke="#1F66B5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M88 53 L82 58 L88 63" {...drawProps(18, 'ologs-delay-150')} />
          <path d="M108 53 L114 58 L108 63" {...drawProps(18, 'ologs-delay-150')} />
          <line x1="100" y1="51" x2="96" y2="65" {...drawProps(16, 'ologs-delay-200')} />
        </g>
        <g stroke="#8DC1F5" strokeWidth="1.5" strokeLinecap="round">
          <line x1="66" y1="81" x2="128" y2="81" {...drawProps(64, 'ologs-delay-200')} />
          <line x1="66" y1="89" x2="108" y2="89" {...drawProps(44, 'ologs-delay-200')} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      width="160"
      height="112"
      viewBox="0 0 160 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="w-full h-auto"
    >
      <path
        d="M80 12 L118 26 V54 C118 76 101 92 80 100 C59 92 42 76 42 54 V26 L80 12 Z"
        fill="#EAF3FD"
        stroke="#1F66B5"
        strokeWidth="1.5"
        strokeLinejoin="round"
        {...drawProps(272, 'ologs-delay-0')}
      />
      <path
        d="M80 20 L110 31 V53 C110 70 97 83 80 90 C63 83 50 70 50 53 V31 L80 20 Z"
        fill="#FFFFFF"
        stroke="#8DC1F5"
        strokeWidth="1.25"
        strokeLinejoin="round"
        {...drawProps(220, 'ologs-delay-100')}
      />
      <path
        d="M54 57 H67 L73 45 L80 68 L87 51 L92 57 H106"
        stroke="#1F66B5"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...drawProps(94, 'ologs-delay-150')}
      />
    </svg>
  );
};

interface ServicePanelProps {
  service: ServicePillar;
  isExpanded: boolean;
  onToggle: (id: ServiceId) => void;
  delayClass: string;
}

const ServicePanel: React.FC<ServicePanelProps> = ({
  service,
  isExpanded,
  onToggle,
  delayClass,
}) => {
  const Icon = SERVICE_ICONS[service.id];
  const { ref: panelRef, visible, instant } = useRevealOnce<HTMLElement>();

  return (
    <article
      id={`service-${service.id}`}
      ref={panelRef}
      data-service-id={service.id}
      data-visible={visible ? 'true' : 'false'}
      data-instant={instant ? 'true' : undefined}
      className={`ologs-reveal ologs-reveal-card ologs-service-panel ${delayClass} scroll-mt-[72px] md:scroll-mt-24 rounded-[12px] bg-[var(--color-white)] border overflow-hidden transition-colors min-w-0 ${
        isExpanded ? 'border-[var(--color-blue)]/50' : 'border-[var(--color-line)] hover:border-[var(--color-blue)]/40'
      }`}
    >
      {/* Closed row header on both mobile & desktop: icon, name, one short sentence, chevron */}
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`service-details-${service.id}`}
        onClick={() => onToggle(service.id)}
        className={`w-full min-h-[44px] flex flex-col md:flex-row md:items-center gap-3 md:gap-5 p-5 md:px-7 md:py-6 text-left cursor-pointer hover:bg-[var(--color-mist)]/60 active:bg-[var(--color-pale)]/50 transition-colors ${
          isExpanded ? 'rounded-t-[12px]' : 'rounded-[12px]'
        }`}
      >
        <div className="flex w-full md:w-auto items-center gap-3 md:gap-4 md:flex-1 min-w-0">
          <div className="inline-flex h-10 w-10 md:h-11 md:w-11 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-mist)] border border-[var(--color-line)] text-[var(--color-blue)]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-[17px] md:text-[20px] font-bold leading-[1.25] tracking-[-0.015em] text-[var(--color-navy)]">
              {service.title}
            </h3>
            <p className="hidden md:block mt-1 text-[16px] leading-[1.5] text-[var(--color-body)]">
              {service.summary}
            </p>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[var(--color-blue)] transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
              isExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </div>
        <p className="md:hidden text-[16px] leading-[1.55] tracking-[0.002em] text-[var(--color-body)]">
          {service.summary}
        </p>
      </button>

      {/* Expanded details: closed by default, single-open, 250ms smooth grid collapse/expand */}
      <div
        id={`service-details-${service.id}`}
        aria-hidden={!isExpanded}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-[250ms] ease-out motion-reduce:transition-none ${
          isExpanded
            ? 'grid-rows-[1fr] opacity-100 visible'
            : 'grid-rows-[0fr] opacity-0 invisible'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 md:px-7 md:pb-7">
            <div className="border-t border-[var(--color-pale)] pt-5 md:pt-6 flex flex-col md:flex-row md:items-start gap-6 lg:gap-10">
          <div className="min-w-0 flex-1">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 md:gap-y-3.5">
              {service.capabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-2.5 text-[16px] leading-[1.6] tracking-[0.002em] text-[var(--color-body)]"
                >
                  <span
                    className="mt-[10px] h-1.5 w-1.5 rounded-full bg-[var(--color-blue)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden md:block w-[160px] shrink-0 self-start rounded-[12px] bg-[var(--color-mist)] border border-[var(--color-line)] p-3">
            <ServiceIllustration id={service.id} visible={isExpanded || visible} instant={isExpanded || instant} />
          </div>
        </div>

        {/* Structured deliverables list */}
        <div className="mt-6 pt-6 border-t border-[var(--color-line)]">
          <p className="mb-2 text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            What you receive
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {service.deliverables.map((item, idx) => {
              const count = service.deliverables.length;
              const lastRowStart = count % 2 === 0 ? count - 2 : count - 1;
              const isLastMobile = idx === count - 1;
              const isLastDesktopRow = idx >= lastRowStart;
              const borderClass = isLastMobile
                ? ''
                : isLastDesktopRow
                  ? 'border-b border-[#E3EEFB] sm:border-b-0'
                  : 'border-b border-[#E3EEFB]';

              return (
                <li
                  key={item}
                  className={`flex items-start gap-2.5 min-h-[44px] py-[11.5px] ${borderClass}`}
                >
                  <FileText
                    className="mt-[2.5px] h-4 w-4 shrink-0 text-[var(--color-blue)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 text-[15px] font-medium leading-[1.4] text-[var(--color-navy)]">
                    {item}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
          </div>
        </div>
      </div>
    </article>
  );
};

interface ServicesSectionProps {
  expandSignal?: { id: ServiceId; seq: number } | null;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ expandSignal }) => {
  const [openId, setOpenId] = useState<ServiceId | null>(null);
  const anchorRafRef = useRef<number | null>(null);

  const cancelAnchorLoop = () => {
    if (anchorRafRef.current !== null) {
      window.cancelAnimationFrame(anchorRafRef.current);
      anchorRafRef.current = null;
    }
  };

  useEffect(() => {
    return () => cancelAnchorLoop();
  }, []);

  useEffect(() => {
    if (!expandSignal) return;
    cancelAnchorLoop();
    setOpenId(expandSignal.id);
  }, [expandSignal]);

  const handleToggle = (id: ServiceId) => {
    cancelAnchorLoop();

    // Closing the already-open card: just collapse smoothly without shifting scroll
    if (openId === id) {
      setOpenId(null);
      return;
    }

    const articleEl = document.getElementById(`service-${id}`);
    const headerEl = document.querySelector('header');
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 80;
    const minSafeTop = headerHeight + 12;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const initialTop = articleEl ? articleEl.getBoundingClientRect().top : null;
    const targetTop =
      initialTop !== null ? Math.max(minSafeTop, initialTop) : null;

    setOpenId(id);

    if (!articleEl || targetTop === null) return;

    if (prefersReduced) {
      window.requestAnimationFrame(() => {
        const currentTop = articleEl.getBoundingClientRect().top;
        const delta = currentTop - targetTop;
        if (Math.abs(delta) >= 0.5) {
          window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
        }
      });
      return;
    }

    // Keep the tapped card title anchored below the sticky header during the 250ms transition
    const startTime = performance.now();
    const duration = 290;

    const keepAnchored = (now: number) => {
      const currentTop = articleEl.getBoundingClientRect().top;
      const delta = currentTop - targetTop;
      if (Math.abs(delta) >= 0.5) {
        window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
      }
      if (now - startTime < duration) {
        anchorRafRef.current = window.requestAnimationFrame(keepAnchored);
      } else {
        anchorRafRef.current = null;
      }
    };

    anchorRafRef.current = window.requestAnimationFrame(keepAnchored);
  };

  return (
    <section
      id="services"
      className="relative overflow-x-clip bg-[var(--color-pale)] border-b border-[var(--color-line)]"
    >
      {/* Faint isometric grid fading smoothly out from the top right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage:
            'radial-gradient(ellipse 68% 62% at 100% 0%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.48) 44%, rgba(0,0,0,0) 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 62% at 100% 0%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.48) 44%, rgba(0,0,0,0) 78%)',
        }}
      >
        <svg
          width="100%"
          height="100%"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="h-full w-full"
        >
          <defs>
            <pattern
              id="ologs-iso-grid"
              width="69.28"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 34.64 0 L 69.28 20 L 34.64 40 L 0 20 Z"
                fill="none"
                stroke="#1F66B5"
                strokeOpacity="0.14"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ologs-iso-grid)" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        {/* Section header */}
        <Reveal sequence className="flex flex-col gap-3 md:gap-4 mb-8 md:mb-12 max-w-2xl">
          <div>
            <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              Core Services
            </p>
            <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
              Four services. One team.
            </h2>
          </div>
          <p data-reveal-step="text" className="text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[60ch]">
            One team handles all four services, keeps clear written records, and takes responsibility for the finished work.
          </p>
        </Reveal>

        {/* Full-width collapsible rows: all closed by default on desktop and mobile */}
        <div className="flex flex-col gap-3.5 md:gap-4 min-w-0">
          {SERVICE_PILLARS.map((service, idx) => (
            <ServicePanel
              key={service.id}
              service={service}
              isExpanded={openId === service.id}
              onToggle={handleToggle}
              delayClass={SERVICE_DELAYS[idx] ?? 'ologs-delay-200'}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
