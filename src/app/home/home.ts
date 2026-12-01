import {
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  animate,
  createScope,
  createTimeline,
  onScroll,
  scrambleText,
  stagger,
  utils,
  waapi,
  type Scope,
} from 'animejs';
import { PreloaderService } from '../services/preloader.service';
import { LenisService } from '../services/lenis.service';
import { AnimationConfigService } from '../services/animation-config.service';
import { EASE, magnetic } from '../motion';

/**
 * Home — editorial hero with an anime.js choreography released by the preloader.
 *
 * Sequence: availability label scramble → masked title lines → subtitle and
 * description → CTAs → meta row. Ambient layers (grid glow) loop forever and
 * the grid drifts with scroll progress.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnDestroy {
  private readonly hero = viewChild.required<ElementRef<HTMLElement>>('hero');
  private readonly gridLayer = viewChild.required<ElementRef<HTMLElement>>('gridLayer');
  private readonly glowLayer = viewChild.required<ElementRef<HTMLElement>>('glowLayer');
  private readonly eyebrowText = viewChild.required<ElementRef<HTMLElement>>('eyebrowText');
  private readonly titleLine1 = viewChild.required<ElementRef<HTMLElement>>('titleLine1');
  private readonly titleLine2 = viewChild.required<ElementRef<HTMLElement>>('titleLine2');
  private readonly heroSub = viewChild.required<ElementRef<HTMLElement>>('heroSub');
  private readonly heroDesc = viewChild.required<ElementRef<HTMLElement>>('heroDesc');
  private readonly heroActions = viewChild.required<ElementRef<HTMLElement>>('heroActions');
  private readonly heroMeta = viewChild.required<ElementRef<HTMLElement>>('heroMeta');
  private readonly marqueeTrack = viewChild.required<ElementRef<HTMLElement>>('marqueeTrack');
  private readonly actionButtons = viewChildren<ElementRef<HTMLElement>>('magnetBtn');

  private readonly preloaderService = inject(PreloaderService);
  private readonly lenisService = inject(LenisService);
  private readonly animationConfig = inject(AnimationConfigService);
  private readonly destroyRef = inject(DestroyRef);

  private pollTimer?: ReturnType<typeof setInterval>;
  private heroStarted = false;
  private scope?: Scope;
  private magneticCleanups: Array<() => void> = [];

  constructor() {
    afterNextRender(() => {
      if (this.animationConfig.reducedMotion()) {
        this.revealStaticHero();
      }
      this.pollTimer = setInterval(() => this.checkPreloader(), 60);
    });

    this.destroyRef.onDestroy(() => this.teardown());
  }

  ngOnDestroy(): void {
    this.teardown();
  }

  /** Smooth-scroll helper used by the hero CTAs. */
  scrollToSection(sectionId: string): void {
    if (this.lenisService.instance) {
      this.lenisService.scrollTo(`#${sectionId}`, { offset: -72 });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // ─── Gate ──────────────────────────────────────────────────────────────

  private checkPreloader(): void {
    if (this.preloaderService.done()) {
      if (this.pollTimer) clearInterval(this.pollTimer);
      this.startHero();
      return;
    }
  }

  /**
   * Last-resort static reveal: if the gate never opens, content is visible.
   */
  private revealStaticHero(): void {
    utils.set(
      [
        this.eyebrowText().nativeElement,
        this.titleLine1().nativeElement,
        this.titleLine2().nativeElement,
        this.heroSub().nativeElement,
        this.heroDesc().nativeElement,
        this.heroActions().nativeElement,
        this.heroMeta().nativeElement,
      ],
      { opacity: 1, y: 0 },
    );
  }

  // ─── Choreography ──────────────────────────────────────────────────────

  private startHero(): void {
    if (this.heroStarted) return;
    this.heroStarted = true;

    requestAnimationFrame(() => {
      this.scope = createScope({
        root: this.hero().nativeElement,
        defaults: { ease: EASE.outLong },
        mediaQueries: { reduce: '(prefers-reduced-motion: reduce)' },
      });

      this.scope.add((self) => {
        if (self?.matches['reduce']) {
          this.revealStaticHero();
          return;
        }

        this.animateEntrance();
        this.animateAmbientLayers();
        this.animateMarquee();
        this.initMagneticButtons();
      });
    });
  }

  private animateEntrance(): void {
    const lines = [this.titleLine1().nativeElement, this.titleLine2().nativeElement];
    const sub = this.heroSub().nativeElement;
    const desc = this.heroDesc().nativeElement;
    const actions = this.heroActions().nativeElement;
    const meta = this.heroMeta().nativeElement;
    const eyebrow = this.eyebrowText().nativeElement;

    utils.set(lines, { y: '112%', opacity: 0 });
    utils.set([sub, desc, actions, meta], { opacity: 0, y: 26 });
    utils.set(eyebrow, { opacity: 0 });

    const timeline = createTimeline({ defaults: { duration: 900, ease: EASE.outLong } });

    timeline.add(eyebrow, { opacity: [0, 1], duration: 400 }, 0);
    timeline.add(
      eyebrow,
      {
        innerHTML: scrambleText({
          text: 'Disponible para nuevos proyectos',
          chars: 'lowercase',
          duration: 1100,
          revealRate: 45,
          settleDuration: 220,
        }),
      },
      60,
    );

    timeline.add(
      lines,
      { y: ['112%', '0%'], opacity: [0, 1], duration: 1150, delay: stagger(120) },
      120,
    );

    timeline.add([sub, desc], { opacity: [0, 1], y: [26, 0], delay: stagger(90) }, 460);
    timeline.add(actions, { opacity: [0, 1], y: [26, 0], duration: 780 }, 660);
    timeline.add(meta, { opacity: [0, 1], y: [26, 0], duration: 780 }, 800);
  }

  private animateAmbientLayers(): void {
    const glow = this.glowLayer().nativeElement;
    const grid = this.gridLayer().nativeElement;
    const hero = this.hero().nativeElement;

    animate(glow, {
      scale: [1, 1.14],
      opacity: [0.5, 0.9],
      duration: 7200,
      loop: true,
      alternate: true,
      ease: 'inOut(2)',
    });

    animate(grid, {
      y: [0, 96],
      ease: 'linear',
      autoplay: onScroll({
        target: hero,
        enter: 'top top',
        leave: 'bottom top',
        sync: true,
      }),
    });
  }

  private animateMarquee(): void {
    waapi.animate(this.marqueeTrack().nativeElement, {
      x: ['0%', '-50%'],
      duration: 28000,
      loop: true,
      ease: 'linear',
    });
  }

  private initMagneticButtons(): void {
    this.magneticCleanups = this.actionButtons().map((ref) => magnetic(ref.nativeElement, 0.22));
  }

  private teardown(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.magneticCleanups.forEach((cleanup) => cleanup());
    this.magneticCleanups = [];
    this.scope?.revert();
    this.scope = undefined;
  }
}
