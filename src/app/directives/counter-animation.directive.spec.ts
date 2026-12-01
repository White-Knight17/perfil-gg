import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CounterAnimationDirective } from './counter-animation.directive';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

@Component({
  template: `<span appCounterAnimation [duration]="1200">100</span>`,
  imports: [CounterAnimationDirective],
  standalone: true,
})
class TestHost {}

describe('CounterAnimationDirective', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should attach', () => {
    expect(fixture.nativeElement.querySelector('[appCounterAnimation]')).toBeTruthy();
  });

  it('should not throw', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
