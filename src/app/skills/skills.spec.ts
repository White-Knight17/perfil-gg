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

  it('keeps the five groups in order with their real sizes', () => {
    expect(component.groups.map((group) => group.name)).toEqual([
      'Frontend',
      'Backend',
      'Datos',
      'Inteligencia artificial',
      'Entorno',
    ]);
    expect(component.groups.map((group) => group.items.length)).toEqual([7, 6, 3, 5, 4]);
  });

  it('does not store a numeric level on any technology', () => {
    for (const group of component.groups) {
      for (const item of group.items) {
        expect(Object.keys(item)).not.toContain('level');
      }
    }
  });

  it('pads the group count to two digits', () => {
    expect(component.count(component.groups[0])).toBe('07');
    expect(component.count(component.groups[2])).toBe('03');
  });

  it('renders one ledger row per group with every technology', () => {
    const rows = fixture.nativeElement.querySelectorAll('.stack-row');
    expect(rows.length).toBe(5);

    const tools = fixture.nativeElement.querySelectorAll('.stack-row__tools li');
    const total = component.groups.reduce((sum, group) => sum + group.items.length, 0);
    expect(tools.length).toBe(total);
  });

  it('renders no percentage meter', () => {
    expect(fixture.nativeElement.querySelectorAll('.skill__fill').length).toBe(0);
    expect(fixture.nativeElement.querySelector('.skill__meter')).toBeNull();
  });

  it('keeps icons only on the tools group', () => {
    const icons = fixture.nativeElement.querySelectorAll('.stack-row__tools i');
    expect(icons.length).toBe(4);
  });

  it('renders the section heading', () => {
    const h2 = fixture.nativeElement.querySelector('h2');
    expect(h2).toBeTruthy();
    expect(h2.textContent).toContain('Herramientas');
  });
});
