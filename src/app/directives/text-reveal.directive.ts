import { Directive, ElementRef, inject, input, OnDestroy, afterNextRender } from '@angular/core';
import {
  animate,
  onScroll,
  splitText,
  stagger,
  utils,
  type JSAnimation,
  type TextSplitter,
} from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE } from '../motion';

/**
 * TextRevealDirective — splits the host text with anime.js `splitText`
 * and reveals the characters with a staggered `onScroll` animation.
 *
 * ```html
 * <h2 appTextReveal [stagger]="18">Cada letra aparece</h2>
 * ```
 */
@Directive({
  selector: '[appTextReveal]',
  standalone: true,
})
export class TextRevealDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Milliseconds between characters */
  readonly stagger = input(22);

  /** Duration of each character animation (milliseconds) */
  readonly duration = input(700);

  private animation?: JSAnimation;
  private splitter?: TextSplitter;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;

      if (this.animationConfig.reducedMotion()) {
        utils.set(node, { opacity: 1 });
        return;
      }

      this.splitter = splitText(node, { words: false, chars: true, accessible: true });
      const chars = this.splitter.chars;
      if (!chars.length) return;

      utils.set(chars, { opacity: 0, y: '70%' });

      this.animation = animate(chars, {
        opacity: [0, 1],
        y: ['70%', '0%'],
        duration: this.duration(),
        delay: stagger(this.stagger()),
        ease: EASE.back,
        autoplay: onScroll({ target: node, enter: 'bottom-=10% top' }),
      });
    });
  }

  ngOnDestroy(): void {
    this.animation?.revert();
    this.splitter?.revert();
  }
}
