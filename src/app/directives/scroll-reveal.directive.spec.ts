import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScrollRevealDirective } from './scroll-reveal.directive';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

@Component({
  template: `<div appScrollReveal direction="up" [duration]="800" [delay]="100"></div>`,
  imports: [ScrollRevealDirective],
  standalone: true,
})
class TestHost {}

describe('ScrollRevealDirective', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should attach to host', () => {
    expect(fixture.nativeElement.querySelector('[appScrollReveal]')).toBeTruthy();
  });

  it('should not throw', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
