import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { createTimeline, stagger, utils } from 'animejs';
import { PreloaderService } from '../services/preloader.service';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE } from '../motion';

/**
 * Preloader — editorial curtain intro.
 *
 * 1. counter 000 → 100 with a hairline progress track
 * 2. name and role fade up
 * 3. counter fades out and the overlay curtain lifts
 * 4. `PreloaderService.complete()` releases the hero choreography
 *
 * Reduced motion skips the sequence and releases the site immediately.
 */
@Component({
  selector: 'app-preloader',
  standalone: true,
  templateUrl: './preloader.html',
  styleUrl: './preloader.css',
})
export class Preloader {
  private readonly overlay = viewChild.required<ElementRef<HTMLElement>>('preloaderRef');
  private readonly counterEl = viewChild.required<ElementRef<HTMLElement>>('counterRef');
  private readonly lineEl = viewChild.required<ElementRef<HTMLElement>>('lineRef');
  private readonly nameEl = viewChild.required<ElementRef<HTMLElement>>('nameRef');
  private readonly roleEl = viewChild.required<ElementRef<HTMLElement>>('roleRef');

  private readonly destroyRef = inject(DestroyRef);
  private readonly preloaderService = inject(PreloaderService);
  private readonly animationConfig = inject(AnimationConfigService);

  constructor() {
    afterNextRender(() => {
      const overlay = this.overlay().nativeElement;

      if (this.animationConfig.reducedMotion()) {
        utils.set(overlay, { display: 'none' });
        this.preloaderService.complete();
        return;
      }

      const counterEl = this.counterEl().nativeElement;
      const lineEl = this.lineEl().nativeElement;
      const nameEl = this.nameEl().nativeElement;
      const roleEl = this.roleEl().nativeElement;

      const renderCounter = (value: number): void => {
        counterEl.textContent = String(Math.round(value)).padStart(3, '0');
      };
      renderCounter(0);

      utils.set([nameEl, roleEl], { opacity: 0, y: 18 });
      utils.set(lineEl, { scaleX: 0, transformOrigin: '0% 50%' });

      const counter = { value: 0 };

      const timeline = createTimeline({
        defaults: { ease: EASE.out },
        onComplete: () => {
          overlay.style.pointerEvents = 'none';
        },
      });

      // Absolute millisecond positions: deterministic, easy to retime.
      timeline.add(
        counter,
        {
          value: [0, 100],
          duration: 840,
          ease: 'inOut(2)',
          onUpdate: () => renderCounter(counter.value),
        },
        0,
      );

      timeline.add(lineEl, { scaleX: [0, 1], duration: 840, ease: 'inOut(2)' }, 0);

      timeline.add(
        [nameEl, roleEl],
        { opacity: [0, 1], y: [18, 0], duration: 560, delay: stagger(90) },
        90,
      );

      timeline.add(counterEl, { y: [0, -26], opacity: [1, 0], duration: 320 }, 880);
      timeline.add([nameEl, roleEl, lineEl], { opacity: [1, 0], duration: 320 }, 880);
      timeline.add(overlay, { y: ['0%', '-101%'], duration: 700, ease: 'inOut(4)' }, 1040);
      timeline.call(() => this.preloaderService.complete(), 1820);

      this.destroyRef.onDestroy(() => timeline.revert());
    });
  }
}
