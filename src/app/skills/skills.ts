import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { animate, createScope, onScroll, stagger, utils, type Scope } from 'animejs';
import { ScrollRevealDirective } from '../directives/scroll-reveal.directive';

interface Skill {
  name: string;
  level: number;
}

interface Tool {
  name: string;
  icon: string;
}

/**
 * Skills — capability matrix with anime.js meters.
 * Every meter starts at 0 and grows to its `data-level` when the section
 * enters the viewport; reduced motion jumps straight to the final width.
 */
@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [ScrollRevealDirective],
  templateUrl: './skills.html',
  styleUrl: './skills.css',
})
export class Skills {
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('skillsSection');
  private readonly destroyRef = inject(DestroyRef);

  private scope?: Scope;

  readonly frontendSkills: Skill[] = [
    { name: 'Angular', level: 90 },
    { name: 'TypeScript', level: 85 },
    { name: 'SASS / CSS3', level: 80 },
    { name: 'HTML5', level: 95 },
    { name: 'Tailwind CSS', level: 75 },
    { name: 'GSAP / anime.js', level: 78 },
    { name: 'Angular Material', level: 85 },
  ];

  readonly backendSkills: Skill[] = [
    { name: 'NestJS', level: 85 },
    { name: 'Node.js', level: 90 },
    { name: 'Express', level: 80 },
    { name: 'Prisma ORM', level: 75 },
    { name: 'JWT Security', level: 80 },
    { name: 'RESTful APIs', level: 90 },
  ];

  readonly databaseSkills: Skill[] = [
    { name: 'PostgreSQL', level: 80 },
    { name: 'MySQL', level: 75 },
    { name: 'MongoDB', level: 70 },
  ];

  readonly aiSkills: Skill[] = [
    { name: 'Agentes autónomos', level: 85 },
    { name: 'Prompt engineering', level: 80 },
    { name: 'Integración de LLMs', level: 75 },
    { name: 'Machine learning', level: 70 },
    { name: 'Procesamiento de lenguaje natural', level: 75 },
  ];

  readonly toolsSkills: Tool[] = [
    { name: 'Docker', icon: 'fa-brands fa-docker' },
    { name: 'Git / GitHub', icon: 'fa-brands fa-github' },
    { name: 'Metodologías ágiles', icon: 'fa-solid fa-rotate' },
    { name: 'UML / DER', icon: 'fa-solid fa-diagram-project' },
  ];

  constructor() {
    afterNextRender(() => {
      const section = this.section().nativeElement;

      this.scope = createScope({
        root: section,
        mediaQueries: { reduce: '(prefers-reduced-motion: reduce)' },
      });

      this.scope.add((self) => {
        const fills = Array.from(section.querySelectorAll<HTMLElement>('.skill__fill'));
        if (!fills.length) return;

        const levelOf = (element: HTMLElement): string =>
          `${Number(element.dataset['level'] ?? 0)}%`;

        if (self?.matches['reduce']) {
          fills.forEach((fill) => utils.set(fill, { width: levelOf(fill) }));
          return;
        }

        fills.forEach((fill) => utils.set(fill, { width: '0%' }));

        animate(fills, {
          width: (target: unknown) => levelOf(target as HTMLElement),
          duration: 1300,
          delay: stagger(55),
          ease: 'out(3)',
          autoplay: onScroll({ target: section, enter: 'bottom-=10% top' }),
        });
      });
    });

    this.destroyRef.onDestroy(() => {
      this.scope?.revert();
      this.scope = undefined;
    });
  }
}
