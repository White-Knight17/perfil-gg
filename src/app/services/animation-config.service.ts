import { Injectable, Inject, PLATFORM_ID, signal, WritableSignal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * AnimationConfigService — centralized animation preferences.
 *
 * - Detects `prefers-reduced-motion` (browser only, defensive against
 *   environments without `matchMedia`, e.g. jsdom)
 * - Exposes a `reducedMotion` signal and a `durationMultiplier` signal
 */
@Injectable({ providedIn: 'root' })
export class AnimationConfigService {
  /** Whether the user has requested reduced motion */
  readonly reducedMotion: WritableSignal<boolean>;

  /**
   * Duration multiplier for animations.
   * - 1 during normal operation
   * - 0 when reduced motion is preferred (instant skip)
   */
  readonly durationMultiplier: WritableSignal<number>;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.reducedMotion = signal(false);
    this.durationMultiplier = signal(1);

    if (!isPlatformBrowser(platformId) || typeof window.matchMedia !== 'function') {
      return;
    }

    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.apply(query.matches);

    const onChange = (event: MediaQueryListEvent): void => this.apply(event.matches);
    query.addEventListener?.('change', onChange);
  }

  private apply(reduced: boolean): void {
    this.reducedMotion.set(reduced);
    this.durationMultiplier.set(reduced ? 0 : 1);
  }
}
