import { Component, computed } from '@angular/core';
import { BrowserMockup } from '../components/browser-mockup/browser-mockup';
import { ScrollRevealDirective } from '../directives/scroll-reveal.directive';
import { StaggerListDirective } from '../directives/stagger-list.directive';
import { GitHubRepository, useGithubReposQuery } from '../github';
import { pad2 } from '../motion';

export interface CaseStudy {
  id: string;
  name: string;
  /** Repo name on GitHub, used to keep the live feed from repeating the case */
  repo: string;
  description: string;
  stack: string[];
  url: string;
  screenshot: string;
  alt: string;
}

/**
 * Three shipped, deployed products. Copy comes from the projects' own
 * descriptions; nothing here is invented.
 */
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'wlop',
    name: 'WLOP Landing Page',
    repo: 'wlop-landing-page',
    description:
      'Landing page inmersiva para el artista digital WLOP. Galería interactiva con animaciones suaves y diseño minimalista que resalta el arte fantástico.',
    stack: ['Angular', 'TypeScript', 'GSAP', 'Tailwind CSS'],
    url: 'https://wlop-landing-page.vercel.app/',
    screenshot: '/assets/showcase/wlop-screenshot.webp',
    alt: 'Captura de la landing page de WLOP: galería del artista con arte fantástico',
  },
  {
    id: 'clima',
    name: 'ClimaProject',
    repo: 'clima',
    description:
      'Aplicación del clima con búsqueda de ciudades en tiempo real. Interfaz limpia y responsiva con animaciones suaves y condiciones meteorológicas dinámicas.',
    stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'Lenis'],
    url: 'https://clima-beta-seven.vercel.app/',
    screenshot: '/assets/showcase/clima-screenshot.webp',
    alt: 'Captura de ClimaProject: panel del clima con temperatura y pronóstico',
  },
  {
    id: 'brawl',
    name: 'BrawlStats',
    repo: 'brawl_proto',
    description:
      'Prototipo de plataforma de estadísticas para Brawl Stars. Dashboard con animaciones que cargan progresivamente al entrar.',
    stack: ['Angular', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    url: 'https://brawl-proto.vercel.app/',
    screenshot: '/assets/showcase/brawl-screenshot.webp',
    alt: 'Captura de BrawlStats: dashboard de estadísticas con tarjetas de personajes',
  },
];

const GITHUB_USERNAME = 'White-Knight17';
const MAX_REPOS = 4;

/**
 * The live feed is a secondary device: it must never repeat a case, never show
 * the profile repo, never show a fork, and never render a repo with no
 * description (which used to print "Descripción no disponible" six times).
 */
export function selectRepos(
  repos: readonly GitHubRepository[],
  cases: readonly CaseStudy[] = CASE_STUDIES,
): GitHubRepository[] {
  const excluded = new Set<string>();
  for (const study of cases) {
    excluded.add(study.repo.toLowerCase());
    excluded.add(study.url);
  }

  return repos
    .filter((repo) => !repo.fork)
    .filter((repo) => repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase())
    .filter((repo) => !excluded.has(repo.name.toLowerCase()) && !excluded.has(repo.html_url))
    .filter((repo) => Boolean(repo.description?.trim()))
    .slice(0, MAX_REPOS);
}

/**
 * Work — the page's proof. Three live cases carry the section; the GitHub
 * feed follows as a compact list so the two devices do not compete.
 */
@Component({
  selector: 'app-work',
  standalone: true,
  imports: [BrowserMockup, ScrollRevealDirective, StaggerListDirective],
  templateUrl: './work.html',
  styleUrl: './work.css',
})
export class Work {
  readonly cases = CASE_STUDIES;

  private readonly query = useGithubReposQuery();

  readonly isLoading = computed(() => this.query.isPending());
  readonly isError = computed(() => this.query.isError());
  readonly repos = computed(() => selectRepos(this.query.data() ?? [], this.cases));
  readonly isEmpty = computed(() => !this.isLoading() && !this.isError() && this.repos().length === 0);
  readonly errorMessage = computed(() =>
    this.query.error() ? 'No pudimos leer los repositorios desde GitHub.' : null,
  );

  readonly pad2 = pad2;

  retry(): void {
    this.query.refetch();
  }

  /** Prints the origin without the protocol, e.g. `wlop-landing-page.vercel.app` */
  prettyUrl(url: string): string {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }

  getLangClass(language: string | null): string {
    if (!language) return 'lang--default';
    const map: Record<string, string> = {
      TypeScript: 'lang--typescript',
      JavaScript: 'lang--javascript',
      Python: 'lang--python',
      HTML: 'lang--html',
      CSS: 'lang--css',
      SCSS: 'lang--scss',
      Go: 'lang--go',
    };
    return map[language] || 'lang--default';
  }
}
