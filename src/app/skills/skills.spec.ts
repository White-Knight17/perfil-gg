import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Skills } from './skills';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

describe('Skills', () => {
  let component: Skills;
  let fixture: ComponentFixture<Skills>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Skills],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
    fixture = TestBed.createComponent(Skills);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('has all skill categories with their sizes', () => {
    expect(component.frontendSkills.length).toBe(7);
    expect(component.backendSkills.length).toBe(6);
    expect(component.databaseSkills.length).toBe(3);
    expect(component.aiSkills.length).toBe(5);
    expect(component.toolsSkills.length).toBe(4);
  });

  it('every skill has a name and a numeric level between 0 and 100', () => {
    const all = [
      ...component.frontendSkills,
      ...component.backendSkills,
      ...component.databaseSkills,
      ...component.aiSkills,
    ];
    for (const skill of all) {
      expect(skill.name.length).toBeGreaterThan(0);
      expect(skill.level).toBeGreaterThanOrEqual(0);
      expect(skill.level).toBeLessThanOrEqual(100);
    }
  });

  it('every tool has a name and an icon class', () => {
    for (const tool of component.toolsSkills) {
      expect(tool.name.length).toBeGreaterThan(0);
      expect(tool.icon).toContain('fa-');
    }
  });

  it('renders a meter for every skill with its data-level', () => {
    const fills: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.skill__fill');
    expect(fills.length).toBe(
      component.frontendSkills.length +
        component.backendSkills.length +
        component.databaseSkills.length +
        component.aiSkills.length,
    );
    expect(fills[0].dataset['level']).toBe(String(component.frontendSkills[0].level));
  });

  it('renders the section heading', () => {
    const h2 = fixture.nativeElement.querySelector('h2');
    expect(h2).toBeTruthy();
    expect(h2.textContent).toContain('Herramientas');
  });

  it('renders the tool list', () => {
    expect(fixture.nativeElement.querySelectorAll('.tool').length).toBe(4);
  });
});
