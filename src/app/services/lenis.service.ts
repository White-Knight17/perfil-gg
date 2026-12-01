import { Inject, Injectable, NgZone, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Lenis from 'lenis';

/**
 * LenisService — smooth scrolling engine (SSR guarded).
 *
 * Lenis scrolls the window, so scroll-based observers (including anime.js
 * `onScroll`) read the real scroll position; no proxy layer is needed.
 * All scroll work runs outside Angular's zone.
 */
@Injectable({ providedIn: 'root' })
export class LenisService {
  private lenis: Lenis | null = null;
  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly ngZone: NgZone,
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  /** Raw Lenis instance for advanced integrations */
  get instance(): Lenis | null {
    return this.lenis;
  }

  /** Initialize Lenis — call once after the preloader releases the site */
  init(): void {
    if (!this.isBrowser || this.lenis) return;

    this.lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.35,
      infinite: false,
    });

    this.ngZone.runOutsideAngular(() => {
      const raf = (time: number): void => {
        this.lenis?.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    });
  }

  /** Programmatic smooth scroll to a selector or element. */
  scrollTo(target: string | HTMLElement, options?: { offset?: number; duration?: number }): void {
    if (!this.lenis) {
      const node = typeof target === 'string' ? document.querySelector(target) : target;
      node?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.lenis?.scrollTo(target, {
        offset: options?.offset ?? 0,
        duration: options?.duration ?? 1.3,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    });
  }

  /** Cleanup */
  destroy(): void {
    this.lenis?.destroy();
    this.lenis = null;
  }
}
