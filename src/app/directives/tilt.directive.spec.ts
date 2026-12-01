import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TiltDirective } from './tilt.directive';
import { setupBrowserMocks } from '../test-utils';

setupBrowserMocks();

@Component({
  template: `<div
    appTilt
    [maxTilt]="10"
    [perspective]="1000"
    style="width:200px;height:200px;"
  ></div>`,
  imports: [TiltDirective],
  standalone: true,
})
class TestHost {}

describe('TiltDirective', () => {
  let fixture: ComponentFixture<TestHost>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TestHost] }).compileComponents();
    fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
  });

  it('should attach to host element', () => {
    expect(fixture.nativeElement.querySelector('[appTilt]')).toBeTruthy();
  });

  it('should not throw on creation', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
