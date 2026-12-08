import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Home } from './home';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
    }).compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose the scrollToSection helper', () => {
    expect(typeof component.scrollToSection).toBe('function');
  });

  it('renders both masked title lines', () => {
    const lines = fixture.nativeElement.querySelectorAll('.hero__title-line');
    expect(lines.length).toBe(2);
    expect(lines[0].textContent).toContain('Desarrollador');
    expect(lines[1].textContent).toContain('Full-Stack');
  });

  it('renders the hero CTAs and the meta row without repeating the eyebrow facts', () => {
    expect(fixture.nativeElement.querySelectorAll('.hero__actions .btn').length).toBe(2);
    const meta = fixture.nativeElement.querySelectorAll('.hero__meta-item') as NodeListOf<HTMLElement>;
    expect(meta.length).toBe(3);
    const metaText = Array.from(meta)
      .map((item) => item.textContent ?? '')
      .join(' ');
    expect(metaText).not.toContain('Abierto a proyectos');
  });

  it('renders one source marquee group that the runtime clones to fill the viewport', () => {
    const groups = fixture.nativeElement.querySelectorAll('.marquee__group');
    expect(groups.length).toBe(1);
    expect(groups[0].querySelectorAll('span:not(.marquee__sep)').length).toBeGreaterThan(0);
  });

  it('renders the hero portrait with an optimized source and caption', () => {
    const portrait = fixture.nativeElement.querySelector('.hero__portrait');
    expect(portrait).toBeTruthy();

    const img: HTMLImageElement = portrait.querySelector('.hero__portrait-img');
    expect(img).toBeTruthy();
    expect(img.getAttribute('src')).toBe('assets/perfil/German-920.webp');
    expect(img.getAttribute('alt')).toContain('German Giorgio');
    expect(img.getAttribute('width')).toBe('920');
    expect(img.getAttribute('height')).toBe('1382');
    expect(img.getAttribute('loading')).toBe('eager');

    const caption = portrait.querySelector('.hero__portrait-caption');
    expect(caption.textContent).toContain('German Giorgio');
    expect(caption.textContent).not.toContain('Córdoba');
  });
});
