import React from 'react';
import { ArrowRight } from './Icons';
import { PROBLEM_SOLUTION_ROWS, type ServiceId } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';

const ROW_DELAYS = [
  'ologs-delay-0',
  'ologs-delay-50',
  'ologs-delay-100',
  'ologs-delay-150',
  'ologs-delay-200',
  'ologs-delay-250',
];

interface ProblemsSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

export const ProblemsSection: React.FC<ProblemsSectionProps> = ({ onSelectService }) => {
  const { ref: rowsRef, visible, instant } = useRevealOnce<HTMLUListElement>();

  return (
    <section
      id="problems"
      className="relative overflow-hidden bg-[var(--color-white)] border-b border-[var(--color-line)]"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal sequence className="max-w-2xl mb-8 md:mb-12">
          <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            Common challenges
          </p>
          <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
            What&apos;s slowing you down?
          </h2>
        </Reveal>

        <ul ref={rowsRef} className="border-t border-b border-[var(--color-line)] divide-y divide-[var(--color-line)]">
          {PROBLEM_SOLUTION_ROWS.map((row, idx) => (
            <li
              key={row.id}
              data-visible={visible ? 'true' : 'false'}
              data-instant={instant ? 'true' : undefined}
              className={`ologs-reveal ologs-reveal-card ${ROW_DELAYS[idx] ?? 'ologs-delay-250'}`}
            >
              <a
                href={`#service-${row.serviceId}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onSelectService(row.serviceId);
                }}
                className="group relative grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-8 items-center py-5 md:py-6 transition-colors hover:bg-[var(--color-mist)]/70 focus-visible:bg-[var(--color-mist)]/70 rounded-[8px] md:-mx-4 md:px-4"
              >
                <span className="font-display text-[17px] md:text-[20px] font-bold leading-[1.3] tracking-[-0.015em] text-[var(--color-navy)]">
                  {row.problem}
                </span>

                <span className="ologs-problem-solution relative flex items-center justify-between gap-4 text-[16px] md:text-[17px] leading-[1.55] text-[var(--color-body)]">
                  <span>{row.solution}</span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--color-blue)] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
