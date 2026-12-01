import {
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  NgZone,
  afterNextRender,
} from '@angular/core';
import { createAnimatable, utils, type AnimatableObject } from 'animejs';
import { AnimationConfigService } from '../services/animation-config.service';
import { hasFinePointer } from '../motion';

/**
 * TiltDirective — 3D pointer tilt with anime.js `createAnimatable`.
 * Fine pointers only; reduced-motion users and touch devices get a static card.
 *
 * ```html
 * <article appTilt [maxTilt]="8">...</article>
 * ```
 */
@Directive({
  selector: '[appTilt]',
  standalone: true,
})
export class TiltDirective implements OnDestroy {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ngZone = inject(NgZone);
  private readonly animationConfig = inject(AnimationConfigService);

  /** Max rotation in degrees */
  readonly maxTilt = input(8);

  /** CSS perspective in px */
  readonly perspective = input(1000);

  /** Scale factor while hovering */
  readonly hoverScale = input(1.015);

  private element?: HTMLElement;
  private field?: AnimatableObject;

  private readonly onPointerMove = (event: PointerEvent): void => {
    const node = this.element;
    const field = this.field;
    if (!node || !field) return;

    const rect = node.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;

    field['rotateY'](nx * this.maxTilt() * 2);
    field['rotateX'](ny * this.maxTilt() * -2);
    field['scale'](this.hoverScale());
  };

  private readonly onPointerLeave = (): void => {
    this.field?.['rotateY'](0);
    this.field?.['rotateX'](0);
    this.field?.['scale'](1);
  };

  constructor() {
    afterNextRender(() => {
      if (this.animationConfig.reducedMotion() || !hasFinePointer()) return;

      this.ngZone.runOutsideAngular(() => {
        const node = this.el.nativeElement;
        this.element = node;

        utils.set(node, { perspective: this.perspective() });

        this.field = createAnimatable(node, {
          rotateX: { duration: 320, ease: 'out(3)' },
          rotateY: { duration: 320, ease: 'out(3)' },
          scale: { duration: 320, ease: 'out(3)' },
        });

        node.addEventListener('pointermove', this.onPointerMove);
        node.addEventListener('pointerleave', this.onPointerLeave);
      });
    });
  }

  ngOnDestroy(): void {
    if (!this.element) return;
    this.element.removeEventListener('pointermove', this.onPointerMove);
    this.element.removeEventListener('pointerleave', this.onPointerLeave);
    this.field?.revert();
  }
}
