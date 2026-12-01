import { Component, computed, inject } from '@angular/core';
import { ScrollRevealDirective } from '../directives/scroll-reveal.directive';
import { StaggerListDirective } from '../directives/stagger-list.directive';
import { CounterAnimationDirective } from '../directives/counter-animation.directive';
import { TiltDirective } from '../directives/tilt.directive';
import { useGithubReposQuery } from '../github';
import { pad2 } from '../motion';

/**
 * Projects — GitHub repository feed rendered as an editorial index.
 * Data flow is unchanged: TanStack Query → filter forks → top six by stars.
 */
@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [ScrollRevealDirective, StaggerListDirective, CounterAnimationDirective, TiltDirective],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects {
  readonly query = useGithubReposQuery();

  readonly isLoading = computed(() => this.query.isPending());
  readonly isError = computed(() => this.query.isError());
  readonly errorMessage = computed(() =>
    this.query.error() ? 'No se pudieron cargar los proyectos desde GitHub' : null,
  );

  readonly projects = computed(() => {
    const repos = this.query.data() ?? [];
    return repos
      .filter((repo) => !repo.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 6);
  });

  readonly isEmpty = computed(() => !this.isLoading() && this.projects().length === 0);

  readonly pad2 = pad2;

  retry(): void {
    this.query.refetch();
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
    };
    return map[language] || 'lang--default';
  }
}
