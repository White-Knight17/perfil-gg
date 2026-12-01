import { createAnimatable } from 'animejs';

/**
 * Shared motion vocabulary for the site.
 *
 * Keep every timing/easing decision here so sections stay coherent.
 * All helpers are browser-guarded and respect `prefers-reduced-motion`.
 */
export const EASE = {
  out: 'out(3)',
  outLong: 'out(4)',
  inOut: 'inOut(2)',
  back: 'outBack(1.6)',
} as const;

/** True when the current environment can run DOM animations. */
export function canAnimate(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

/** True when the user asked the OS for reduced motion. */
export function prefersReducedMotion(): boolean {
  if (!canAnimate() || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Pointer devices only — touch devices get no magnetic pull. */
export function hasFinePointer(): boolean {
  if (!canAnimate() || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * Magnetic pointer pull for buttons and links.
 *
 * Returns a cleanup function that removes listeners and reverts the
 * animation values (safe to call from `DestroyRef.onDestroy`).
 */
export function magnetic(element: HTMLElement, strength = 0.26): () => void {
  if (!canAnimate() || prefersReducedMotion() || !hasFinePointer()) {
    return () => undefined;
  }

  const field = createAnimatable(element, {
    x: { duration: 480, ease: 'out(3)' },
    y: { duration: 480, ease: 'out(3)' },
  });

  const onMove = (event: PointerEvent): void => {
    const rect = element.getBoundingClientRect();
    field['x']((event.clientX - rect.left - rect.width / 2) * strength);
    field['y']((event.clientY - rect.top - rect.height / 2) * strength);
  };

  const onLeave = (): void => {
    field['x'](0);
    field['y'](0);
  };

  element.addEventListener('pointermove', onMove);
  element.addEventListener('pointerleave', onLeave);

  return () => {
    element.removeEventListener('pointermove', onMove);
    element.removeEventListener('pointerleave', onLeave);
    field.revert();
  };
}

/** `1` → `01`. Used for editorial index labels. */
export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}
