import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { Preloader } from './preloader';
import { PreloaderService } from '../services/preloader.service';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

describe('Preloader', () => {
  let component: Preloader;
  let fixture: ComponentFixture<Preloader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Preloader],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [PreloaderService],
    }).compileComponents();

    fixture = TestBed.createComponent(Preloader);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('renders the full-screen overlay', () => {
    expect(fixture.nativeElement.querySelector('.preloader-overlay')).toBeTruthy();
  });

  it('renders the counter starting at 000', () => {
    const counter = fixture.nativeElement.querySelector('.preloader-count');
    expect(counter).toBeTruthy();
    expect(counter.textContent?.trim()).toBe('000');
  });

  it('renders the name and role', () => {
    const h1 = fixture.nativeElement.querySelector('h1');
    expect(h1.textContent).toContain('German Giorgio');

    const role = fixture.nativeElement.querySelector('.preloader-role');
    expect(role.textContent).toContain('Desarrollador');
    expect(role.textContent).toContain('Full-Stack');
  });

  it('preloaderService.done() is false before the animation completes', () => {
    const service = TestBed.inject(PreloaderService);
    expect(service.done()).toBe(false);
  });
});
