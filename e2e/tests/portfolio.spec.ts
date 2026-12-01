import { test, expect, type Page } from '@playwright/test';

/**
 * Deterministic GitHub fixture — the projects section must not depend on the
 * live API (rate limits, flaky network) inside CI.
 */
const REPOS = [
  {
    name: 'portfolio-landing-page',
    description: 'Portfolio personal con Angular y anime.js',
    html_url: 'https://github.com/White-Knight17/portfolio-landing-page',
    stargazers_count: 12,
    forks_count: 3,
    language: 'TypeScript',
    updated_at: '2026-11-30T12:00:00Z',
    topics: ['angular', 'animejs', 'tailwind'],
    fork: false,
  },
  {
    name: 'clima',
    description: null,
    html_url: 'https://github.com/White-Knight17/clima',
    stargazers_count: 5,
    forks_count: 1,
    language: 'TypeScript',
    updated_at: '2026-10-20T12:00:00Z',
    topics: [],
    fork: false,
  },
  {
    name: 'forked-experiment',
    description: 'Should be filtered out',
    html_url: 'https://github.com/White-Knight17/forked-experiment',
    stargazers_count: 99,
    forks_count: 42,
    language: 'JavaScript',
    updated_at: '2026-09-01T12:00:00Z',
    topics: [],
    fork: true,
  },
];

async function stubBackends(page: Page): Promise<void> {
  await page.route('https://api.github.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(REPOS) }),
  );
  await page.route('https://formspree.io/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }),
  );
}

/**
 * The suite runs with reduced motion for determinism: the preloader releases
 * the site immediately and no entrance animation races the assertions.
 * Emulation is applied per page (before navigation), not through `use`,
 * because the config option did not reach the browser context in CI.
 */
async function openSite(
  page: Page,
  reducedMotion: 'reduce' | 'no-preference' = 'reduce',
): Promise<void> {
  await page.emulateMedia({ reducedMotion });
  await stubBackends(page);
  await page.goto('/');
  await expect(page.locator('.site-content')).toHaveClass(/site-content--visible/, {
    timeout: 10_000,
  });
}

test.describe('Portfolio', () => {
  test.beforeEach(async ({ page }) => {
    await openSite(page);
  });

  test('loads with the right document title', async ({ page }) => {
    await expect(page).toHaveTitle(/German Giorgio/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('renders the hero headline, availability label, portrait and CTAs', async ({ page }) => {
    const title = page.locator('.hero__title');
    await expect(title).toContainText('Desarrollador');
    await expect(title).toContainText('Full-Stack');

    await expect(page.locator('.hero__eyebrow')).toContainText('Disponible para nuevos proyectos');

    const portrait = page.locator('.hero__portrait-img');
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute('alt', /German Giorgio/);
    const loaded = await portrait.evaluate((img: HTMLImageElement) => img.naturalWidth > 0);
    expect(loaded).toBe(true);

    await expect(page.locator('.hero__actions .btn')).toHaveCount(2);
    await expect(page.locator('.hero__meta-item')).toHaveCount(4);
  });

  test('desktop navigation has five sections and marks the visited one', async ({ page }) => {
    const links = page.locator('nav.nav a.nav-link');
    await expect(links).toHaveCount(5);
    await expect(links).toContainText(['Inicio', 'Proyectos', 'Visual', 'Stack', 'Contacto']);

    await page.locator('nav.nav a.nav-link', { hasText: 'Proyectos' }).click();
    await expect(page.locator('nav.nav a.nav-link', { hasText: 'Proyectos' })).toHaveAttribute(
      'aria-current',
      'page',
      { timeout: 8_000 },
    );
  });

  test('projects section renders the GitHub feed without forks', async ({ page }) => {
    const cards = page.locator('.project-card');
    await expect(cards).toHaveCount(2);
    await expect(cards.first().locator('.project-card__name')).toHaveText('portfolio-landing-page');
    await expect(cards.first()).toContainText('TypeScript');
    await expect(cards.first().locator('.project-card__link')).toHaveAttribute(
      'href',
      'https://github.com/White-Knight17/portfolio-landing-page',
    );
    // Stars are animated counters; with reduced motion they render the final value.
    await expect(cards.first().locator('.project-card__stats')).toContainText('12');
  });

  test('showcase renders one slide per project with a live link', async ({ page }) => {
    await expect(page.locator('.showcase__name')).toHaveCount(3);
    await expect(page.locator('.showcase__head')).toContainText('En producción');
    await expect(page.locator('.showcase__count')).toContainText('/ 03');
    await expect(page.locator('.showcase__info a.link-arrow').first()).toHaveAttribute(
      'href',
      'https://wlop-landing-page.vercel.app/',
    );
  });

  test('skills render five groups and their meters', async ({ page }) => {
    const groups = page.locator('.skill-group');
    await expect(groups).toHaveCount(5);
    await expect(page.locator('.skill-group__name')).toContainText([
      'Frontend',
      'Backend',
      'Datos',
      'Inteligencia artificial',
      'Entorno',
    ]);
    await expect(page.locator('.skill__fill')).toHaveCount(21);
    await expect(page.locator('.skill__fill').first()).toHaveAttribute('data-level', '90');
  });

  test('contact form validates, submits and shows the success state', async ({ page }) => {
    const submit = page.locator('.form__actions button[type="submit"]');
    await expect(submit).toBeDisabled();

    await page.fill('#name', 'A');
    await page.locator('#email').click();
    await expect(page.locator('.field__error')).toContainText('Mínimo 2 caracteres');

    await page.fill('#name', 'German');
    await page.fill('#email', 'german@example.com');
    await page.fill('#subject', 'Proyecto nuevo');
    await page.fill('#message', 'Quiero construir un portfolio con animaciones.');
    await expect(submit).toBeEnabled();

    await submit.click();
    await expect(page.locator('.feedback__title')).toHaveText('Mensaje enviado');
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('footer exposes the social profiles', async ({ page }) => {
    const footer = page.locator('.site-footer');
    await expect(footer.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/White-Knight17',
    );
    await expect(footer.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/germangiorgio/',
    );
    await expect(footer.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute(
      'href',
      'https://wa.me/5493541617031',
    );
  });

  test('mobile menu opens, locks scroll and closes with Escape', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    const hamburger = page.locator('.hamburger');
    const panel = page.locator('.menu-panel');

    await expect(hamburger).toBeVisible();
    await expect(hamburger).toHaveAttribute('aria-expanded', 'false');

    await hamburger.click();
    await expect(panel).toHaveClass(/is-open/);
    await expect(hamburger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

    await page.keyboard.press('Escape');
    await expect(panel).not.toHaveClass(/is-open/);
    await expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });

  test('has no uncaught runtime errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.reload();
    await expect(page.locator('.site-content')).toHaveClass(/site-content--visible/, {
      timeout: 10_000,
    });
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });
});

test.describe('Preloader', () => {
  test('covers the site and releases it once the intro completes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await stubBackends(page);
    await page.goto('/');

    const overlay = page.locator('.preloader-overlay');
    await expect(overlay).toHaveCSS('display', 'grid');
    await expect(page.locator('.site-content')).not.toHaveClass(/site-content--visible/);

    await expect(page.locator('.site-content')).toHaveClass(/site-content--visible/, {
      timeout: 12_000,
    });
    await expect(overlay).toHaveCSS('pointer-events', 'none');
  });
});
