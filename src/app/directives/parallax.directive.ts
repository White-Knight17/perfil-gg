import { Directive, ElementRef, inject, input, OnDestroy, afterNextRender } from '@angular/core';
import { animate, onScroll, type JSAnimation } from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';

/**
 * ParallaxDirective — scroll-linked parallax with anime.js `onScroll`.
 *
 * ```html
 * <div appParallax [speed]="0.3" direction="up"></div>
 * ```
 */
@Directive({
  selector: '[appParallax]',
  standalone: true,
})
export class ParallaxDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Travel multiplier (0 = static, negative = opposite direction) */
  readonly speed = input(0.3);

  /** Direction of travel while scrolling */
  readonly direction = input<'up' | 'down'>('up');

  private animation?: JSAnimation;

  constructor() {
    afterNextRender(() => {
      if (this.animationConfig.reducedMotion()) return;

      const node = this.el.nativeElement;
      const signed = this.direction() === 'up' ? 1 : -1;
      const distance = signed * this.speed() * 120;

      this.animation = animate(node, {
        y: [0, distance],
        ease: 'linear',
        autoplay: onScroll({
          target: node,
          enter: 'top bottom',
          leave: 'bottom top',
          sync: true,
        }),
      });
    });
  }

  ngOnDestroy(): void {
    this.animation?.revert();
  }
}
