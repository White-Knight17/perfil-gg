import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { BrowserMockup } from './browser-mockup';

@Component({
  template: `
    <app-browser-mockup url="https://example.com/">
      <div class="projection-test">Projected Content</div>
    </app-browser-mockup>
  `,
  imports: [BrowserMockup],
  standalone: true,
})
class TestHostComponent {}

describe('BrowserMockup', () => {
  describe('standalone', () => {
    let component: BrowserMockup;
    let fixture: ComponentFixture<BrowserMockup>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [BrowserMockup],
        schemas: [NO_ERRORS_SCHEMA],
      }).compileComponents();

      fixture = TestBed.createComponent(BrowserMockup);
      component = fixture.componentInstance;
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should render the provided URL in the chrome bar', () => {
      fixture.componentRef.setInput('url', 'https://example.com/');
      fixture.detectChanges();

      const addressBar: HTMLElement = fixture.nativeElement.querySelector('.browser__url');
      expect(addressBar).toBeTruthy();
      expect(addressBar.textContent?.trim()).toBe('https://example.com/');
    });

    it('should render the browser chrome structure', () => {
      fixture.componentRef.setInput('url', 'https://test.dev');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.browser')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('.browser__bar')).toBeTruthy();
      expect(fixture.nativeElement.querySelectorAll('.browser__dots i').length).toBe(3);
      expect(fixture.nativeElement.querySelector('.browser__content')).toBeTruthy();
    });
  });

  describe('with projected content', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [TestHostComponent],
        schemas: [NO_ERRORS_SCHEMA],
      }).compileComponents();

      fixture = TestBed.createComponent(TestHostComponent);
      fixture.detectChanges();
    });

    it('should render projected content inside the browser content', () => {
      const projected = fixture.nativeElement.querySelector('.projection-test');
      expect(projected).toBeTruthy();
      expect(projected.textContent).toBe('Projected Content');
    });

    it('should render the URL passed from host', () => {
      const addressBar = fixture.nativeElement.querySelector('.browser__url');
      expect(addressBar.textContent?.trim()).toBe('https://example.com/');
    });
  });
});
