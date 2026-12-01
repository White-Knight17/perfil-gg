import { EASE, canAnimate, hasFinePointer, magnetic, pad2, prefersReducedMotion } from './motion';
import { setupBrowserMocks } from './test-utils';

setupBrowserMocks();

describe('motion helpers', () => {
  it('pads editorial indexes to two digits', () => {
    expect(pad2(1)).toBe('01');
    expect(pad2(9)).toBe('09');
    expect(pad2(12)).toBe('12');
  });

  it('exposes one easing vocabulary', () => {
    expect(EASE.out).toBe('out(3)');
    expect(EASE.outLong).toBe('out(4)');
    expect(EASE.inOut).toBe('inOut(2)');
    expect(EASE.back).toBe('outBack(1.6)');
  });

  it('canAnimate is true in a DOM environment', () => {
    expect(canAnimate()).toBe(true);
  });

  it('reads motion preferences defensively', () => {
    expect(prefersReducedMotion()).toBe(false);
    expect(hasFinePointer()).toBe(false);
  });

  it('magnetic degrades to a no-op cleanup without a fine pointer', () => {
    const element = document.createElement('button');
    const cleanup = magnetic(element);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
  });
});
