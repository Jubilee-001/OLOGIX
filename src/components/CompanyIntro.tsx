import React from 'react';
import { ArrowRight } from './Icons';
import { OlogsMark } from './OlogsLogo';
import { Reveal, useRevealOnce } from './Reveal';
import { scrollToHash } from '../utils/scroll';

const OVERVIEW_PILLARS = [
  {
    index: '01',
    label: 'Foundation',
    title: 'Physical & Network Infrastructure',
    detail: 'Structured cabling, core routing, switching, server clusters, and redundant connectivity.',
    delayMs: 0,
  },
  {
    index: '02',
    label: 'Systems',
    title: 'Architecture & Application Delivery',
    detail: 'Aligned hardware procurement, enterprise software stacks, APIs, and production web portals.',
    delayMs: 120,
  },
  {
    index: '03',
    label: 'Continuity',
    title: 'Managed Operations & Advisory',
    detail: 'Proactive monitoring, verified backups, SLA support, and multi-year modernization planning.',
    delayMs: 240,
  },
];

export const CompanyIntro: React.FC = () => {
  const { ref: pillarsRef, visible: pillarsVisible, instant: pillarsInstant } =
    useRevealOnce<HTMLDivElement>();

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[var(--color-white)] border-b border-[var(--color-line)]"
    >
      {/* Very faint network topology drawing positioned strictly in the right margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:block absolute inset-y-0 right-0 overflow-hidden"
        style={{
          width: 'min(220px, max(32px, calc((100% - 1280px) / 2 + 28px)))',
        }}
      >
        <svg
          width="220"
          height="760"
          viewBox="0 0 220 760"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMaxYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <g
            stroke="#1F66B5"
            strokeOpacity="0.11"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Primary topology edges */}
            <path d="M220 76 H148 L114 110 V206" />
            <path d="M114 156 H68 L44 180 V252" />
            <path d="M148 110 L182 144 V266 L142 306 H92" />
            <path d="M220 266 H182" />
            <path d="M114 206 L142 234 V306" />
            <path d="M44 252 L88 296 V398 L56 430" />
            <path d="M142 306 V418 L184 460 H220" />
            <path d="M88 398 H142" />
            <path d="M184 460 V548 L142 590 H76" />
            <path d="M142 418 L108 452 V536 L142 570" />
            <path d="M56 430 V504 L108 556" />
            <path d="M220 622 H166 L142 598 V692" />
            <path d="M76 590 L48 618 V706" />
            <path d="M142 664 H92 L62 694" />
          </g>

          {/* Subtle hollow & filled topology nodes */}
          <g fill="#FFFFFF" stroke="#1F66B5" strokeOpacity="0.14" strokeWidth="1.25">
            <circle cx="148" cy="110" r="4" />
            <circle cx="114" cy="156" r="3.5" />
            <circle cx="44" cy="180" r="3" />
            <circle cx="182" cy="266" r="4.5" />
            <circle cx="142" cy="306" r="5" />
            <circle cx="88" cy="296" r="3.5" />
            <circle cx="88" cy="398" r="4" />
            <circle cx="142" cy="418" r="4.5" />
            <circle cx="56" cy="430" r="3.5" />
            <circle cx="184" cy="460" r="4" />
            <circle cx="108" cy="536" r="3.5" />
            <circle cx="142" cy="590" r="4.5" />
            <circle cx="76" cy="590" r="3.5" />
            <circle cx="166" cy="622" r="3" />
            <circle cx="48" cy="706" r="3" />
          </g>

          <g fill="#1F66B5" fillOpacity="0.10">
            <circle cx="142" cy="306" r="2.2" />
            <circle cx="142" cy="590" r="2.2" />
            <circle cx="182" cy="266" r="2" />
            <circle cx="114" cy="206" r="2.5" />
            <circle cx="142" cy="692" r="2.5" />
            <circle cx="62" cy="694" r="2.5" />
          </g>
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-32">
        {/* Band 1: Balanced Two-Column Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
          {/* Left editorial anchor (5 cols) */}
          <Reveal className="lg:col-span-5 min-w-0">
            <p className="text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              Company Overview
            </p>
            <h2 className="mt-3 sm:mt-4 font-display text-[clamp(30px,3vw,44px)] font-bold leading-[1.13] tracking-[-0.02em] text-[var(--color-navy)]">
              One engineering partner across every critical layer of your technology estate.
            </h2>

            <div className="mt-8 pt-6 border-t border-[var(--color-line)] flex items-center gap-4">
              <OlogsMark className="h-12 w-12 sm:h-14 sm:w-14 shrink-0" theme="dark" />
              <div className="text-[14px] leading-[1.6] text-[var(--color-body)] min-w-0">
                <strong className="font-semibold text-[var(--color-navy)] block text-[15px]">
                  Ologs Technologies Limited
                </strong>
                Registered enterprise systems engineering &amp; IT integration practice serving growing organizations.
              </div>
            </div>
          </Reveal>

          {/* Right editorial prose & process link (7 cols, limited to 62ch per line) */}
          <Reveal delay={50} className="lg:col-span-7 min-w-0">
            <div className="space-y-6 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[62ch]">
              <p className="max-w-[62ch]">
                Modern businesses lose momentum when cabling contractors, hardware vendors, software developers, and support desks operate in disconnected silos. Faults linger longer, upgrades stall, and accountability disappears between handoffs.
              </p>
              <p className="max-w-[62ch]">
                Ologs bridges those disciplines under a single structured engineering standard. From the physical fiber backbone beneath your floors to the web applications your teams rely on each morning, we design, deploy, and steward cohesive technology foundations built for clarity and longevity.
              </p>
            </div>

            <div className="mt-6 sm:mt-8">
              <a
                href="#methodology"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  scrollToHash('#methodology');
                }}
                className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-[var(--color-navy)] hover:text-[var(--color-blue)] transition-colors rounded-[8px]"
              >
                <span>See how our delivery process works</span>
                <ArrowRight
                  className="h-4 w-4 text-[var(--color-blue)] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>

        {/* Band 2: Three Stacked Full-Width Architectural Layers */}
        <div
          ref={pillarsRef}
          className="mt-14 lg:mt-20 border-t border-b border-[var(--color-line)] divide-y divide-[var(--color-line)]"
        >
          {OVERVIEW_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              data-visible={pillarsVisible ? 'true' : 'false'}
              data-instant={pillarsInstant ? 'true' : undefined}
              style={{ transitionDelay: pillarsInstant ? '0ms' : `${pillar.delayMs}ms` }}
              className="ologs-layer-reveal relative grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-7 lg:py-9 items-baseline min-w-0"
            >
              <span
                className="hidden sm:block absolute -top-px left-0 h-[2px] w-10 bg-[var(--color-blue)]"
                aria-hidden="true"
              />
              {/* Left: number & label */}
              <div className="md:col-span-3 min-w-0">
                <p className="text-[14px] font-semibold tracking-[0.09em] uppercase text-[var(--color-blue)] tabular">
                  {pillar.index} · {pillar.label}
                </p>
              </div>

              {/* Middle: layer title */}
              <div className="md:col-span-4 min-w-0">
                <h3 className="font-display text-[20px] sm:text-[22px] font-semibold tracking-[-0.015em] text-[var(--color-navy)] leading-[1.22]">
                  {pillar.title}
                </h3>
              </div>

              {/* Right: description (<= 62ch) */}
              <div className="md:col-span-5 min-w-0">
                <p className="text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[62ch]">
                  {pillar.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
