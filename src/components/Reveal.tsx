import React, { useEffect, useRef, useState } from 'react';

export type RevealDelay = 0 | 50 | 100 | 150 | 200 | 250 | 300 | 350 | 400;

type RevealEntryCallback = () => void;

const SHARED_OPTIONS: IntersectionObserverInit = {
  threshold: 0.15,
};

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new Map<Element, RevealEntryCallback>();
let scrollCheckRaf: number | null = null;

function schedulePassedRevealCheck(): void {
  if (scrollCheckRaf !== null || observedCallbacks.size === 0) return;

  scrollCheckRaf = window.requestAnimationFrame(() => {
    scrollCheckRaf = null;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;

    for (const [target, callback] of observedCallbacks) {
      const rect = target.getBoundingClientRect();
      const visibleWidth = Math.max(0, Math.min(rect.right, viewportWidth) - Math.max(rect.left, 0));
      const visibleHeight = Math.max(0, Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0));
      const visibleRatio =
        rect.width > 0 && rect.height > 0
          ? (visibleWidth * visibleHeight) / (rect.width * rect.height)
          : 0;

      if (visibleRatio >= 0.15 || rect.bottom <= 0) {
        sharedObserver?.unobserve(target);
        observedCallbacks.delete(target);
        callback();
      }
    }
  });
}

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }

  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.15 || entry.boundingClientRect.bottom <= 0) {
          const cb = observedCallbacks.get(entry.target);
          observer.unobserve(entry.target);
          observedCallbacks.delete(entry.target);
          if (cb) cb();
        }
      }
    }, SHARED_OPTIONS);
    document.documentElement.classList.add('ologs-motion-ready');
    window.addEventListener('scroll', schedulePassedRevealCheck, { passive: true });
  }

  return sharedObserver;
}

function observeOnce(el: Element, cb: RevealEntryCallback): () => void {
  const observer = getSharedObserver();
  if (!observer) {
    return () => {};
  }

  observedCallbacks.set(el, cb);
  observer.observe(el);

  return () => {
    observer.unobserve(el);
    observedCallbacks.delete(el);
  };
}

/**
 * Content stays visible until the shared observer is available, so failed scripts never hide it.
 */
export function useRevealOnce<T extends Element = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      setInstant(true);
      return;
    }

    const stopObserving = observeOnce(node, () => setVisible(true));
    const handleMotionChange = () => {
      if (!motionQuery.matches) return;
      stopObserving();
      setVisible(true);
      setInstant(true);
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stopObserving();
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return { ref, visible, instant };
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: RevealDelay;
  sequence?: boolean;
}

const DELAY_CLASS: Record<RevealDelay, string> = {
  0: 'ologs-delay-0',
  50: 'ologs-delay-50',
  100: 'ologs-delay-100',
  150: 'ologs-delay-150',
  200: 'ologs-delay-200',
  250: 'ologs-delay-250',
  300: 'ologs-delay-300',
  350: 'ologs-delay-350',
  400: 'ologs-delay-400',
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  sequence = false,
}) => {
  const { ref, visible, instant } = useRevealOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      data-instant={instant ? 'true' : undefined}
      data-reveal-sequence={sequence ? 'true' : undefined}
      className={`ologs-reveal ${sequence ? 'ologs-reveal-sequence' : ''} ${DELAY_CLASS[delay]} ${className}`}
    >
      {children}
    </div>
  );
};
