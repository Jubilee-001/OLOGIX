import React from 'react';
import { ArrowRight } from './Icons';
import { INSIGHTS } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';

const SECONDARY_DELAYS = ['ologs-delay-100', 'ologs-delay-150', 'ologs-delay-200'];

interface InsightsSectionProps {
  onOpenInsight: (slug: string) => void;
}

export const InsightsSection: React.FC<InsightsSectionProps> = ({
  onOpenInsight,
}) => {
  const [featured, ...secondary] = INSIGHTS;
  const { ref: gridRef, visible: gridVisible, instant: gridInstant } = useRevealOnce<HTMLDivElement>();

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onOpenInsight(slug);
  };

  return (
    <section id="insights" className="bg-[var(--color-pale)] border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal sequence className="flex flex-col items-start mb-10 md:mb-12">
          <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            Insights &amp; Briefs
          </p>
          <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)] max-w-2xl">
            Practical advice for your IT.
          </h2>
          <p data-reveal-step="text" className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[560px]">
            Helpful guides on building a reliable network, planning equipment and software purchases, and getting business applications ready for everyday use.
          </p>
        </Reveal>

        {/* Asymmetric editorial layout: 1 featured lead + hairline-divided secondary list */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Featured Article */}
          <article
            data-visible={gridVisible ? 'true' : 'false'}
            data-instant={gridInstant ? 'true' : undefined}
            className="group relative ologs-reveal ologs-reveal-card ologs-delay-50 hover:delay-0 lg:col-span-7 flex flex-col rounded-[12px] bg-[var(--color-white)] border border-[var(--color-line)] p-5 md:p-6 lg:p-8 transition-colors duration-200 hover:border-[var(--color-blue)] focus-within:border-[var(--color-blue)] cursor-pointer min-w-0"
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium text-[var(--color-body)]">
              <span className="font-semibold text-[var(--color-blue)]">{featured.category}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.date}</span>
              <span aria-hidden="true">·</span>
              <span>{featured.readTime}</span>
            </div>

            <h3 className="mt-4 font-display text-[22px] sm:text-[24px] lg:text-[27px] font-bold leading-[1.18] tracking-[-0.018em] text-[var(--color-navy)] decoration-[var(--color-blue)] decoration-[1.5px] underline-offset-[4px] group-hover:underline group-focus-within:underline">
              {featured.title}
            </h3>

            <p className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
              {featured.excerpt}
            </p>

            <ul className="mt-6 space-y-2.5 border-t border-[var(--color-pale)] pt-5">
              {featured.keyTakeaways.slice(0, 2).map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-[16px] leading-[1.6] tracking-[0.002em] text-[var(--color-body)]"
                >
                  <span
                    className="mt-[10px] h-1.5 w-1.5 rounded-full bg-[var(--color-blue)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 lg:mt-8 pt-4 sm:pt-5 border-t border-[var(--color-pale)] flex flex-wrap items-center justify-between gap-4">
              <span className="text-[14px] font-medium text-[var(--color-body)]">
                {featured.author}
              </span>
              <a
                href={`/insights#${featured.slug}`}
                onClick={(e) => handleLinkClick(e, featured.slug)}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[var(--color-blue)] group-hover:text-[var(--color-navy)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none before:content-[''] before:absolute before:inset-0 before:rounded-[12px] focus-visible:before:outline-2 focus-visible:before:outline-[var(--color-blue)] focus-visible:before:outline-offset-2"
                aria-label={`Read brief: ${featured.title}`}
              >
                <span>Read brief</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 group-focus-within:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                  aria-hidden="true"
                />
              </a>
            </div>
          </article>

          {/* Secondary editorial list — no boxed cards */}
          <div className="lg:col-span-5 border-t border-[var(--color-line)] min-w-0">
            {secondary.map((article, idx) => (
              <article
                key={article.id}
                data-visible={gridVisible ? 'true' : 'false'}
                data-instant={gridInstant ? 'true' : undefined}
                className={`group relative ologs-reveal ${SECONDARY_DELAYS[idx] ?? 'ologs-delay-200'} py-6 sm:py-8 border-b border-[var(--color-line)] flex flex-col items-start cursor-pointer min-w-0`}
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium text-[var(--color-body)]">
                  <span className="font-semibold text-[var(--color-blue)]">{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTime}</span>
                </div>

                <h3 className="mt-3 font-display text-[20px] font-semibold leading-[1.22] tracking-[-0.015em] text-[var(--color-navy)] decoration-[var(--color-blue)] decoration-[1.5px] underline-offset-[4px] group-hover:underline group-focus-within:underline">
                  {article.title}
                </h3>

                <p className="mt-2 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
                  {article.excerpt}
                </p>

                <a
                  href={`/insights#${article.slug}`}
                  onClick={(e) => handleLinkClick(e, article.slug)}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-[var(--color-blue)] group-hover:text-[var(--color-navy)] transition-colors cursor-pointer focus-visible:outline-none before:content-[''] before:absolute before:inset-0 before:rounded-[8px] focus-visible:before:outline-2 focus-visible:before:outline-[var(--color-blue)] focus-visible:before:outline-offset-2"
                  aria-label={`Read brief: ${article.title}`}
                >
                  <span>Read brief</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 ease-out group-hover:translate-x-1 group-focus-within:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
