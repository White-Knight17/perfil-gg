import { Directive, ElementRef, inject, input, OnDestroy, afterNextRender } from '@angular/core';
import { animate, onScroll, utils, type JSAnimation } from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE } from '../motion';

export type RevealDirection = 'up' | 'down' | 'left' | 'right';

/**
 * ScrollRevealDirective — fades and translates the host when it enters the
 * viewport, driven by anime.js `onScroll`.
 *
 * ```html
 * <div appScrollReveal direction="left" [delay]="120">...</div>
 * ```
 */
@Directive({
  selector: '[appScrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Direction from which the element enters */
  readonly direction = input<RevealDirection>('up');

  /** Delay before the reveal starts (milliseconds) */
  readonly delay = input(0);

  /** Reveal duration (milliseconds) */
  readonly duration = input(780);

  /** Travel distance (pixels) */
  readonly distance = input(40);

  private animation?: JSAnimation;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      const distance = this.distance();

      if (this.animationConfig.reducedMotion()) {
        utils.set(node, { opacity: 1, x: 0, y: 0 });
        return;
      }

      const from: Record<RevealDirection, { x: number; y: number }> = {
        up: { x: 0, y: distance },
        down: { x: 0, y: -distance },
        left: { x: distance, y: 0 },
        right: { x: -distance, y: 0 },
      };
      const start = from[this.direction()];

      utils.set(node, { opacity: 0, x: start.x, y: start.y });

      this.animation = animate(node, {
        opacity: [0, 1],
        x: [start.x, 0],
        y: [start.y, 0],
        duration: this.duration(),
        delay: this.delay(),
        ease: EASE.out,
        autoplay: onScroll({ target: node, enter: 'bottom-=8% top' }),
      });
    });
  }

  ngOnDestroy(): void {
    this.animation?.revert();
  }
}
