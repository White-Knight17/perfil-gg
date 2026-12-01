import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  NgZone,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { animate, createTimeline, onScroll, stagger, utils, type JSAnimation, type Timeline } from 'animejs';
import { Home } from './home/home';
import { Projects } from './projects/projects';
import { Skills } from './skills/skills';
import { Contact } from './contact/contact';
import { Showcase } from './showcase/showcase';
import { Preloader } from './preloader/preloader';
import { LenisService } from './services/lenis.service';
import { PreloaderService } from './services/preloader.service';
import { EASE } from './motion';

interface NavLink {
  id: string;
  label: string;
  index: string;
}

/**
 * App shell — chrome, navigation and scroll orchestration.
 *
 * Preloader gate → content visible → Lenis + scroll spy + chrome motion.
 * All animation objects are anime.js and are reverted on destroy.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [Preloader, Home, Projects, Skills, Contact, Showcase],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  protected readonly navLinks: NavLink[] = [
    { id: 'home', label: 'Inicio', index: '01' },
    { id: 'projects', label: 'Proyectos', index: '02' },
    { id: 'showcase', label: 'Visual', index: '03' },
    { id: 'skills', label: 'Stack', index: '04' },
    { id: 'contact', label: 'Contacto', index: '05' },
  ];

  protected readonly activeSection = signal('home');
  protected readonly mobileMenuOpen = signal(false);
  protected readonly preloaderDone = signal(false);

  private readonly header = viewChild.required<ElementRef<HTMLElement>>('siteHeader');
  private readonly railFill = viewChild.required<ElementRef<HTMLElement>>('railFill');
  private readonly menuPanel = viewChild.required<ElementRef<HTMLElement>>('menuPanel');
  private readonly hamburgerBar1 = viewChild.required<ElementRef<HTMLElement>>('hamburgerBar1');
  private readonly hamburgerBar2 = viewChild.required<ElementRef<HTMLElement>>('hamburgerBar2');
  private readonly menuItems = viewChildren<ElementRef<HTMLElement>>('mobileMenuItem');

  private readonly lenisService = inject(LenisService);
  private readonly preloaderService = inject(PreloaderService);
  private readonly ngZone = inject(NgZone);
  private readonly destroyRef = inject(DestroyRef);

  private initialized = false;
  private readonly sectionIds = ['home', 'projects', 'showcase', 'skills', 'contact'];

  private pollTimer?: ReturnType<typeof setInterval>;
  private safetyTimer?: ReturnType<typeof setTimeout>;
  private scrollListener?: () => void;
  private railAnimation?: JSAnimation;
  private menuTimeline?: Timeline;
  private hamburgerTimeline?: Timeline;

  constructor() {
    afterNextRender(() => {
      if (this.initialized) return;
      this.initialized = true;

      // Preloader completion is signalled from an animation callback (outside
      // Angular's zone), so poll instead of relying on effect scheduling.
      this.pollTimer = setInterval(() => {
        if (this.preloaderService.done()) {
          clearInterval(this.pollTimer);
          this.onPreloaderDone();
        }
      }, 50);

      this.safetyTimer = setTimeout(() => {
        if (this.pollTimer) clearInterval(this.pollTimer);
        this.onPreloaderDone();
      }, 6000);

      utils.set(this.menuPanel().nativeElement, { y: '-100%' });
    });

    this.destroyRef.onDestroy(() => this.cleanup());
  }

  ngOnDestroy(): void {
    this.cleanup();
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  protected scrollTo(event: Event, sectionId: string): void {
    event.preventDefault();

    if (this.lenisService.instance) {
      this.lenisService.scrollTo(`#${sectionId}`, { offset: -72 });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }

    if (this.mobileMenuOpen()) this.closeMobileMenu();
  }

  // ---------------------------------------------------------------------------
  // Mobile menu
  // ---------------------------------------------------------------------------

  protected toggleMobileMenu(): void {
    if (this.mobileMenuOpen()) this.closeMobileMenu();
    else this.openMobileMenu();
  }

  protected openMobileMenu(): void {
    if (this.mobileMenuOpen()) return;
    this.mobileMenuOpen.set(true);
    document.body.style.overflow = 'hidden';

    this.ngZone.runOutsideAngular(() => {
      this.animateHamburger(true);
      this.animateMenu(true);
    });
  }

  protected closeMobileMenu(): void {
    if (!this.mobileMenuOpen()) return;
    this.mobileMenuOpen.set(false);
    document.body.style.overflow = '';

    this.ngZone.runOutsideAngular(() => {
      this.animateHamburger(false);
      this.animateMenu(false);
    });
  }

  private animateHamburger(open: boolean): void {
    this.hamburgerTimeline?.cancel();
    const bar1 = this.hamburgerBar1().nativeElement;
    const bar2 = this.hamburgerBar2().nativeElement;

    this.hamburgerTimeline = createTimeline({ defaults: { duration: 380, ease: EASE.inOut } });
    this.hamburgerTimeline.add(
      bar1,
      { rotate: open ? 45 : 0, y: open ? 3.75 : 0 },
      0,
    );
    this.hamburgerTimeline.add(
      bar2,
      { rotate: open ? -45 : 0, y: open ? -3.75 : 0 },
      0,
    );
  }

  private animateMenu(open: boolean): void {
    this.menuTimeline?.cancel();

    const panel = this.menuPanel().nativeElement;
    const items = this.menuItems().map((ref) => ref.nativeElement);

    this.menuTimeline = createTimeline({ defaults: { ease: 'inOut(3)' } });

    if (open) {
      this.menuTimeline.add(panel, { y: ['-100%', '0%'], duration: 640 }, 0);
      this.menuTimeline.add(
        items,
        { y: [30, 0], opacity: [0, 1], duration: 520, delay: stagger(70) },
        150,
      );
    } else {
      this.menuTimeline.add(
        items,
        { y: [0, -18], opacity: [1, 0], duration: 260, delay: stagger(25) },
        0,
      );
      this.menuTimeline.add(panel, { y: ['0%', '-100%'], duration: 540 }, 120);
    }
  }

  // ---------------------------------------------------------------------------
  // Keyboard
  // ---------------------------------------------------------------------------

  @HostListener('document:keydown.escape')
  protected onEscapePress(): void {
    if (this.mobileMenuOpen()) this.closeMobileMenu();
  }

  // ---------------------------------------------------------------------------
  // Preloader → chrome motion
  // ---------------------------------------------------------------------------

  private onPreloaderDone(): void {
    if (this.safetyTimer) {
      clearTimeout(this.safetyTimer);
      this.safetyTimer = undefined;
    }

    this.preloaderDone.set(true);

    setTimeout(() => {
      try {
        this.lenisService.init();
      } catch (error) {
        console.error('Lenis initialization failed:', error);
      }

      this.initChromeMotion();
    }, 120);
  }

  /**
   * Scroll progress rail + header condensation.
   * Runs outside Angular because both are pure DOM state.
   */
  private initChromeMotion(): void {
    const main = document.getElementById('main-content');
    if (!main) return;

    this.ngZone.runOutsideAngular(() => {
      this.railAnimation = animate(this.railFill().nativeElement, {
        scaleY: [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: main,
          enter: 'top top',
          leave: 'bottom bottom',
          sync: true,
        }),
      });

      const header = this.header().nativeElement;
      const sections = this.sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean) as HTMLElement[];

      let ticking = false;

      const syncChrome = (): void => {
        const scrollTop = window.scrollY;
        header.classList.toggle('is-scrolled', scrollTop > 24);

        // Active section = last section whose top crossed the nav band.
        const probe = scrollTop + 140;
        let current = sections[0]?.id ?? this.activeSection();
        let closestTop = Number.NEGATIVE_INFINITY;
        for (const section of sections) {
          const top = section.getBoundingClientRect().top + scrollTop;
          if (top <= probe && top > closestTop) {
            closestTop = top;
            current = section.id;
          }
        }

        if (current !== this.activeSection()) {
          this.activeSection.set(current);
        }

        ticking = false;
      };

      const onScrollHandler = (): void => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(syncChrome);
      };

      window.addEventListener('scroll', onScrollHandler, { passive: true });
      syncChrome();
      this.scrollListener = () => window.removeEventListener('scroll', onScrollHandler);
    });
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  private cleanup(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.safetyTimer) clearTimeout(this.safetyTimer);

    this.railAnimation?.revert();
    this.menuTimeline?.revert();
    this.hamburgerTimeline?.revert();
    this.scrollListener?.();

    if (typeof document !== 'undefined' && this.mobileMenuOpen()) {
      document.body.style.overflow = '';
    }
  }
}
