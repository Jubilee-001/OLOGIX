import React from 'react';
import { BRAND_LOGOS } from './BrandLogos';

// 3 copies per half (6 total) ensures no gaps even on ultrawide monitors while
// keeping translate3d(-50%) on an exact loop boundary.
const REPEAT_PER_HALF = 3;
const DUPLICATE_COPIES = REPEAT_PER_HALF * 2 - 1;

export const TechStrip: React.FC = () => {
  return (
    <section
      aria-label="Supported technology brands"
      className="relative z-[25] mt-5 md:mt-7 flex min-h-[104px] flex-col justify-center overflow-hidden border-t border-b border-[var(--color-line)] bg-[var(--color-white)] py-6"
    >
      <div className="ologix-tech-marquee-viewport relative w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="ologix-tech-marquee-fade pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[var(--color-white)] to-transparent md:w-28"
        />
        <div
          aria-hidden="true"
          className="ologix-tech-marquee-fade pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[var(--color-white)] to-transparent md:w-28"
        />

        <div data-testid="tech-marquee-track" className="ologix-tech-marquee-track">
          <ul
            aria-label="Technology brands"
            className="ologix-tech-marquee-list m-0 flex shrink-0 list-none items-center gap-[56px] p-0 pr-[56px]"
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

          {Array.from({ length: DUPLICATE_COPIES }).map((_, copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden="true"
              className="ologix-tech-marquee-copy-dup shrink-0 items-center gap-[56px] pr-[56px]"
            >
              {BRAND_LOGOS.map(({ id, Logo }) => (
                <div
                  key={`${copyIdx}-${id}`}
                  className="flex shrink-0 items-center justify-center"
                >
                  <Logo className="h-7 w-auto md:h-8" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
