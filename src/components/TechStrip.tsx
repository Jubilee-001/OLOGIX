import React from 'react';
import { BRAND_LOGOS } from './BrandLogos';
import { useRevealOnce } from './Reveal';

export const TechStrip: React.FC = () => {
  const { ref, visible, instant } = useRevealOnce<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-label="Supported technology brands"
      data-visible={visible ? 'true' : 'false'}
      data-instant={instant ? 'true' : undefined}
      className="ologs-tech-strip-reveal relative z-[25] mt-5 md:mt-7 flex min-h-[104px] flex-col justify-center overflow-hidden border-t border-b border-[var(--color-line)] bg-[var(--color-white)] py-6"
    >
      <div className="ologs-tech-marquee-viewport relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="ologs-tech-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[var(--color-white)] to-transparent md:w-28"
        />
        <div
          aria-hidden="true"
          className="ologs-tech-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[var(--color-white)] to-transparent md:w-28"
        />

        <div data-testid="tech-marquee-track" className="ologs-tech-marquee-track">
          <ul
            aria-label="Technology brands"
            className="ologs-tech-marquee-list m-0 flex shrink-0 list-none items-center gap-[56px] p-0 pr-[56px]"
          >
            {BRAND_LOGOS.map(({ id, name, Logo }) => (
              <li
                key={id}
                className="flex shrink-0 items-center justify-center"
              >
                <span className="sr-only">{name}</span>
                <Logo className="h-7 w-auto md:h-8" />
              </li>
            ))}
          </ul>

          <ul
            aria-hidden="true"
            className="ologs-tech-marquee-list ologs-tech-marquee-copy-dup m-0 flex shrink-0 list-none items-center gap-[56px] p-0 pr-[56px]"
          >
            {BRAND_LOGOS.map(({ id, Logo }) => (
              <li key={id} className="flex shrink-0 items-center justify-center">
                <Logo className="h-7 w-auto md:h-8" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
