import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { animate, createScope, onScroll, utils, type Scope } from 'animejs';
import { BrowserMockup } from '../components/browser-mockup/browser-mockup';
import { pad2 } from '../motion';

interface ShowcaseProject {
  id: string;
  name: string;
  description: string;
  stack: string[];
  url: string;
  screenshot: string;
}

/**
 * Showcase — sticky horizontal gallery driven by anime.js `onScroll`.
 *
 * Desktop: the section becomes `viewport + track overflow` tall, the inner
 * panel is sticky and the track translates with scroll progress. The counter
 * and the progress hairline read the same progress value.
 * Mobile or reduced motion: the sticky model is dropped (`.showcase--static`)
 * and the track becomes a native snap carousel.
 */
@Component({
  selector: 'app-showcase',
  standalone: true,
  imports: [BrowserMockup],
  templateUrl: './showcase.html',
  styleUrl: './showcase.css',
})
export class Showcase {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('showcaseSection');
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('showcaseTrack');
  private readonly indexEl = viewChild.required<ElementRef<HTMLElement>>('currentIndex');
  private readonly progressEl = viewChild.required<ElementRef<HTMLElement>>('progressFill');

  private readonly destroyRef = inject(DestroyRef);

  private scope?: Scope;
  private resizeTimer?: ReturnType<typeof setTimeout>;

  readonly pad2 = pad2;

  projects: ShowcaseProject[] = [
    {
      id: 'wlop',
      name: 'WLOP Landing Page',
      description:
        'Landing page inmersiva para el artista digital WLOP. Galería interactiva con animaciones suaves y diseño minimalista que resalta el arte fantástico.',
      stack: ['Angular', 'TypeScript', 'GSAP', 'Tailwind CSS'],
      url: 'https://wlop-landing-page.vercel.app/',
      screenshot: '/assets/showcase/wlop-screenshot.png',
    },
    {
      id: 'clima',
      name: 'ClimaProject',
      description:
        'Aplicación del clima con búsqueda de ciudades en tiempo real. Interfaz limpia y responsiva con animaciones suaves y condiciones meteorológicas dinámicas.',
      stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'Lenis'],
      url: 'https://clima-beta-seven.vercel.app/',
      screenshot: '/assets/showcase/clima-screenshot.png',
    },
    {
      id: 'brawl',
      name: 'BrawlStats',
      description:
        'Prototipo de plataforma de estadísticas para Brawl Stars. Dashboard con animaciones GSAP que cargan progresivamente al entrar.',
      stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'GSAP'],
      url: 'https://brawl-proto.vercel.app/',
      screenshot: '/assets/showcase/brawl-screenshot.png',
    },
  ];

  constructor() {
    afterNextRender(() => {
      this.build();

      // Slide widths are viewport-relative, so a resize invalidates the travel
      // distance. Debounce and rebuild the scope from scratch.
      const onResize = (): void => {
        if (this.resizeTimer) clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => this.build(), 220);
      };

      window.addEventListener('resize', onResize);
      this.destroyRef.onDestroy(() => window.removeEventListener('resize', onResize));
    });

    this.destroyRef.onDestroy(() => this.teardown());
  }

  private build(): void {
    this.scope?.revert();

    const section = this.section().nativeElement;

    this.scope = createScope({
      root: section,
      mediaQueries: {
        desktop: '(min-width: 1024px)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
    });

    this.scope.add((self) => {
      const desktop = self?.matches['desktop'] ?? false;
      const reduce = self?.matches['reduce'] ?? false;

      const track = this.track().nativeElement;
      const indexEl = this.indexEl().nativeElement;
      const progressEl = this.progressEl().nativeElement;

      if (!desktop || reduce) {
        section.classList.add('showcase--static');
        section.style.height = '';
        utils.set(track, { x: 0 });
        utils.set(progressEl, { scaleX: 0 });
        indexEl.textContent = pad2(1);
        return;
      }

      section.classList.remove('showcase--static');

      const distance = Math.max(0, track.scrollWidth - window.innerWidth + 32);
      section.style.height = `${window.innerHeight + distance}px`;

      utils.set(progressEl, { scaleX: 0, transformOrigin: '0% 50%' });
      utils.set(track, { x: 0 });

      const total = this.projects.length;

      animate(track, {
        x: [0, -distance],
        ease: 'linear',
        autoplay: onScroll({
          target: section,
          enter: 'top top',
          leave: 'bottom bottom',
          sync: true,
        }),
        onRender: (animation) => {
          const progress = animation.progress ?? 0;
          progressEl.style.transform = `scaleX(${progress})`;
          const index = Math.min(total - 1, Math.floor(progress * total));
          indexEl.textContent = pad2(index + 1);
        },
      });
    });
  }

  private teardown(): void {
    if (this.resizeTimer) clearTimeout(this.resizeTimer);
    this.scope?.revert();
    this.scope = undefined;
  }
}
