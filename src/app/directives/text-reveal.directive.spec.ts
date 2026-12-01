import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextRevealDirective } from './text-reveal.directive';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

@Component({
  template: `<h2 appTextReveal [stagger]="20">Hello World</h2>`,
  imports: [TextRevealDirective],
  standalone: true,
})
class TestHost {}

describe('TextRevealDirective', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should attach to host', () => {
    expect(fixture.nativeElement.querySelector('[appTextReveal]')).toBeTruthy();
  });

  it('should not throw', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
