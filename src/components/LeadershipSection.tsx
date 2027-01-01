import React, { useState } from 'react';
import { LEADERSHIP_TEAM } from '../data/siteData';
import { Reveal, useRevealOnce } from './Reveal';

const LEADER_DELAYS = ['ologs-delay-50', 'ologs-delay-100'];

function getInitials(name: string): string {
  const parts = name
    .replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s+/i, '')
    .trim()
    .split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export const LeadershipSection: React.FC = () => {
  const { ref: leadersRef, visible: leadersVisible, instant: leadersInstant } =
    useRevealOnce<HTMLDivElement>();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="leadership" className="bg-[var(--color-white)] border-b border-[var(--color-line)]">
      <div className="mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 py-[56px] md:py-24 lg:py-[112px]">
        <Reveal sequence className="flex flex-col items-start mb-10 md:mb-12">
          <p data-reveal-step="label" className="text-[13px] md:text-[14px] font-semibold tracking-[0.11em] text-[var(--color-blue)] uppercase">
            Our Leadership
          </p>
          <h2 data-reveal-step="heading" className="mt-3 font-display text-[28px] md:text-[clamp(30px,3vw,44px)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--color-navy)]">
            The Bright Minds Behind Ologs
          </h2>
          <p data-reveal-step="text" className="mt-4 text-[16px] md:text-[17px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[620px]">
            Combining business leadership with hands-on technical work to deliver dependable systems on every project.
          </p>
        </Reveal>

        <div ref={leadersRef} className="ologs-leadership-grid">
          {LEADERSHIP_TEAM.map((leader, idx) => {
            const imgFailed = Boolean(failedImages[leader.id]);
            return (
              <article
                key={leader.id}
                data-visible={leadersVisible ? 'true' : 'false'}
                data-instant={leadersInstant ? 'true' : undefined}
                className={`ologs-reveal ologs-reveal-card ologs-leader-card ${LEADER_DELAYS[idx] ?? 'ologs-delay-100'} hover:delay-0 rounded-[12px] bg-[var(--color-white)] border border-[var(--color-line)] overflow-hidden hover:border-[var(--color-blue)]/50 min-w-0`}
              >
                <div
                  data-visible={leadersVisible ? 'true' : 'false'}
                  className="ologs-leader-photo bg-[var(--color-pale)]"
                >
                  {imgFailed ? (
                    <div
                      role="img"
                      aria-label={leader.photoAlt}
                      className="flex h-full w-full items-center justify-center bg-[var(--color-pale)] text-[var(--color-blue)]"
                    >
                      <span className="font-display text-[28px] font-bold tracking-[0.04em]">
                        {getInitials(leader.name)}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={leader.photoSrc}
                      alt={leader.photoAlt}
                      width={leader.photoWidth}
                      height={leader.photoHeight}
                      loading="lazy"
                      decoding="async"
                      onError={() =>
                        setFailedImages((prev) =>
                          prev[leader.id] ? prev : { ...prev, [leader.id]: true }
                        )
                      }
                      className={`block h-full w-full object-cover ${leader.photoClassName}`}
                    />
                  )}
                </div>

                <div className="ologs-leader-body">
                  <h3 className="font-display text-[20px] font-bold tracking-[-0.015em] leading-[1.25] text-[var(--color-navy)]">
                    {leader.name}
                  </h3>
                  <p className="mt-1 text-[15px] font-semibold leading-[1.4] text-[var(--color-blue)]">
                    {leader.role}
                  </p>
                  <p className="mt-4 text-[16px] leading-[1.65] tracking-[0.002em] text-[var(--color-body)]">
                    {leader.bio}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
