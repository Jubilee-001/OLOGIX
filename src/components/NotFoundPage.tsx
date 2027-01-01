import React, { useEffect } from 'react';
import { ArrowRight } from './Icons';

interface NotFoundPageProps {
  onNavigateHome: (hash?: string) => void;
  onRequestAssessment: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigateHome,
  onRequestAssessment,
}) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleLink = (event: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigateHome(hash);
  };

  return (
    <section className="relative overflow-hidden bg-[var(--color-mist)] border-b border-[var(--color-line)]">
      <svg
        width="420"
        height="260"
        aria-hidden="true"
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none select-none hidden md:block absolute right-0 top-0 h-full w-[380px] lg:w-[440px]"
        preserveAspectRatio="xMaxYMid slice"
      >
        <g
          stroke="#1F66B5"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M420 56 H280 L236 100 H136" />
          <path d="M420 144 H320 L272 192 H188" />
          <circle cx="136" cy="100" r="4" fill="#EAF3FD" strokeOpacity="0.35" />
          <circle cx="188" cy="192" r="4" fill="#EAF3FD" strokeOpacity="0.35" />
        </g>
      </svg>

      <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[72px] md:py-28 lg:py-32">
        <div className="max-w-xl">
          <p className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            Error 404
          </p>
          <h1 className="mt-3 font-display text-[clamp(34px,4vw,52px)] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--color-navy)]">
            We could not find that page.
          </h1>
          <p className="mt-5 text-[16px] md:text-[17px] leading-[1.65] text-[var(--color-body)]">
            The link may have moved or the address might have a typo. Head back to the home page to explore our four services, read our guides, or book an assessment.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
            <a
              href="/"
              onClick={(e) => handleLink(e, '#home')}
              className="ologs-btn ologs-btn-primary w-full sm:w-auto"
            >
              <span>Back to home</span>
              <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onRequestAssessment}
              className="ologs-btn ologs-btn-secondary w-full sm:w-auto"
            >
              <span>Get an assessment</span>
            </button>
          </div>

          <ul className="mt-10 pt-6 border-t border-[var(--color-line)] flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium text-[var(--color-navy)]">
            <li>
              <a
                href="/#services"
                onClick={(e) => handleLink(e, '#services')}
                className="inline-flex min-h-[44px] items-center hover:text-[var(--color-blue)] underline decoration-[var(--color-line)] underline-offset-4 hover:decoration-[var(--color-blue)] transition-colors"
              >
                Services
              </a>
            </li>
            <li>
              <a
                href="/#industries"
                onClick={(e) => handleLink(e, '#industries')}
                className="inline-flex min-h-[44px] items-center hover:text-[var(--color-blue)] underline decoration-[var(--color-line)] underline-offset-4 hover:decoration-[var(--color-blue)] transition-colors"
              >
                Industries
              </a>
            </li>
            <li>
              <a
                href="/insights"
                className="inline-flex min-h-[44px] items-center hover:text-[var(--color-blue)] underline decoration-[var(--color-line)] underline-offset-4 hover:decoration-[var(--color-blue)] transition-colors"
              >
                Insights
              </a>
            </li>
            <li>
              <a
                href="/#contact"
                onClick={(e) => handleLink(e, '#contact')}
                className="inline-flex min-h-[44px] items-center hover:text-[var(--color-blue)] underline decoration-[var(--color-line)] underline-offset-4 hover:decoration-[var(--color-blue)] transition-colors"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
