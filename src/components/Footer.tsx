import React from 'react';
import { OlogsLogo } from './OlogsLogo';
import { COMPANY_CONTACT, SERVICE_PILLARS, type ServiceId } from '../data/siteData';
import type { AppRoute } from '../utils/siteLogic';
import { scrollToHash, scrollToTop } from '../utils/scroll';
import { useRevealOnce } from './Reveal';

interface FooterProps {
  currentRoute?: AppRoute;
  onNavigateHome?: (hash?: string) => void;
  onSelectService?: (service: ServiceId) => void;
  onOpenPrivacy?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  currentRoute = 'home',
  onNavigateHome,
  onSelectService,
  onOpenPrivacy,
}) => {
  const year = new Date().getFullYear();
  const { ref: wordmarkRef, visible: wordmarkVisible, instant: wordmarkInstant } =
    useRevealOnce<SVGSVGElement>();
  const isHomePage = currentRoute === 'home';
  const isInsightsPage = currentRoute === 'insights';

  const getHref = (hash: string) => {
    if (isHomePage) return hash;
    return hash === '#insights' ? '/insights' : `/${hash}`;
  };

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (!isHomePage) {
      if (isInsightsPage && hash === '#insights') {
        scrollToTop();
        return;
      }
      onNavigateHome?.(hash);
      return;
    }
    scrollToHash(hash);
  };

  const handlePrivacyClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    if (onOpenPrivacy) {
      event.preventDefault();
      onOpenPrivacy();
    }
  };

  return (
    <footer className="relative bg-[#0F2A4F] text-white">
      {/* Single decorative circuit trace separating the footer from the section above */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none flex w-full items-start overflow-hidden"
      >
        <span className="mt-[0.5px] h-[1.5px] flex-1 bg-[#8DC1F5]/45" />
        <svg
          width="280"
          height="26"
          viewBox="0 0 280 26"
          fill="none"
          className="block h-[26px] w-[280px] shrink-0"
          aria-hidden="true"
        >
          <path
            d="M 0 1 L 20 1 L 40 21 L 240 21 L 260 1 L 280 1"
            stroke="#8DC1F5"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx="40"
            cy="21"
            r="3.5"
            fill="#0F2A4F"
            stroke="#8DC1F5"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          <circle
            cx="240"
            cy="21"
            r="3.5"
            fill="#0F2A4F"
            stroke="#8DC1F5"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
        </svg>
        <span className="mt-[0.5px] h-[1.5px] flex-1 bg-[#8DC1F5]/45" />
      </div>

      <div className="mx-auto max-w-[1280px] px-5 pt-[56px] pb-0 md:px-6 md:pt-20 md:pb-24 lg:px-10 lg:pt-[96px] lg:pb-[112px]">
        <div className="relative">
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand Column */}
            <div className="lg:col-span-4 min-w-0">
              <a
                href={getHref('#home')}
                onClick={(e) => handleNavClick(e, '#home')}
                aria-label="Back to top"
                className="inline-flex min-h-[44px] items-center rounded-[8px]"
              >
                <OlogsLogo variant="horizontal" theme="light" />
              </a>
              <p className="mt-5 text-[15px] leading-[1.65] text-[#EAF3FD] max-w-[34ch]">
                Networks, hardware and software, web and applications, and managed IT, set up and supported by one team.
              </p>
            </div>

            {/* Services Column */}
            <div className="lg:col-span-3 min-w-0">
              <h3 className="font-display text-[14px] font-bold tracking-[0.06em] uppercase text-white">
                Services
              </h3>
              <ul className="mt-4 space-y-1 text-[15px] text-[#EAF3FD]">
                {SERVICE_PILLARS.map((service) => (
                  <li key={service.id}>
                    <a
                      href={getHref(`#service-${service.id}`)}
                      onClick={(e) => {
                        if (
                          isHomePage &&
                          onSelectService &&
                          !e.metaKey &&
                          !e.ctrlKey &&
                          !e.shiftKey &&
                          !e.altKey &&
                          e.button === 0
                        ) {
                          e.preventDefault();
                          onSelectService(service.id);
                          return;
                        }
                        handleNavClick(e, `#service-${service.id}`);
                      }}
                      className="ologs-footer-hover inline-flex min-h-[44px] items-center text-[15px] transition-colors rounded-[8px]"
                    >
                      {service.shortTitle}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company Column */}
            <div className="lg:col-span-2 min-w-0">
              <h3 className="font-display text-[14px] font-bold tracking-[0.06em] uppercase text-white">
                Company
              </h3>
              <ul className="mt-4 space-y-1 text-[15px] text-[#EAF3FD]">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'Services', href: '#services' },
                  { label: 'Industries', href: '#industries' },
                  { label: 'Why Ologs', href: '#why-ologs' },
                  { label: 'Insights', href: '#insights' },
                  { label: 'Contact', href: '#contact' },
                ].map((link) => (
                  <li key={link.href}>
                    <a
                      href={getHref(link.href)}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className="ologs-footer-hover inline-flex min-h-[44px] items-center text-[15px] transition-colors rounded-[8px]"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3 min-w-0">
              <h3 className="font-display text-[14px] font-bold tracking-[0.06em] uppercase text-white">
                Contact
              </h3>
              <div className="mt-4 space-y-3 text-[15px] text-[#EAF3FD] leading-[1.65]">
                <p className="text-[15px] text-[#EAF3FD]">
                  <span className="block">{COMPANY_CONTACT.addressLine1},</span>
                  <span className="block">{COMPANY_CONTACT.addressLine2}</span>
                </p>
                <p className="tabular text-[15px] text-[#EAF3FD]">{COMPANY_CONTACT.phone}</p>
                <p className="text-[15px] min-w-0">
                  <a
                    href={`mailto:${COMPANY_CONTACT.email}`}
                    className="ologs-footer-hover ologs-footer-hover-decoration inline-flex min-h-[44px] max-w-full items-center text-[15px] text-white underline decoration-[#8DC1F5]/80 underline-offset-4 transition-colors [overflow-wrap:anywhere] rounded-[8px]"
                  >
                    {COMPANY_CONTACT.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
          <svg
            ref={wordmarkRef}
            data-visible={wordmarkVisible ? 'true' : 'false'}
            data-instant={wordmarkInstant ? 'true' : undefined}
            width="1000"
            height="360"
            viewBox="0 0 1000 360"
            aria-hidden="true"
            focusable="false"
            className="ologs-footer-wordmark"
          >
            <text
              x="500"
              y="260"
              textAnchor="middle"
              fontFamily="Manrope, sans-serif"
              fontSize="200"
              fontWeight="800"
              className="ologs-footer-wordmark-text"
            >
              OLOGS
            </text>
          </svg>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="relative z-10 pt-6 sm:pt-8 border-t border-white/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[15px] text-[#EAF3FD]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <p className="text-[15px] text-[#EAF3FD]">
              &copy; {year} {COMPANY_CONTACT.legalName}. All rights reserved.
            </p>
            <a
              href="/privacy"
              onClick={handlePrivacyClick}
              className="ologs-footer-hover inline-flex min-h-[44px] items-center text-[14px] text-[#EAF3FD] underline decoration-[#8DC1F5]/70 underline-offset-4 transition-colors rounded-[8px]"
            >
              Privacy notice
            </a>
          </div>
          <p className="text-[15px] text-[#EAF3FD]">
            Networks · Hardware and software · Web and applications · Managed IT
          </p>
        </div>
      </div>
    </footer>
  );
};
