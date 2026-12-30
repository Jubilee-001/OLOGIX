import { useEffect, useState, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

export type LiquidGlassProps = HTMLAttributes<HTMLDivElement> & {
  contentClassName?: string;
  /** Corner radius in px. Default 12 (matches rounded-[12px]). */
  radius?: number;
  /** Retained for API compatibility. */
  bevelDepth?: number;
  /** Retained for API compatibility. */
  scale?: number;
  /** Retained for API compatibility. */
  aberration?: number;
  /** Retained for API compatibility. */
  frost?: number;
  /** Bright white body tint (0–1) ensuring WCAG AA+ readability on light backgrounds. */
  tint?: number;
};

/**
 * Lightweight frosted glass container for OLOGIX's light enterprise palette.
 */
export function LiquidGlass({
  children,
  className,
  contentClassName,
  radius = 12,
  bevelDepth: _bevelDepth,
  scale: _scale,
  aberration: _aberration,
  frost: _frost,
  tint = 0.8,
  style,
  ...rest
}: LiquidGlassProps) {
  const [mode, setMode] = useState<'simple' | 'opaque'>('opaque');

  useEffect(() => {
    const isMobile =
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches;
    const reducedTransparency =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches;
    setMode(reducedTransparency || isMobile ? 'opaque' : 'simple');
  }, []);

  const backdrop = mode === 'opaque' ? 'none' : 'blur(4px)';
  const glassTint =
    mode === 'opaque'
      ? 'rgb(255 255 255 / 0.96)'
      : `rgb(255 255 255 / ${tint})`;

  return (
    <div
      className={cn(
        'relative overflow-hidden border border-[var(--color-line)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]',
        className
      )}
      style={{
        borderRadius: radius,
        backgroundColor: glassTint,
        backdropFilter: backdrop,
        WebkitBackdropFilter: backdrop,
        ...style,
      }}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/85"
      />
      {contentClassName ? (
        <div className={cn('relative z-10', contentClassName)}>{children}</div>
      ) : (
        <div className="relative z-10">{children}</div>
      )}
    </div>
  );
}
