import React, { useEffect, useRef } from 'react';

export type RevealDelay = 0 | 50 | 100 | 150 | 200;

type RevealEntryCallback = () => void;

const SHARED_OPTIONS: IntersectionObserverInit = {
  threshold: 0,
  rootMargin: '0px 0px 80px 0px',
};

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new Map<Element, RevealEntryCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }

  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
          const cb = observedCallbacks.get(entry.target);
          observer.unobserve(entry.target);
          observedCallbacks.delete(entry.target);
          if (cb) cb();
        }
      }
    }, SHARED_OPTIONS);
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

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Progressive-enhancement scroll reveal hook:
 * Content is ALWAYS visible by default (visible: true, never hidden at opacity: 0 waiting for JS).
 * When JS and IntersectionObserver run on elements below the initial viewport, entering view
 * triggers a brief GPU transform nudge via Web Animations API without hiding content beforehand.
 */
export function useRevealOnce<T extends Element = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof window === 'undefined' || prefersReducedMotion()) {
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      return;
    }

    return observeOnce(node, () => {
      if (typeof node.animate === 'function') {
        node.animate(
          [
            { transform: 'translate3d(0, 10px, 0)' },
            { transform: 'translate3d(0, 0, 0)' },
          ],
          {
            duration: 280,
            easing: 'cubic-bezier(0, 0, 0.2, 1)',
          }
        );
      }
    });
  }, []);

  return { ref, visible: true, instant: true };
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: RevealDelay;
}

const DELAY_CLASS: Record<RevealDelay, string> = {
  0: 'ologix-delay-0',
  50: 'ologix-delay-50',
  100: 'ologix-delay-100',
  150: 'ologix-delay-150',
  200: 'ologix-delay-200',
};

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const { ref } = useRevealOnce<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-visible="true"
      data-instant="true"
      className={`ologix-reveal ${DELAY_CLASS[delay]} ${className}`}
    >
      {children}
    </div>
  );
};
