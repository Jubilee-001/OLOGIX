import React, { useEffect, useState } from 'react';
import { ArrowRight } from './Icons';
import { INSIGHTS, type ServiceId } from '../data/siteData';

export const INSIGHTS_PAGE_SECTION_IDS = [
  'insights-top',
  ...INSIGHTS.map((item) => item.slug),
  'insights-cta',
] as const;

interface InsightsPageProps {
  initialHash: string;
  onRequestAssessment: (service?: ServiceId | 'general-assessment') => void;
}

export const InsightsPage: React.FC<InsightsPageProps> = ({
  initialHash,
  onRequestAssessment,
}) => {
  const [activeSlug, setActiveSlug] = useState<string>(INSIGHTS[0].slug);

  // Jump immediately to the requested brief on load, refresh, shared link, or hash change
  useEffect(() => {
    const scrollToHash = (rawHash: string) => {
      const slug = rawHash.replace(/^#/, '');
      if (!slug) {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        setActiveSlug(INSIGHTS[0].slug);
        return;
      }

      const target = document.getElementById(slug);
      if (target) {
        setActiveSlug(slug);
        target.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      }
    };

    scrollToHash(initialHash || window.location.hash);

    // Re-align once fonts settle so scroll-margin-top lands precisely below the sticky header
    const onFontsReady = () => {
      const slug = (initialHash || window.location.hash).replace(/^#/, '');
      if (slug) {
        const target = document.getElementById(slug);
        target?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      }
    };
    if (document.fonts?.ready) {
      document.fonts.ready.then(onFontsReady);
    }

    const onHashChange = () => {
      scrollToHash(window.location.hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [initialHash]);

  // Track which brief is currently being read via IntersectionObserver (zero scroll layout reads)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const articleEls = INSIGHTS.map((item) => document.getElementById(item.slug)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (articleEls.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.getAttribute('id');
          if (!id) continue;
          visibleRatios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestSlug = '';
        let bestRatio = 0;
        for (const item of INSIGHTS) {
          const ratio = visibleRatios.get(item.slug) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestSlug = item.slug;
          }
        }
        if (bestSlug) {
          setActiveSlug(bestSlug);
        }
      },
      {
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75],
      }
    );

    articleEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleSelectBrief = (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    event.preventDefault();
    const target = document.getElementById(slug);
    if (!target) return;
    setActiveSlug(slug);
    window.history.replaceState(null, '', `/insights#${slug}`);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const handleBackToTop = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const renderArticleTitle = (title: string) => {
    if (!title.includes('Multi-Site')) return title;
    const parts = title.split('Multi-Site');
    return parts.map((part, i) => (
      <React.Fragment key={i}>
        {part}
        {i < parts.length - 1 && <span className="whitespace-nowrap">Multi-Site</span>}
      </React.Fragment>
    ));
  };

  return (
    <>
      {/* 1. Short pale top band with hero-matching right-edge circuit traces */}
      <section
        id="insights-top"
        className="relative overflow-hidden bg-[var(--color-pale)] border-b border-[var(--color-line)]"
      >
        {/* Desktop / tablet: two thin blue lines entering from the right edge with 45-degree bends and round nodes */}
        <svg
          width="520"
          height="280"
          aria-hidden="true"
          viewBox="0 0 520 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none select-none hidden md:block absolute right-0 top-0 h-full md:w-[164px] lg:w-[380px] xl:w-[520px]"
          preserveAspectRatio="xMaxYMid meet"
        >
          <g
            stroke="#1F66B5"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M520 68 H300 L228 140 H112"
              pathLength={100}
              className="ologs-insights-circuit-line"
            />
            <circle cx="228" cy="140" r="3.5" fill="#EAF3FD" strokeOpacity="0.48" />
            <circle cx="107.5" cy="140" r="4.5" fill="#EAF3FD" strokeOpacity="0.52" />

            <path
              d="M520 184 H352 L288 248 H184"
              pathLength={100}
              className="ologs-insights-circuit-line"
            />
            <circle cx="352" cy="184" r="3.5" fill="#EAF3FD" strokeOpacity="0.48" />
            <circle cx="179.5" cy="248" r="4.5" fill="#EAF3FD" strokeOpacity="0.52" />
          </g>
        </svg>

        {/* Mobile: one short line in the bottom right corner, below the paragraph */}
        <svg
          width="180"
          height="28"
          aria-hidden="true"
          viewBox="0 0 180 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none select-none md:hidden absolute right-0 bottom-[8px] h-[28px] w-[180px]"
        >
          <g
            stroke="#1F66B5"
            strokeOpacity="0.32"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M180 8 H96 L80 24 H24"
              pathLength={100}
              className="ologs-insights-circuit-line"
            />
            <circle cx="96" cy="8" r="3" fill="#EAF3FD" strokeOpacity="0.48" />
            <circle cx="20" cy="24" r="3.5" fill="#EAF3FD" strokeOpacity="0.52" />
          </g>
        </svg>

        <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[40px] min-[1100px]:py-20">
          <div className="max-w-[560px]">
            <p className="text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
              Insights &amp; Briefs
            </p>
            <h1 className="mt-3 font-display text-[clamp(30px,3vw,44px)] font-bold leading-[1.13] tracking-[-0.02em] text-[var(--color-navy)]">
              Practical advice for your IT.
            </h1>
            <p className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[560px]">
              Helpful guides on building a reliable network, planning equipment and software purchases, and getting business applications ready for everyday use.
            </p>
          </div>
        </div>
      </section>

      {/* Below 1100px: simple non-sticky vertical list headed "In this page" */}
      <nav
        aria-label="In this page"
        className="ologs-insights-strip bg-[var(--color-white)] border-b border-[var(--color-line)]"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-6 pt-6 pb-2">
          <p className="text-[13px] font-semibold tracking-[0.11em] uppercase text-[var(--color-body)]">
            In this page
          </p>
          <ul className="mt-3 divide-y divide-[var(--color-line)] border-t border-[var(--color-line)]">
            {INSIGHTS.map((item) => (
              <li key={item.slug}>
                <a
                  href={`/insights#${item.slug}`}
                  onClick={(e) => handleSelectBrief(e, item.slug)}
                  className="flex min-h-[44px] flex-col gap-1 py-3.5 rounded-[8px] transition-colors hover:text-[var(--color-blue)] active:bg-[var(--color-mist)]"
                >
                  <span className="text-[13px] font-semibold leading-[1.35] text-[var(--color-blue)]">
                    {item.category}
                  </span>
                  <span className="font-display text-[16px] font-semibold leading-[1.35] text-[var(--color-navy)] text-balance hyphens-none">
                    {renderArticleTitle(item.title)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* 2. White body: sticky left list (>= 1100px) + articles column (max 680px, 18px / 1.75) */}
      <section className="bg-[var(--color-white)] border-b border-[var(--color-line)]">
        <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 pt-[48px] pb-[56px] min-[1100px]:py-28">
          <div className="ologs-insights-layout">
            <aside className="ologs-insights-sidebar">
              <nav aria-label="Briefs index">
                <ul className="border-l border-[var(--color-line)]">
                  {INSIGHTS.map((item) => {
                    const isActive = activeSlug === item.slug;
                    return (
                      <li key={item.slug}>
                        <a
                          href={`/insights#${item.slug}`}
                          onClick={(e) => handleSelectBrief(e, item.slug)}
                          aria-current={isActive ? 'true' : undefined}
                          className={`group relative -ml-px flex min-h-[44px] flex-col gap-1 border-l-2 py-3.5 pl-5 transition-colors rounded-r-[8px] ${
                            isActive
                              ? 'border-[var(--color-blue)] text-[var(--color-navy)]'
                              : 'border-transparent text-[var(--color-body)] hover:border-[var(--color-line)] hover:text-[var(--color-navy)]'
                          }`}
                        >
                          <span
                            className={`text-[14px] font-semibold leading-[1.35] ${
                              isActive ? 'text-[var(--color-blue)]' : 'text-[var(--color-body)]'
                            }`}
                          >
                            {item.category}
                          </span>
                          <span
                            className={`font-display text-[15px] font-semibold leading-[1.38] ${
                              isActive ? 'text-[var(--color-navy)]' : 'text-[var(--color-body)] group-hover:text-[var(--color-navy)]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </aside>

            <div className="min-w-0 max-w-[680px]">
              {INSIGHTS.map((article, idx) => (
                <React.Fragment key={article.slug}>
                  {idx > 0 && (
                    <div
                      aria-hidden="true"
                      className="my-[27px] min-[1100px]:my-12 flex items-center"
                    >
                      <span className="h-[10px] w-[10px] shrink-0 rounded-full border-[1.5px] border-[#1F66B5]/45 bg-[var(--color-white)]" />
                      <span className="h-px flex-1 bg-[var(--color-line)]" />
                    </div>
                  )}

                  <article
                    id={article.slug}
                    className="ologs-insights-article min-w-0"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium text-[var(--color-body)]">
                      <span
                        data-backbone-anchor
                        className="font-semibold text-[var(--color-blue)]"
                      >
                        {article.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>

                    <h2 className="mt-4 font-display text-[28px] min-[1100px]:text-[clamp(26px,2.4vw,34px)] font-bold leading-[1.2] min-[1100px]:leading-[1.18] tracking-[-0.02em] text-[var(--color-navy)] text-balance hyphens-none">
                      {renderArticleTitle(article.title)}
                    </h2>

                    <p className="mt-3 text-[14px] font-medium leading-[1.5] text-[var(--color-body)]">
                      {article.author} · {article.authorRole}
                    </p>

                    <div className="mt-8 space-y-6">
                      {article.body.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[16px] md:text-[18px] leading-[1.75] tracking-[0.002em] text-[var(--color-body)]"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    <div className="mt-8 border-t border-[var(--color-pale)] pt-6">
                      <h3 className="font-display text-[18px] font-semibold leading-[1.3] text-[var(--color-navy)] mb-4">
                        Key Takeaways
                      </h3>
                      <ul className="space-y-3">
                        {article.keyTakeaways.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-3 text-[16px] md:text-[18px] leading-[1.75] tracking-[0.002em] text-[var(--color-body)]"
                          >
                            <span
                              className="mt-[11px] md:mt-[13px] h-1.5 w-1.5 rounded-full bg-[var(--color-blue)] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 min-[1100px]:hidden">
                      <a
                        href="#insights-top"
                        onClick={handleBackToTop}
                        className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-[var(--color-blue)] hover:text-[var(--color-navy)] transition-colors rounded-[8px]"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>Back to top</span>
                      </a>
                    </div>
                  </article>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pale assessment invitation using the existing shared button */}
      <section
        id="insights-cta"
        className="bg-[var(--color-pale)]"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
                Final Step
              </p>
              <h2 className="mt-3 font-display text-[clamp(30px,3vw,44px)] font-bold leading-[1.13] tracking-[-0.02em] text-[var(--color-navy)]">
                Ready for technology you can rely on?
              </h2>
              <p className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[60ch]">
                Ask for a technical review with Ologs Technologies Limited. Our team will look at your current setup, spot the biggest issues and outline practical next steps, with no obligation.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => onRequestAssessment('general-assessment')}
                className="ologs-btn ologs-btn-primary w-full sm:w-auto"
              >
                <span>Get an assessment</span>
                <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
