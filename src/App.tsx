/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { CircuitMarginRail } from './components/CircuitMarginRail';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Hero } from './components/Hero';
import { TechStrip } from './components/TechStrip';
import { ProblemsSection } from './components/ProblemsSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyOlogs } from './components/WhyOlogs';
import { IndustriesSection } from './components/IndustriesSection';
import { MethodologySection } from './components/MethodologySection';
import { InsightsSection } from './components/InsightsSection';
import { InsightsPage, INSIGHTS_PAGE_SECTION_IDS } from './components/InsightsPage';
import { PrivacyPage } from './components/PrivacyPage';
import { NotFoundPage } from './components/NotFoundPage';
import { LeadershipSection } from './components/LeadershipSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { SERVICE_PILLARS, type ServiceId } from './data/siteData';
import { ROUTE_SEO_META, SITE_URL } from './data/seoMeta';
import { resolveAppRoute, shouldResetToHomeOnLoad, type AppRoute } from './utils/siteLogic';
import { scrollToElement } from './utils/scroll';

function parseServiceIdFromHash(hash: string): ServiceId | null {
  if (!hash.startsWith('#service-')) return null;
  const candidate = hash.slice('#service-'.length);
  return SERVICE_PILLARS.some((s) => s.id === candidate) ? (candidate as ServiceId) : null;
}

export type { AppRoute };

interface AppProps {
  initialRoute?: AppRoute;
  initialHash?: string;
}

export default function App({ initialRoute, initialHash = '' }: AppProps) {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (initialRoute) return initialRoute;
    if (typeof window === 'undefined') return 'home';
    return resolveAppRoute(window.location.pathname);
  });
  const [routeHash, setRouteHash] = useState<string>(initialHash);
  const [preferredService, setPreferredService] = useState<ServiceId | 'general-assessment'>(
    'general-assessment'
  );
  const [focusSignal, setFocusSignal] = useState(0);
  const [serviceExpandSignal, setServiceExpandSignal] = useState<{
    id: ServiceId;
    seq: number;
  } | null>(null);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = ROUTE_SEO_META[route];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.ogTitle);
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.ogDescription);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', `${SITE_URL}${meta.path}`);
    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (meta.noindex) {
      canonicalEl?.remove();
    } else {
      if (!canonicalEl) {
        canonicalEl = document.createElement('link');
        canonicalEl.rel = 'canonical';
        document.head.append(canonicalEl);
      }
      canonicalEl.setAttribute('href', `${SITE_URL}${meta.path}`);
    }
  }, [route]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'auto';

    const navigationEntry = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navigationEntry?.type === 'reload';

    if (!isReload && shouldResetToHomeOnLoad(window.location.pathname, window.location.hash)) {
      if (window.location.hash && !initialRoute) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    }

    const handlePopState = () => {
      const nextRoute = resolveAppRoute(window.location.pathname);
      setRoute(nextRoute);
      setRouteHash(window.location.hash);
      if (nextRoute === 'home' && window.location.hash) {
        const svcId = parseServiceIdFromHash(window.location.hash);
        if (svcId) {
          setServiceExpandSignal((prev) => ({ id: svcId, seq: (prev?.seq ?? 0) + 1 }));
        }
        window.requestAnimationFrame(() => {
          const el = document.querySelector(window.location.hash);
          el?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        });
      } else if (nextRoute === 'home' || nextRoute === 'privacy' || nextRoute === 'not-found') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [initialRoute]);

  const pendingHomeHashRef = useRef<string | null>(null);

  useEffect(() => {
    if (route !== 'home' || !pendingHomeHashRef.current) return;
    const hash = pendingHomeHashRef.current;
    pendingHomeHashRef.current = null;

    if (hash === '#home') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    window.requestAnimationFrame(() => {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    });
  }, [route, routeHash]);

  const navigateHome = useCallback((hash = '#home') => {
    const normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;
    const nextUrl = normalizedHash === '#home' ? '/' : `/${normalizedHash}`;
    window.history.pushState(null, '', nextUrl);
    const svcId = parseServiceIdFromHash(normalizedHash);
    if (svcId) {
      setServiceExpandSignal((prev) => ({ id: svcId, seq: (prev?.seq ?? 0) + 1 }));
    }
    pendingHomeHashRef.current = normalizedHash;
    setRoute('home');
    setRouteHash(normalizedHash);
  }, []);

  const handleRequestAssessment = useCallback(
    (service: ServiceId | 'general-assessment' = 'general-assessment') => {
      setPreferredService(service);
      setFocusSignal((prev) => prev + 1);

      if (route !== 'home') {
        navigateHome('#contact');
        return;
      }

      const contactEl = document.getElementById('contact');
      if (contactEl) {
        scrollToElement(contactEl);
      }
    },
    [navigateHome, route]
  );

  const handleOpenInsight = useCallback((slug: string) => {
    const nextHash = `#${slug}`;
    window.history.pushState(null, '', `/insights${nextHash}`);
    setRoute('insights');
    setRouteHash(nextHash);
  }, []);

  const handleOpenPrivacy = useCallback(() => {
    window.history.pushState(null, '', '/privacy');
    setRoute('privacy');
    setRouteHash('');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSelectService = useCallback(
    (serviceId: ServiceId) => {
      setServiceExpandSignal((prev) => ({ id: serviceId, seq: (prev?.seq ?? 0) + 1 }));
      const jump = () => {
        const target = document.getElementById(`service-${serviceId}`);
        if (target) {
          scrollToElement(target);
        }
      };

      if (route !== 'home') {
        navigateHome(`#service-${serviceId}`);
        return;
      }

      window.requestAnimationFrame(jump);
    },
    [navigateHome, route]
  );

  const isHomePage = route === 'home';
  const isInsightsPage = route === 'insights';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F9FE] text-[#102B50]">
      <ErrorBoundary>
        <Header
          onRequestAssessment={handleRequestAssessment}
          onSelectService={handleSelectService}
          currentRoute={route}
          onNavigateHome={navigateHome}
        />
      </ErrorBoundary>

      <main className="relative flex-1">
        {(isHomePage || isInsightsPage) && (
          <ErrorBoundary>
            <CircuitMarginRail
              routeKey={route}
              sectionIds={isInsightsPage ? INSIGHTS_PAGE_SECTION_IDS : undefined}
            />
          </ErrorBoundary>
        )}

        {isInsightsPage ? (
          <ErrorBoundary>
            <InsightsPage
              initialHash={routeHash}
              onRequestAssessment={handleRequestAssessment}
            />
          </ErrorBoundary>
        ) : route === 'privacy' ? (
          <ErrorBoundary>
            <PrivacyPage
              onNavigateHome={navigateHome}
              onRequestAssessment={() => handleRequestAssessment('general-assessment')}
            />
          </ErrorBoundary>
        ) : route === 'not-found' ? (
          <ErrorBoundary>
            <NotFoundPage
              onNavigateHome={navigateHome}
              onRequestAssessment={() => handleRequestAssessment('general-assessment')}
            />
          </ErrorBoundary>
        ) : (
          <>
            <ErrorBoundary>
              <Hero
                onRequestAssessment={handleRequestAssessment}
                onSelectService={handleSelectService}
              />
            </ErrorBoundary>
            <ErrorBoundary>
              <TechStrip />
            </ErrorBoundary>
            <ErrorBoundary>
              <ProblemsSection onSelectService={handleSelectService} />
            </ErrorBoundary>
            <ErrorBoundary>
              <ServicesSection expandSignal={serviceExpandSignal} />
            </ErrorBoundary>
            <ErrorBoundary>
              <IndustriesSection />
            </ErrorBoundary>
            <ErrorBoundary>
              <MethodologySection />
            </ErrorBoundary>
            <ErrorBoundary>
              <WhyOlogs />
            </ErrorBoundary>
            <ErrorBoundary>
              <LeadershipSection />
            </ErrorBoundary>
            <ErrorBoundary>
              <InsightsSection onOpenInsight={handleOpenInsight} />
            </ErrorBoundary>
            <ErrorBoundary>
              <ContactSection
                preferredService={preferredService}
                focusSignal={focusSignal}
                onOpenPrivacy={handleOpenPrivacy}
              />
            </ErrorBoundary>
          </>
        )}
      </main>

      <ErrorBoundary>
        <Footer
          currentRoute={route}
          onNavigateHome={navigateHome}
          onSelectService={handleSelectService}
          onOpenPrivacy={handleOpenPrivacy}
        />
      </ErrorBoundary>
    </div>
  );
}
