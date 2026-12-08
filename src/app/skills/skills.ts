import { Component } from '@angular/core';
import { ScrollRevealDirective } from '../directives/scroll-reveal.directive';
import { pad2 } from '../motion';

interface StackGroup {
  key: string;
  name: string;
  items: StackItem[];
}

interface StackItem {
  name: string;
  icon?: string;
}

/**
 * Skills — a typographic index, not a scoreboard.
 *
 * There is no percentage anywhere: "Angular 90" is a number nobody can verify
 * and every portfolio has it. What the section can prove is the set of tools
 * and the group each one belongs to.
 */
@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [ScrollRevealDirective],
  templateUrl: './skills.html',
  styleUrl: './skills.css',
})
export class Skills {
  readonly pad2 = pad2;

  readonly groups: StackGroup[] = [
    {
      key: 'frontend',
      name: 'Frontend',
      items: [
        { name: 'Angular' },
        { name: 'TypeScript' },
        { name: 'SASS / CSS3' },
        { name: 'HTML5' },
        { name: 'Tailwind CSS' },
        { name: 'GSAP / anime.js' },
        { name: 'Angular Material' },
      ],
    },
    {
      key: 'backend',
      name: 'Backend',
      items: [
        { name: 'NestJS' },
        { name: 'Node.js' },
        { name: 'Express' },
        { name: 'Prisma ORM' },
        { name: 'JWT Security' },
        { name: 'RESTful APIs' },
      ],
    },
    {
      key: 'data',
      name: 'Datos',
      items: [{ name: 'PostgreSQL' }, { name: 'MySQL' }, { name: 'MongoDB' }],
    },
    {
      key: 'ai',
      name: 'Inteligencia artificial',
      items: [
        { name: 'Agentes autónomos' },
        { name: 'Prompt engineering' },
        { name: 'Integración de LLMs' },
        { name: 'Machine learning' },
        { name: 'Procesamiento de lenguaje natural' },
      ],
    },
    {
      key: 'tools',
      name: 'Entorno',
      items: [
        { name: 'Docker', icon: 'fa-brands fa-docker' },
        { name: 'Git / GitHub', icon: 'fa-brands fa-github' },
        { name: 'Metodologías ágiles', icon: 'fa-solid fa-rotate' },
        { name: 'UML / DER', icon: 'fa-solid fa-diagram-project' },
      ],
    },
  ];

  /** Two-digit group count, padded so the ledger column lines up. */
  count(group: StackGroup): string {
    return pad2(group.items.length);
  }
}
