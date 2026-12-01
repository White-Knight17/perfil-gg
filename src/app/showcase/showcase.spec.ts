import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Showcase } from './showcase';

describe('Showcase', () => {
  let component: Showcase;
  let fixture: ComponentFixture<Showcase>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Showcase],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(Showcase);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a projects array with at least one project', () => {
    expect(Array.isArray(component.projects)).toBe(true);
    expect(component.projects.length).toBeGreaterThan(0);
  });

  it('each project should have required fields', () => {
    for (const project of component.projects) {
      expect(typeof project.id).toBe('string');
      expect(typeof project.name).toBe('string');
      expect(typeof project.description).toBe('string');
      expect(Array.isArray(project.stack)).toBe(true);
      expect(project.url).toBeTruthy();
      expect(project.screenshot).toBeTruthy();
    }
  });

  it('should render the showcase header with title and index meter', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.showcase__head')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.showcase__count')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.showcase__progress-fill')).toBeTruthy();
  });

  it('should render one slide per project with name and description', () => {
    fixture.detectChanges();

    const slides = fixture.nativeElement.querySelectorAll('.showcase__slide');
    expect(slides.length).toBe(component.projects.length);

    const names = fixture.nativeElement.querySelectorAll('.showcase__name');
    expect(names.length).toBe(component.projects.length);
    expect(names[0].textContent).toContain(component.projects[0].name);
  });

  it('should render the stack of every project', () => {
    fixture.detectChanges();

    const tags = fixture.nativeElement.querySelectorAll('.showcase__stack li');
    const expected = component.projects.reduce((total, project) => total + project.stack.length, 0);
    expect(tags.length).toBe(expected);
  });

  it('should render a live link for every project', () => {
    fixture.detectChanges();

    const links: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll(
      '.showcase__info a.link-arrow',
    );
    expect(links.length).toBe(component.projects.length);
    expect(links[0].href).toBe(component.projects[0].url);
  });

  it('should pad indexes to two digits', () => {
    expect(component.pad2(1)).toBe('01');
    expect(component.pad2(12)).toBe('12');
  });

  it('should render without animation APIs in a DOM-less test environment', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
