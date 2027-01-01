import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Code2,
  Layers,
  Mail,
  Network,
  Phone,
  ShieldCheck,
} from './Icons';
import { OlogsLogo } from './OlogsLogo';
import { COMPANY_CONTACT, SERVICE_PILLARS, type ServiceId } from '../data/siteData';
import {
  NAV_SECTION_ORDER,
  PAGE_SECTION_TO_NAV,
  resolveActiveNavSectionAtPosition,
  type AppRoute,
  type NavSectionId,
} from '../utils/siteLogic';
import {
  SCROLL_TO_ELEMENT_EVENT,
  scrollToHash,
  scrollToTop,
  type ScrollToElementEventDetail,
} from '../utils/scroll';

interface HeaderProps {
  onRequestAssessment: (service?: ServiceId | 'general-assessment') => void;
  onSelectService?: (service: ServiceId) => void;
  currentRoute?: AppRoute;
  onNavigateHome?: (hash?: string) => void;
}

const NAV_LINKS_AFTER_SERVICES = [
  { label: 'Industries', href: '#industries' },
  { label: 'Why Ologs', href: '#why-ologs' },
  { label: 'Insights', href: '#insights' },
  { label: 'Contact', href: '#contact' },
];

const SERVICE_ICONS: Record<ServiceId, React.FC<{ className?: string }>> = {
  'network-infrastructure': Network,
  'hardware-software': Layers,
  'application-development': Code2,
  'managed-technology': ShieldCheck,
};

function toTelHref(phone: string): string {
  const digits = phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export const Header: React.FC<HeaderProps> = ({
  onRequestAssessment,
  onSelectService,
  currentRoute = 'home',
  onNavigateHome,
}) => {
  const isHomePage = currentRoute === 'home';
  const isInsightsPage = currentRoute === 'insights';
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileMounted, setMobileMounted] = useState(false);
  const [mobileVisible, setMobileVisible] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId>('home');

  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const servicesTriggerRef = useRef<HTMLButtonElement>(null);
  const dropdownMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const hoverOpenedAtRef = useRef<number>(0);

  const closeAnimTimerRef = useRef<number | null>(null);
  const enterRaf1Ref = useRef<number | null>(null);
  const enterRaf2Ref = useRef<number | null>(null);
  const pushedMenuHistoryRef = useRef<boolean>(false);
  const ignoreNextMenuPopRef = useRef<boolean>(false);
  const backdropTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const backdropSwipedRef = useRef<boolean>(false);
  const mobileOpenRef = useRef<boolean>(false);
  const savedScrollYRef = useRef<number>(0);
  const savedScrollHeightRef = useRef<number>(0);
  const scrollLockedRef = useRef<boolean>(false);
  const pendingNavSectionRef = useRef<{ sectionId: NavSectionId; targetY: number } | null>(null);
  const savedBodyStylesRef = useRef<{
    position: string;
    top: string;
    left: string;
    right: string;
    width: string;
    overflow: string;
    overscrollBehavior: string;
  } | null>(null);

  useEffect(() => {
    mobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  const getNavHref = (hash: string) => {
    if (isHomePage) return hash;
    return hash === '#insights' ? '/insights' : `/${hash}`;
  };

  const handleDesktopNavClick = (event: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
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

  const rewindMenuHistory = useCallback((mode: 'back' | 'replace' | 'none' = 'back') => {
    if (!pushedMenuHistoryRef.current) return;
    pushedMenuHistoryRef.current = false;
    if (typeof window === 'undefined') return;
    if (mode === 'back') {
      ignoreNextMenuPopRef.current = true;
      window.history.back();
    } else if (mode === 'replace') {
      const nextState = { ...(window.history.state || {}) };
      delete nextState.ologsMobileMenu;
      window.history.replaceState(nextState, '', window.location.href);
    }
  }, []);

  const lockPageScroll = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined' || scrollLockedRef.current) {
      return;
    }
    const body = document.body;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    savedScrollYRef.current = scrollY;
    savedScrollHeightRef.current = document.documentElement.scrollHeight;
    savedBodyStylesRef.current = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
      overscrollBehavior: body.style.overscrollBehavior,
    };
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.overflow = 'hidden';
    body.style.overscrollBehavior = 'none';
    scrollLockedRef.current = true;
  }, []);

  const unlockPageScroll = useCallback(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined' || !scrollLockedRef.current) {
      return;
    }
    const body = document.body;
    const prev = savedBodyStylesRef.current;
    body.style.position = prev?.position ?? '';
    body.style.top = prev?.top ?? '';
    body.style.left = prev?.left ?? '';
    body.style.right = prev?.right ?? '';
    body.style.width = prev?.width ?? '';
    body.style.overflow = prev?.overflow ?? '';
    body.style.overscrollBehavior = prev?.overscrollBehavior ?? '';
    savedBodyStylesRef.current = null;
    scrollLockedRef.current = false;
    window.scrollTo({ top: savedScrollYRef.current, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const closeMobileMenu = useCallback(
    (options?: { restoreFocus?: boolean; historyMode?: 'back' | 'replace' | 'none' }) => {
      const { restoreFocus = false, historyMode = 'back' } = options ?? {};
      if (!mobileOpenRef.current) return;
      mobileOpenRef.current = false;
      unlockPageScroll();
      setMobileOpen(false);
      rewindMenuHistory(historyMode);
      if (restoreFocus) {
        window.requestAnimationFrame(() => {
          mobileMenuButtonRef.current?.focus();
        });
      }
    },
    [rewindMenuHistory, unlockPageScroll]
  );

  const openMobileMenu = useCallback(() => {
    if (mobileOpenRef.current) return;
    lockPageScroll();
    mobileOpenRef.current = true;
    setMobileOpen(true);
    if (typeof window !== 'undefined' && !pushedMenuHistoryRef.current) {
      const currentState =
        window.history.state && typeof window.history.state === 'object'
          ? window.history.state
          : {};
      window.history.pushState({ ...currentState, ologsMobileMenu: true }, '', window.location.href);
      pushedMenuHistoryRef.current = true;
    }
  }, [lockPageScroll]);

  // Step 1: Mount/unmount lifecycle (200ms exit transition; instant under prefers-reduced-motion)
  useEffect(() => {
    if (closeAnimTimerRef.current !== null) {
      window.clearTimeout(closeAnimTimerRef.current);
      closeAnimTimerRef.current = null;
    }

    const reduced = prefersReducedMotion();

    if (mobileOpen) {
      setMobileMounted(true);
      if (reduced) {
        setMobileVisible(true);
      }
    } else {
      setMobileVisible(false);
      if (reduced) {
        setMobileMounted(false);
      } else {
        closeAnimTimerRef.current = window.setTimeout(() => {
          closeAnimTimerRef.current = null;
          setMobileMounted(false);
        }, 205);
      }
    }

    return () => {
      if (closeAnimTimerRef.current !== null) {
        window.clearTimeout(closeAnimTimerRef.current);
        closeAnimTimerRef.current = null;
      }
    };
  }, [mobileOpen]);

  // Step 2: Reveal mounted panel on next painted frames (250ms enter transition) without self-cancelling
  useEffect(() => {
    if (!mobileMounted || !mobileOpen || prefersReducedMotion()) {
      return;
    }

    enterRaf1Ref.current = window.requestAnimationFrame(() => {
      enterRaf1Ref.current = null;
      enterRaf2Ref.current = window.requestAnimationFrame(() => {
        enterRaf2Ref.current = null;
        setMobileVisible(true);
      });
    });

    return () => {
      if (enterRaf1Ref.current !== null) {
        window.cancelAnimationFrame(enterRaf1Ref.current);
        enterRaf1Ref.current = null;
      }
      if (enterRaf2Ref.current !== null) {
        window.cancelAnimationFrame(enterRaf2Ref.current);
        enterRaf2Ref.current = null;
      }
    };
  }, [mobileMounted, mobileOpen]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      pushedMenuHistoryRef.current = false;
      unlockPageScroll();
    };
  }, [unlockPageScroll]);

  // Phone hardware/browser Back button support (captures before App.tsx popstate handler)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMenuPopState = (event: PopStateEvent) => {
      if (ignoreNextMenuPopRef.current) {
        ignoreNextMenuPopRef.current = false;
        event.stopImmediatePropagation();
        return;
      }
      if (mobileOpenRef.current && pushedMenuHistoryRef.current) {
        pushedMenuHistoryRef.current = false;
        mobileOpenRef.current = false;
        unlockPageScroll();
        setMobileOpen(false);
        event.stopImmediatePropagation();
        window.requestAnimationFrame(() => {
          mobileMenuButtonRef.current?.focus();
        });
      }
    };

    window.addEventListener('popstate', handleMenuPopState, true);
    return () => {
      window.removeEventListener('popstate', handleMenuPopState, true);
    };
  }, [unlockPageScroll]);

  // Block background touchmove while mobile menu is open (allow scrolling inside panel when scrollable)
  useEffect(() => {
    if (!mobileOpen || typeof document === 'undefined') return;

    const handleTouchMoveLock = (event: TouchEvent) => {
      const panel = mobilePanelRef.current;
      const target = event.target as Node | null;
      if (panel && target && panel.contains(target)) {
        if (panel.scrollHeight > panel.clientHeight + 1) {
          return;
        }
      }
      event.preventDefault();
    };

    document.addEventListener('touchmove', handleTouchMoveLock, { passive: false });

    return () => {
      document.removeEventListener('touchmove', handleTouchMoveLock);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollLockedRef.current) return;
      setScrolled(window.scrollY > 8);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep the active item tied to the last menu section whose top crossed the sticky header.
  useEffect(() => {
    if (!isHomePage || typeof window === 'undefined') {
      pendingNavSectionRef.current = null;
      return;
    }

    if (mobileOpen) pendingNavSectionRef.current = null;

    let updateFrame: number | null = null;
    let settleTimer: number | null = null;
    let disposed = false;

    const clearSettleTimer = () => {
      if (settleTimer === null) return;
      window.clearTimeout(settleTimer);
      settleTimer = null;
    };

    const updateActive = () => {
      updateFrame = null;
      if (disposed) return;

      const isScrollLocked = scrollLockedRef.current;
      const scrollY = isScrollLocked ? savedScrollYRef.current : window.scrollY;
      const pageHeight = isScrollLocked
        ? savedScrollHeightRef.current || document.documentElement.scrollHeight
        : document.documentElement.scrollHeight;
      const pending = pendingNavSectionRef.current;

      if (pending) {
        if (!isScrollLocked && Math.abs(scrollY - pending.targetY) <= 4) {
          pendingNavSectionRef.current = null;
          clearSettleTimer();
        } else {
          setActiveSection(pending.sectionId);
          return;
        }
      }

      const atPageBottom = scrollY + window.innerHeight >= pageHeight - 8;
      const sectionPositions = NAV_SECTION_ORDER.flatMap((id) => {
        const section = document.getElementById(id);
        return section ? [{ id, top: section.getBoundingClientRect().top }] : [];
      });
      const stickyHeaderBottom =
        headerRef.current?.getBoundingClientRect().bottom ??
        (window.innerWidth >= 768 ? 80 : 60);

      setActiveSection(
        resolveActiveNavSectionAtPosition(sectionPositions, stickyHeaderBottom + 1, atPageBottom)
      );
    };

    const scheduleUpdate = () => {
      if (updateFrame !== null) return;
      updateFrame = window.requestAnimationFrame(updateActive);
    };

    const handleScroll = () => {
      if (pendingNavSectionRef.current && !scrollLockedRef.current) {
        clearSettleTimer();
        settleTimer = window.setTimeout(() => {
          settleTimer = null;
          if (scrollLockedRef.current) return;
          pendingNavSectionRef.current = null;
          scheduleUpdate();
        }, 240);
      }
      scheduleUpdate();
    };

    const handleScrollIntent = (event: Event) => {
      const target = (event as CustomEvent<ScrollToElementEventDetail>).detail?.target;
      if (!target?.isConnected) return;

      const targetSection = target.closest<HTMLElement>('section[id]');
      const sectionId = targetSection ? PAGE_SECTION_TO_NAV[targetSection.id] : undefined;
      if (!sectionId) return;

      const scrollY = scrollLockedRef.current ? savedScrollYRef.current : window.scrollY;
      const pageHeight = scrollLockedRef.current
        ? savedScrollHeightRef.current || document.documentElement.scrollHeight
        : document.documentElement.scrollHeight;
      const scrollMarginTop = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const targetY = Math.min(
        Math.max(0, scrollY + target.getBoundingClientRect().top - scrollMarginTop),
        Math.max(0, pageHeight - window.innerHeight)
      );
      pendingNavSectionRef.current = { sectionId, targetY };
      setActiveSection(sectionId);
      clearSettleTimer();
    };

    const handleResourceLoad = () => scheduleUpdate();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    window.addEventListener('load', scheduleUpdate);
    window.addEventListener('pageshow', scheduleUpdate);
    window.addEventListener(SCROLL_TO_ELEMENT_EVENT, handleScrollIntent);
    document.addEventListener('load', handleResourceLoad, true);
    document.fonts?.ready.then(() => {
      if (!disposed) scheduleUpdate();
    });
    window.visualViewport?.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      disposed = true;
      if (updateFrame !== null) window.cancelAnimationFrame(updateFrame);
      clearSettleTimer();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('load', scheduleUpdate);
      window.removeEventListener('pageshow', scheduleUpdate);
      window.removeEventListener(SCROLL_TO_ELEMENT_EVENT, handleScrollIntent);
      document.removeEventListener('load', handleResourceLoad, true);
      window.visualViewport?.removeEventListener('resize', scheduleUpdate);
    };
  }, [isHomePage, mobileOpen]);

  // Escape, outside click for desktop dropdown, and keyboard focus trap inside header + mobile menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (dropdownOpen) {
          setDropdownOpen(false);
          servicesTriggerRef.current?.focus();
        }
        if (mobileOpenRef.current) {
          event.preventDefault();
          closeMobileMenu({ restoreFocus: true, historyMode: 'back' });
        }
        return;
      }

      if (event.key === 'Tab' && mobileOpenRef.current) {
        const container = headerRef.current;
        if (!container) return;

        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => {
          const style = window.getComputedStyle(el);
          return (
            style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            el.getClientRects().length > 0
          );
        });

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || !container.contains(active) || active === first) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (!active || !container.contains(active) || active === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMobileMenu, dropdownOpen]);

  const handleMobileNav = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (!isHomePage) {
      closeMobileMenu({ historyMode: 'replace' });
      if (isInsightsPage && href === '#insights') {
        scrollToTop();
      } else {
        onNavigateHome?.(href);
      }
      return;
    }
    closeMobileMenu({ historyMode: 'back' });
    window.requestAnimationFrame(() => scrollToHash(href));
  };

  const focusMenuItemAt = (index: number) => {
    const items = dropdownMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
    if (!items || items.length === 0) return;
    const targetIdx = ((index % items.length) + items.length) % items.length;
    items[targetIdx]?.focus();
  };

  const handleServicesTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!dropdownOpen) {
        setDropdownOpen(true);
        window.requestAnimationFrame(() => focusMenuItemAt(0));
      } else {
        focusMenuItemAt(0);
      }
    } else if (event.key === 'Escape' && dropdownOpen) {
      event.preventDefault();
      setDropdownOpen(false);
      servicesTriggerRef.current?.focus();
    }
  };

  const handleDropdownKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      dropdownMenuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItemAt(currentIndex + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItemAt(currentIndex <= 0 ? items.length - 1 : currentIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItemAt(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusMenuItemAt(items.length - 1);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setDropdownOpen(false);
      servicesTriggerRef.current?.focus();
    }
  };

  const desktopNavLinkBase =
    'ologs-desktop-nav-hover relative inline-flex min-h-[44px] items-center px-2 text-[14px] xl:text-[15px] transition-colors whitespace-nowrap shrink-0 rounded-[8px]';
  const desktopNavActive =
    "text-[var(--color-navy)] font-semibold after:content-[''] after:absolute after:bottom-1.5 after:left-2 after:right-2 after:h-[2px] after:rounded-full after:bg-[var(--color-blue)]";
  const desktopNavIdle = 'text-[var(--color-body)] font-medium';

  const isCurrentSection = (sectionId: string) =>
    isInsightsPage ? sectionId === 'insights' : isHomePage && activeSection === sectionId;

  return (
    <>
      <header
        ref={headerRef}
        className={`${
          mobileMounted ? 'fixed top-0 inset-x-0 lg:sticky' : 'sticky top-0'
        } z-40 h-[60px] md:h-20 w-full bg-[var(--color-white)] transition-colors duration-200 border-b ${
          scrolled || mobileOpen ? 'border-[var(--color-line)]' : 'border-transparent'
        }`}
      >
      <div className="relative z-20 mx-auto flex h-full max-w-[1280px] items-center justify-between gap-8 bg-[var(--color-white)] px-5 md:px-6 lg:px-10">
        {/* Zone 1: Left-aligned OLOGS vector logo with >= 32px clear space after logo */}
        <a
          href={getNavHref('#home')}
          onClick={(e) => {
            if (mobileOpenRef.current) {
              handleMobileNav(e, '#home');
              return;
            }
            handleDesktopNavClick(e, '#home');
          }}
          className="inline-flex min-h-[44px] items-center shrink-0 rounded-[8px]"
          aria-label="Ologs Technologies Limited Home"
        >
          <OlogsLogo variant="horizontal" theme="dark" />
        </a>

        {/* Zone 2: Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center justify-center shrink-0 gap-[clamp(14px,1.4vw,24px)] xl:gap-7"
        >
          <a
            href={getNavHref('#home')}
            onClick={(e) => handleDesktopNavClick(e, '#home')}
            aria-current={isCurrentSection('home') ? 'location' : undefined}
            className={`${desktopNavLinkBase} ${
              isCurrentSection('home') ? desktopNavActive : desktopNavIdle
            }`}
          >
            Home
          </a>

          {/* Services Dropdown */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => {
              if (!dropdownOpen) {
                hoverOpenedAtRef.current = Date.now();
                setDropdownOpen(true);
              }
            }}
            onMouseLeave={() => {
              hoverOpenedAtRef.current = 0;
              setDropdownOpen(false);
            }}
          >
            <button
              ref={servicesTriggerRef}
              type="button"
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              aria-controls="desktop-services-menu"
              aria-current={isCurrentSection('services') ? 'location' : undefined}
              onClick={() => {
                if (hoverOpenedAtRef.current > 0 && Date.now() - hoverOpenedAtRef.current < 400) {
                  hoverOpenedAtRef.current = 0;
                  return;
                }
                setDropdownOpen((prev) => !prev);
              }}
              onKeyDown={handleServicesTriggerKeyDown}
              className={`${desktopNavLinkBase} gap-1.5 cursor-pointer ${
                isCurrentSection('services') ? desktopNavActive : desktopNavIdle
              }`}
            >
              <span>Services</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180 text-[var(--color-blue)]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <div
                id="desktop-services-menu"
                ref={dropdownMenuRef}
                role="menu"
                aria-label="Ologs core services"
                onKeyDown={handleDropdownKeyDown}
                className="absolute left-1/2 top-full -translate-x-1/2 pt-2 w-[24rem]"
              >
                <div className="rounded-[12px] bg-[var(--color-white)] border border-[var(--color-line)] overflow-hidden p-2 shadow-sm">
                  {SERVICE_PILLARS.map((service) => (
                    <a
                      key={service.id}
                      href={getNavHref(`#service-${service.id}`)}
                      role="menuitem"
                      onClick={(e) => {
                        setDropdownOpen(false);
                        if (isHomePage && onSelectService && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                          e.preventDefault();
                          onSelectService(service.id);
                          return;
                        }
                        handleDesktopNavClick(e, `#service-${service.id}`);
                      }}
                      className="ologs-hover-pale-bg w-full min-h-[44px] text-left rounded-[8px] px-4 py-2.5 flex items-start gap-3 focus-visible:bg-[var(--color-pale)] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold text-[var(--color-navy)] leading-snug">
                          {service.shortTitle}
                        </div>
                        <div className="text-[13.5px] text-[var(--color-body)] leading-snug mt-0.5 line-clamp-2">
                          {service.summary}
                        </div>
                      </div>
                    </a>
                  ))}
                  <div className="mt-1 pt-2 border-t border-[var(--color-pale)] px-2 pb-1 flex items-center justify-between">
                    <a
                      href={getNavHref('#services')}
                      role="menuitem"
                      onClick={(e) => {
                        setDropdownOpen(false);
                        handleDesktopNavClick(e, '#services');
                      }}
                      className="ologs-hover-navy-text ologs-hover-pale-bg inline-flex min-h-[44px] w-full items-center justify-between px-2 text-[14px] font-semibold text-[var(--color-blue)] transition-colors rounded-[8px]"
                    >
                      <span>See all four services</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS_AFTER_SERVICES.map((link) => {
            const sectionId = link.href.slice(1);
            const isCurrent = isCurrentSection(sectionId);
            return (
              <a
                key={link.href}
                href={getNavHref(link.href)}
                onClick={(e) => handleDesktopNavClick(e, link.href)}
                aria-current={isInsightsPage && link.href === '#insights' ? 'page' : isCurrent ? 'location' : undefined}
                className={`${desktopNavLinkBase} ${isCurrent ? desktopNavActive : desktopNavIdle}`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary CTA */}
        <div className="hidden lg:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onRequestAssessment('general-assessment')}
            className="ologs-btn ologs-btn-primary ologs-btn-header"
          >
            <span>Get an assessment</span>
            <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile menu button: 44px button with 3 lines morphing smoothly into X */}
        <button
          ref={mobileMenuButtonRef}
          type="button"
          className="ologs-hover-pale-bg lg:hidden relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] text-[var(--color-navy)] transition-colors cursor-pointer touch-manipulation"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => {
            if (mobileOpenRef.current) {
              closeMobileMenu({ restoreFocus: false, historyMode: 'back' });
            } else {
              openMobileMenu();
            }
          }}
        >
          <span className="relative block h-4 w-5" aria-hidden="true">
            <span
              className={`absolute left-0 top-1/2 h-[2px] w-5 -mt-[1px] rounded-full bg-current transition-transform duration-[250ms] ease-in-out motion-reduce:transition-none motion-reduce:duration-0 ${
                mobileOpen ? 'translate-y-0 rotate-45' : '-translate-y-[6px] rotate-0'
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 h-[2px] w-5 -mt-[1px] rounded-full bg-current transition-opacity duration-[250ms] ease-in-out motion-reduce:transition-none motion-reduce:duration-0 ${
                mobileOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`absolute left-0 top-1/2 h-[2px] w-5 -mt-[1px] rounded-full bg-current transition-transform duration-[250ms] ease-in-out motion-reduce:transition-none motion-reduce:duration-0 ${
                mobileOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[6px] rotate-0'
              }`}
            />
          </span>
        </button>
      </div>

      {/* Dimmed backdrop + Dropdown Panel below header */}
      {mobileMounted && (
        <>
          <div
            data-testid="mobile-menu-backdrop"
            aria-hidden="true"
            onPointerDown={(e) => {
              backdropTouchStartRef.current = { x: e.clientX, y: e.clientY };
              backdropSwipedRef.current = false;
            }}
            onPointerMove={(e) => {
              if (!backdropTouchStartRef.current || backdropSwipedRef.current) return;
              const dx = e.clientX - backdropTouchStartRef.current.x;
              const dy = e.clientY - backdropTouchStartRef.current.y;
              if (Math.hypot(dx, dy) > 12) {
                backdropSwipedRef.current = true;
                closeMobileMenu({ restoreFocus: true, historyMode: 'back' });
              }
            }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (!t) return;
              backdropTouchStartRef.current = { x: t.clientX, y: t.clientY };
              backdropSwipedRef.current = false;
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (!t || !backdropTouchStartRef.current || backdropSwipedRef.current) return;
              const dx = t.clientX - backdropTouchStartRef.current.x;
              const dy = t.clientY - backdropTouchStartRef.current.y;
              if (Math.hypot(dx, dy) > 12) {
                backdropSwipedRef.current = true;
                closeMobileMenu({ restoreFocus: true, historyMode: 'back' });
              }
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              backdropTouchStartRef.current = null;
              if (!backdropSwipedRef.current) {
                closeMobileMenu({ restoreFocus: true, historyMode: 'back' });
              }
              backdropSwipedRef.current = false;
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!backdropSwipedRef.current) {
                closeMobileMenu({ restoreFocus: true, historyMode: 'back' });
              }
              backdropSwipedRef.current = false;
            }}
            className={`lg:hidden fixed inset-x-0 bottom-0 top-[60px] md:top-20 z-[5] bg-[rgba(15,42,79,0.35)] touch-none transition-opacity motion-reduce:transition-none motion-reduce:duration-0 ${
              mobileVisible
                ? 'opacity-100 duration-[250ms] ease-out'
                : 'opacity-0 duration-[200ms] ease-in'
            }`}
          />

          <div
            id="mobile-navigation"
            ref={mobilePanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={`lg:hidden fixed inset-x-0 top-[60px] md:top-20 z-10 max-h-[82dvh] overflow-y-auto overscroll-contain rounded-b-[16px] border-b border-[var(--color-line)] bg-[#F7FAFE] shadow-[0_16px_40px_rgba(15,42,79,0.12)] transition-[transform,opacity] motion-reduce:transition-none motion-reduce:duration-0 ${
              mobileVisible
                ? 'opacity-100 translate-y-0 duration-[250ms] ease-out'
                : 'opacity-0 -translate-y-3 duration-[200ms] ease-in pointer-events-none'
            }`}
          >
            {/* Faint architectural circuit trace in top-right corner */}
            <svg
              width="140"
              height="120"
              viewBox="0 0 140 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-[120px] w-[140px]"
            >
              <g
                stroke="#1F66B5"
                strokeOpacity="0.16"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M140 24 H96 L72 48 H36" />
                <path d="M140 52 H110 L92 70 H64" />
                <circle cx="36" cy="48" r="3.5" fill="#F7FAFE" strokeOpacity="0.24" />
                <circle cx="64" cy="70" r="3" fill="#F7FAFE" strokeOpacity="0.22" />
              </g>
            </svg>

            <div className="relative z-10 px-5 md:px-6 pt-5 pb-6">
              <nav aria-label="Mobile navigation links" className="relative flex flex-col pl-7">
                {/* Left vertical spine line connecting item nodes */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[5.25px] top-[26px] bottom-[26px] w-[1.5px] bg-[var(--color-line)]"
                />

                {/* Home */}
                <a
                  href={getNavHref('#home')}
                  onClick={(e) => handleMobileNav(e, '#home')}
                  aria-current={isCurrentSection('home') ? 'location' : undefined}
                  className={`ologs-mobile-nav-hover relative flex h-[52px] items-center font-display text-[20px] font-semibold leading-[1.25] tracking-[-0.015em] transition-colors rounded-[8px] ${
                    isCurrentSection('home')
                      ? 'text-[var(--color-blue)]'
                      : 'text-[var(--color-navy)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -left-[27.5px] top-1/2 -translate-y-1/2 h-[11px] w-[11px] rounded-full border-[1.75px] transition-colors ${
                      isCurrentSection('home')
                        ? 'bg-[var(--color-blue)] border-[var(--color-blue)]'
                        : 'bg-[#F7FAFE] border-[#9BBCE3]'
                    }`}
                  />
                  <span>Home</span>
                </a>

                {/* Services expandable section */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileServicesOpen}
                    aria-controls="mobile-services-submenu"
                    aria-current={isCurrentSection('services') ? 'location' : undefined}
                    onClick={() => setMobileServicesOpen((prev) => !prev)}
                    className={`ologs-mobile-nav-hover relative flex h-[52px] w-full items-center justify-between font-display text-[20px] font-semibold leading-[1.25] tracking-[-0.015em] transition-colors cursor-pointer rounded-[8px] ${
                      isCurrentSection('services')
                        ? 'text-[var(--color-blue)]'
                        : 'text-[var(--color-navy)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -left-[27.5px] top-1/2 -translate-y-1/2 h-[11px] w-[11px] rounded-full border-[1.75px] transition-colors ${
                        isCurrentSection('services')
                          ? 'bg-[var(--color-blue)] border-[var(--color-blue)]'
                          : 'bg-[#F7FAFE] border-[#9BBCE3]'
                      }`}
                    />
                    <span>Services</span>
                    <ChevronDown
                      className={`h-5 w-5 text-[var(--color-body)] transition-transform duration-200 motion-reduce:transition-none motion-reduce:duration-0 ${
                        mobileServicesOpen ? 'rotate-180 text-[var(--color-blue)]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {mobileServicesOpen && (
                    <div
                      id="mobile-services-submenu"
                      className="mt-1 mb-3 grid grid-cols-2 gap-2.5"
                    >
                      {SERVICE_PILLARS.map((service) => {
                        const Icon = SERVICE_ICONS[service.id];
                        return (
                          <a
                            key={service.id}
                            href={getNavHref(`#service-${service.id}`)}
                            onClick={(e) => {
                              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                                return;
                              }
                              e.preventDefault();
                              if (isHomePage && onSelectService) {
                                closeMobileMenu({ historyMode: 'back' });
                                onSelectService(service.id);
                                return;
                              }
                              closeMobileMenu({ historyMode: 'replace' });
                              onNavigateHome?.(`#service-${service.id}`);
                            }}
                            className="ologs-hover-blue-border flex min-h-[76px] flex-col items-start justify-start gap-2 rounded-[12px] border border-[var(--color-line)] bg-[var(--color-white)] p-3 text-left transition-colors active:bg-[var(--color-mist)]"
                          >
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-pale)] text-[var(--color-blue)]">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="font-display text-[14px] font-semibold leading-[1.25] text-[var(--color-navy)]">
                              {service.shortTitle}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Industries, Why Ologs, Insights, Contact */}
                {NAV_LINKS_AFTER_SERVICES.map((link) => {
                  const sectionId = link.href.slice(1);
                  const isCurrent = isCurrentSection(sectionId);
                  return (
                    <a
                      key={link.href}
                      href={getNavHref(link.href)}
                      onClick={(e) => handleMobileNav(e, link.href)}
                      aria-current={
                        isInsightsPage && link.href === '#insights'
                          ? 'page'
                          : isCurrent
                          ? 'location'
                          : undefined
                      }
                      className={`ologs-mobile-nav-hover relative flex h-[52px] items-center font-display text-[20px] font-semibold leading-[1.25] tracking-[-0.015em] transition-colors rounded-[8px] ${
                        isCurrent
                          ? 'text-[var(--color-blue)]'
                          : 'text-[var(--color-navy)]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -left-[27.5px] top-1/2 -translate-y-1/2 h-[11px] w-[11px] rounded-full border-[1.75px] transition-colors ${
                          isCurrent
                            ? 'bg-[var(--color-blue)] border-[var(--color-blue)]'
                            : 'bg-[#F7FAFE] border-[#9BBCE3]'
                        }`}
                      />
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Bottom CTA & direct contact links */}
              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu({ historyMode: isHomePage ? 'back' : 'replace' });
                    onRequestAssessment('general-assessment');
                  }}
                  className="ologs-btn ologs-btn-primary w-full"
                >
                  <span>Get an assessment</span>
                  <ArrowRight className="ologs-btn-arrow" aria-hidden="true" />
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={toTelHref(COMPANY_CONTACT.phone)}
                    aria-label={`Call us at ${COMPANY_CONTACT.phone}`}
                    onClick={() => closeMobileMenu({ historyMode: 'back' })}
                    className="ologs-hover-blue-border ologs-hover-blue-text inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--color-line)] bg-[var(--color-white)] px-3 text-[14px] font-semibold text-[var(--color-navy)] transition-colors"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[var(--color-blue)]" aria-hidden="true" />
                    <span>Call us</span>
                  </a>

                  <a
                    href={`mailto:${COMPANY_CONTACT.email}`}
                    aria-label={`Email us at ${COMPANY_CONTACT.email}`}
                    onClick={() => closeMobileMenu({ historyMode: 'back' })}
                    className="ologs-hover-blue-border ologs-hover-blue-text inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[10px] border border-[var(--color-line)] bg-[var(--color-white)] px-3 text-[14px] font-semibold text-[var(--color-navy)] transition-colors"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--color-blue)]" aria-hidden="true" />
                    <span>Email us</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      </header>
      {mobileMounted && (
        <div aria-hidden="true" className="h-[60px] md:h-20 w-full shrink-0 lg:hidden" />
      )}
    </>
  );
};
