import React from 'react';
import { ArrowRight } from './Icons';
import { HeroOrbit } from './HeroOrbit';
import type { ServiceId } from '../data/siteData';
import { scrollToHash } from '../utils/scroll';

interface HeroProps {
  onRequestAssessment: (service?: ServiceId | 'general-assessment') => void;
  onSelectService?: (service: ServiceId) => void;
}

export const Hero: React.FC<HeroProps> = ({ onRequestAssessment, onSelectService }) => {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#F7FAFE] border-b border-[var(--color-line)]"
    >
      {/* Decorative isometric server grid background (desktop/tablet portrait+only; never loaded on phones in portrait or landscape) */}
      <div
        aria-hidden="true"
        className="ologs-hero-bg pointer-events-none absolute inset-0 select-none"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 md:px-6 lg:px-10 pt-8 pb-[56px] md:py-24 lg:py-[112px]">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.28fr)_minmax(0,1fr)] items-center gap-8 md:gap-12 lg:gap-10">
          {/* Left Column: Text Content */}
          <div className="ologs-hero-copy flex flex-col items-start min-w-0">
            <p data-hero-enter="0" className="text-[12px] sm:text-[13px] md:text-[14px] font-semibold tracking-[0.07em] md:tracking-[0.11em] text-[var(--color-blue)] uppercase leading-[1.35]">
              IT partner for businesses and institutions
            </p>

            <h1 data-hero-enter="1" className="mt-3.5 md:mt-[20px] font-display text-[36px] md:text-[clamp(40px,4.5vw,66px)] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--color-navy)] max-w-[15ch]">
              Technology your business can rely on.
            </h1>

            <p data-hero-enter="2" className="mt-4 md:mt-[24px] text-[16px] md:text-[17px] font-normal leading-[1.65] tracking-[0.002em] text-[var(--color-body)] max-w-[580px]">
              Ologs sets up business networks, supplies computers and equipment, and builds websites and software. We then support it all, so your team can focus on their work.
            </p>

            <div data-hero-enter="3" className="mt-6 md:mt-[36px] flex w-full sm:w-auto flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 md:gap-4">
              <button
                type="button"
                onClick={() => onRequestAssessment('general-assessment')}
                className="ologs-btn ologs-btn-primary w-full sm:w-auto"
              >
                <span>Get an assessment</span>
                <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
              </button>

              <a
                href="#services"
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  scrollToHash('#services');
                }}
                className="ologs-btn ologs-btn-secondary w-full sm:w-auto"
              >
                See our services
              </a>
            </div>
          </div>

          {/* Right Column: Orbital Visual (>= 768px) / Compact 2×2 Service Tiles (< 768px) */}
          <div className="ologs-hero-orbit flex items-center justify-center lg:justify-end min-w-0">
            <HeroOrbit onSelectService={onSelectService} />
          </div>
        </div>
      </div>
    </section>
  );
};
