import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParallaxDirective } from './parallax.directive';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

@Component({
  template: `<div appParallax [speed]="0.3" direction="up"></div>`,
  imports: [ParallaxDirective],
  standalone: true,
})
class TestHost {}

describe('ParallaxDirective', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should attach', () => {
    expect(fixture.nativeElement.querySelector('[appParallax]')).toBeTruthy();
  });

  it('should not throw', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
