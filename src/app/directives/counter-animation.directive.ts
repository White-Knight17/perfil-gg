import { Directive, ElementRef, inject, input, OnDestroy, afterNextRender } from '@angular/core';
import { animate, onScroll, type JSAnimation } from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE } from '../motion';

/**
 * CounterAnimationDirective — counts a number from 0 to the element's parsed
 * text content when it scrolls into view.
 *
 * ```html
 * <span appCounterAnimation [duration]="1200" suffix="+">150</span>
 * ```
 */
@Directive({
  selector: '[appCounterAnimation]',
  standalone: true,
})
export class CounterAnimationDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Animation duration in milliseconds */
  readonly duration = input(1300);

  /** Text prepended to the number (e.g. '+') */
  readonly prefix = input('');

  /** Text appended to the number (e.g. 'K', '%') */
  readonly suffix = input('');

  private animation?: JSAnimation;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      const target = Number.parseInt(node.textContent ?? '', 10);
      if (Number.isNaN(target)) return;

      const render = (value: number): void => {
        node.textContent = `${this.prefix()}${Math.round(value)}${this.suffix()}`;
      };

      if (this.animationConfig.reducedMotion()) {
        render(target);
        return;
      }

      const counter = { value: 0 };
      render(0);

      this.animation = animate(counter, {
        value: [0, target],
        duration: this.duration(),
        ease: EASE.out,
        onUpdate: () => render(counter.value),
        autoplay: onScroll({ target: node, enter: 'bottom-=12% top' }),
      });
    });
  }

  ngOnDestroy(): void {
    this.animation?.revert();
  }
}
