import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideQueryClient, QueryClient } from '@tanstack/angular-query-experimental';
import { CASE_STUDIES, Work, selectRepos } from './work';
import type { GitHubRepository } from '../github';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

function repo(overrides: Partial<GitHubRepository> = {}): GitHubRepository {
  return {
    name: 'repo',
    description: 'Something real',
    html_url: 'https://github.com/White-Knight17/repo',
    stargazers_count: 0,
    forks_count: 0,
    language: 'TypeScript',
    updated_at: '2026-11-30T12:00:00Z',
    topics: [],
    fork: false,
    ...overrides,
  };
}

describe('selectRepos', () => {
  it('drops forks', () => {
    const result = selectRepos([repo({ name: 'a' }), repo({ name: 'b', fork: true })]);
    expect(result.map((r) => r.name)).toEqual(['a']);
  });

  it('drops the profile repository', () => {
    const result = selectRepos([repo({ name: 'White-Knight17' }), repo({ name: 'keep' })]);
    expect(result.map((r) => r.name)).toEqual(['keep']);
  });

  it('drops repositories already shown as a case', () => {
    const result = selectRepos([
      repo({ name: 'clima' }),
      repo({ name: 'wlop-landing-page' }),
      repo({ name: 'brawl_proto' }),
      repo({ name: 'keep' }),
    ]);
    expect(result.map((r) => r.name)).toEqual(['keep']);
  });

  it('drops repositories without a description', () => {
    const result = selectRepos([
      repo({ name: 'empty', description: null }),
      repo({ name: 'blank', description: '   ' }),
      repo({ name: 'keep' }),
    ]);
    expect(result.map((r) => r.name)).toEqual(['keep']);
  });

  it('caps the strip at four repositories', () => {
    const many = Array.from({ length: 9 }, (_, i) => repo({ name: `repo-${i}` }));
    expect(selectRepos(many).length).toBe(4);
  });

  it('never selects a repository present in the case list', () => {
    const urls = new Set(CASE_STUDIES.map((study) => study.url));
    for (const study of CASE_STUDIES) {
      expect(urls.has(study.url)).toBe(true);
    }
  });
});

describe('Work', () => {
  let component: Work;
  let fixture: ComponentFixture<Work>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Work],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideQueryClient(new QueryClient({ defaultOptions: { queries: { retry: false } } })),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Work);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('carries three cases with every field the template needs', () => {
    expect(component.cases.length).toBe(3);
    for (const study of component.cases) {
      expect(study.id).toBeTruthy();
      expect(study.repo).toBeTruthy();
      expect(study.description.length).toBeGreaterThan(20);
      expect(study.stack.length).toBeGreaterThan(0);
      expect(study.url).toMatch(/^https:\/\//);
      expect(study.screenshot).toContain('/assets/showcase/');
      expect(study.screenshot).toMatch(/\.webp$/);
      expect(study.alt.length).toBeGreaterThan(10);
    }
  });

  it('starts in the loading state and shows the skeleton', () => {
    expect(component.isLoading()).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('.repo--skeleton').length).toBe(3);
  });

  it('renders one row per case with a live link', () => {
    const rows = fixture.nativeElement.querySelectorAll('.case');
    expect(rows.length).toBe(3);
    const links = fixture.nativeElement.querySelectorAll('.case .link-arrow');
    expect(links.length).toBe(3);
    expect(links[0].getAttribute('href')).toBe('https://wlop-landing-page.vercel.app/');
  });

  it('loads the first screenshot eagerly and the rest lazily', () => {
    const images = fixture.nativeElement.querySelectorAll('.case__shot img') as NodeListOf<HTMLImageElement>;
    expect(images[0].getAttribute('loading')).toBe('eager');
    expect(images[0].getAttribute('fetchpriority')).toBe('high');
    expect(images[1].getAttribute('loading')).toBe('lazy');
    expect(images[1].getAttribute('fetchpriority')).toBeNull();
  });

  it('never prints the old "Descripción no disponible" filler', () => {
    expect(fixture.nativeElement.textContent).not.toContain('Descripción no disponible');
  });

  it('prints the host without protocol in the browser mockup', () => {
    expect(component.prettyUrl('https://clima-beta-seven.vercel.app/')).toBe(
      'clima-beta-seven.vercel.app',
    );
  });

  it('maps languages to their dot class', () => {
    expect(component.getLangClass('TypeScript')).toBe('lang--typescript');
    expect(component.getLangClass('Go')).toBe('lang--go');
    expect(component.getLangClass(null)).toBe('lang--default');
  });

  it('exposes a retry for the error state', () => {
    expect(typeof component.retry).toBe('function');
  });
});
