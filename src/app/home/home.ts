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
  splitText,
  stagger,
  utils,
  waapi,
  type Scope,
  type WAAPIAnimation,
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
  private readonly titleCaret = viewChild.required<ElementRef<HTMLElement>>('titleCaret');
  private readonly heroSub = viewChild.required<ElementRef<HTMLElement>>('heroSub');
  private readonly heroDesc = viewChild.required<ElementRef<HTMLElement>>('heroDesc');
  private readonly heroActions = viewChild.required<ElementRef<HTMLElement>>('heroActions');
  private readonly heroMeta = viewChild.required<ElementRef<HTMLElement>>('heroMeta');
  private readonly portrait = viewChild.required<ElementRef<HTMLElement>>('portrait');
  private readonly portraitImg = viewChild.required<ElementRef<HTMLImageElement>>('portraitImg');
  private readonly marqueeTrack = viewChild.required<ElementRef<HTMLElement>>('marqueeTrack');
  private readonly marqueeGroup = viewChild.required<ElementRef<HTMLElement>>('marqueeGroup');
  private readonly actionButtons = viewChildren<ElementRef<HTMLElement>>('magnetBtn');

  private readonly preloaderService = inject(PreloaderService);
  private readonly lenisService = inject(LenisService);
  private readonly animationConfig = inject(AnimationConfigService);
  private readonly destroyRef = inject(DestroyRef);

  private pollTimer?: ReturnType<typeof setInterval>;
  private resizeTimer?: ReturnType<typeof setTimeout>;
  private heroStarted = false;
  private scope?: Scope;
  private marqueeAnimation?: WAAPIAnimation;
  private marqueeWidth = 0;
  private magneticCleanups: Array<() => void> = [];
  private removeResizeListener?: () => void;

  constructor() {
    afterNextRender(() => {
      if (this.animationConfig.reducedMotion()) {
        this.revealStaticHero();
      }
      this.pollTimer = setInterval(() => this.checkPreloader(), 60);

      // The strip needs enough copies to cover the viewport at every scroll
      // position; refill when the viewport grows.
      const onResize = (): void => {
        if (this.resizeTimer) clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => this.fillMarquee(), 220);
      };
      window.addEventListener('resize', onResize);
      this.removeResizeListener = () => window.removeEventListener('resize', onResize);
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
        this.portrait().nativeElement,
      ],
      { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' },
    );
  }

  // ─── Choreography ──────────────────────────────────────────────────────

  private startHero(): void {
    if (this.heroStarted) return;
    this.heroStarted = true;

    requestAnimationFrame(() => {
      const marqueeWidth = this.fillMarquee();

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
        if (marqueeWidth > 0) this.startMarquee(marqueeWidth);
        this.initMagneticButtons();
      });
    });
  }

  private animateEntrance(): void {
    const line1 = this.titleLine1().nativeElement;
    const line2 = this.titleLine2().nativeElement;
    const sub = this.heroSub().nativeElement;
    const desc = this.heroDesc().nativeElement;
    const actions = this.heroActions().nativeElement;
    const meta = this.heroMeta().nativeElement;
    const eyebrow = this.eyebrowText().nativeElement;
    const portrait = this.portrait().nativeElement;
    const caret = this.titleCaret().nativeElement;

    // Split both headline lines so the "D" can drop on its own, the rest of
    // the word can ride a traveling wave and "Full-Stack" can be typed.
    const firstLine = splitText(line1, { words: false, chars: true, accessible: true });
    const secondLine = splitText(line2, { words: false, chars: true, accessible: true });

    const firstChars = firstLine.chars;
    const leadChar = firstChars.at(0);
    const waveChars = firstChars.slice(1);
    const typedChars = secondLine.chars;

    if (!leadChar || waveChars.length === 0 || typedChars.length === 0) {
      utils.set([line1, line2], { opacity: 1, y: 0 });
      return;
    }

    // Timing ---------------------------------------------------------------
    const waveStagger = 22;
    const waveStart = 470;
    const waveDuration = 560;
    const typeStagger = 62;
    const waveEnd = waveStart + (waveChars.length - 1) * waveStagger + waveDuration;
    const typeStart = waveEnd + 90;
    const typeDuration = typedChars.length * typeStagger;

    // Initial states -------------------------------------------------------
    utils.set(leadChar, { y: '-118%', opacity: 0, rotate: -10 });
    utils.set(waveChars, { y: '74%', opacity: 0 });
    utils.set(typedChars, { opacity: 0 });
    utils.set([sub, desc, actions, meta], { opacity: 0, y: 26 });
    utils.set(eyebrow, { opacity: 0 });
    utils.set(portrait, { opacity: 0, y: 40, clipPath: 'inset(0% 0% 100% 0%)' });
    utils.set(caret, { opacity: 0, x: 0 });

    const timeline = createTimeline({ defaults: { ease: EASE.outLong } });

    // Availability label: fade + scramble.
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

    // 1. The "D" drops in from above and bounces into place.
    timeline.add(
      leadChar,
      {
        y: ['-118%', '0%'],
        opacity: [0, 1],
        rotate: [-10, 0],
        duration: 470,
        ease: 'outBack(2)',
      },
      110,
    );

    // 2. Once it lands, the rest of the word follows as a traveling wave.
    timeline.add(
      waveChars,
      {
        y: ['74%', '-6%', '0%'],
        opacity: [0, 1],
        duration: waveDuration,
        delay: stagger(waveStagger),
        ease: 'out(2)',
      },
      waveStart,
    );

    // 3. "Full-Stack" is typed character by character.
    timeline.set(caret, { opacity: 1 }, typeStart - 50);
    timeline.add(
      typedChars,
      { opacity: [0, 1], duration: 1, delay: stagger(typeStagger), ease: 'linear' },
      typeStart,
    );

    // The caret steps from character to character with the typing.
    const caretStops = typedChars.map((char) => char.offsetLeft + char.offsetWidth);
    const caretCursor = { index: 0 };
    caret.style.transform = `translateX(${caretStops[0]}px)`;

    timeline.add(
      caretCursor,
      {
        index: [0, caretStops.length - 1],
        duration: typeDuration,
        ease: 'linear',
        onUpdate: () => {
          const index = Math.min(caretStops.length - 1, Math.floor(caretCursor.index));
          caret.style.transform = `translateX(${caretStops[index]}px)`;
        },
      },
      typeStart,
    );

    // Blink twice and fade the caret once the word is complete.
    timeline.add(
      caret,
      { opacity: [1, 0, 1, 0], duration: 640, ease: 'linear' },
      typeStart + typeDuration + 240,
    );

    // Supporting content ---------------------------------------------------
    timeline.add(
      portrait,
      {
        opacity: [0, 1],
        y: [40, 0],
        clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)'],
        duration: 1100,
      },
      620,
    );
    timeline.add([sub, desc], { opacity: [0, 1], y: [26, 0], delay: stagger(90) }, 1260);
    timeline.add(actions, { opacity: [0, 1], y: [26, 0], duration: 780 }, 1440);
    timeline.add(meta, { opacity: [0, 1], y: [26, 0], duration: 780 }, 1580);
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

    animate(this.portraitImg().nativeElement, {
      y: [-7, 7],
      duration: 6400,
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

  /**
   * Clone the source group until the track covers the viewport plus one group,
   * so shifting by exactly one group never exposes a gap. Returns the group
   * width (the distance travelled per loop).
   */
  private fillMarquee(): number {
    const track = this.marqueeTrack().nativeElement;
    const group = this.marqueeGroup().nativeElement;
    const groupWidth = group.getBoundingClientRect().width;
    if (!groupWidth) return 0;

    const required = window.innerWidth + groupWidth;
    let clones = track.querySelectorAll('[data-marquee-clone]').length;

    while (track.scrollWidth < required && clones < 12) {
      const clone = group.cloneNode(true) as HTMLElement;
      clone.removeAttribute('id');
      clone.setAttribute('data-marquee-clone', '');
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
      clones += 1;
    }

    return groupWidth;
  }

  /**
   * Infinite marquee: the track travels exactly one group width and restarts.
   * Because every copy is identical, the restart is invisible.
   */
  private startMarquee(groupWidth: number): void {
    this.marqueeWidth = groupWidth;
    this.marqueeAnimation?.revert();
    this.marqueeAnimation = waapi.animate(this.marqueeTrack().nativeElement, {
      x: [0, -groupWidth],
      duration: (groupWidth / 70) * 1000,
      loop: true,
      ease: 'linear',
    });

    // Late webfonts change the group width; re-measure once they are ready so
    // the loop distance keeps matching the real group.
    document.fonts?.ready.then(() => {
      if (!this.heroStarted) return;
      const width = this.fillMarquee();
      if (width > 0 && Math.abs(width - this.marqueeWidth) > 1) {
        this.startMarquee(width);
      }
    });
  }

  private initMagneticButtons(): void {
    this.magneticCleanups = this.actionButtons().map((ref) => magnetic(ref.nativeElement, 0.22));
  }

  private teardown(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.removeResizeListener?.();
    this.marqueeAnimation?.revert();
    this.marqueeAnimation = undefined;
    this.magneticCleanups.forEach((cleanup) => cleanup());
    this.magneticCleanups = [];
    this.scope?.revert();
    this.scope = undefined;
  }
}
