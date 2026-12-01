import { Directive, ElementRef, inject, input, OnDestroy, afterNextRender } from '@angular/core';
import { animate, onScroll, stagger, utils, type JSAnimation } from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE } from '../motion';

/** Supported stagger animation presets */
export type StaggerAnimation = 'fade' | 'slide-up' | 'slide-left';

/**
 * StaggerListDirective — reveals the host children with a staggered
 * `onScroll` timeline.
 *
 * ```html
 * <ul appStaggerList [stagger]="70" animation="slide-up">...</ul>
 * ```
 */
@Directive({
  selector: '[appStaggerList]',
  standalone: true,
})
export class StaggerListDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Milliseconds between each child animation */
  readonly stagger = input(70);

  /** Animation preset */
  readonly animation = input<StaggerAnimation>('slide-up');

  private animationInstance?: JSAnimation;

  constructor() {
    afterNextRender(() => {
      const host = this.el.nativeElement;
      const children = Array.from(host.children) as HTMLElement[];
      if (!children.length) return;

      if (this.animationConfig.reducedMotion()) {
        utils.set(children, { opacity: 1, x: 0, y: 0 });
        return;
      }

      const start = this.animation() === 'slide-left' ? { x: -28, y: 0 } : { x: 0, y: 28 };

      utils.set(children, { opacity: 0, x: start.x, y: start.y });

      this.animationInstance = animate(children, {
        opacity: [0, 1],
        x: [start.x, 0],
        y: [start.y, 0],
        duration: 720,
        delay: stagger(this.stagger()),
        ease: EASE.out,
        autoplay: onScroll({ target: host, enter: 'bottom-=6% top' }),
      });
    });
  }

  ngOnDestroy(): void {
    this.animationInstance?.revert();
  }
}
