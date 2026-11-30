import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MatrixRain from './MatrixRain';
import type { MatrixRainProps } from './MatrixRain';

// Exercise the component's browser effect without a real canvas or timers.
const hooks = vi.hoisted(() => ({
  canvas: undefined as unknown,
  effect: undefined as undefined | (() => void | (() => void)),
}));

vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  useRef: () => ({ current: hooks.canvas }),
  useEffect: (effect: () => void | (() => void)) => { hooks.effect = effect; },
}));

describe('MatrixRain animation lifecycle', () => {
  let documentState: EventTarget & { hidden: boolean };
  let media: EventTarget & { matches: boolean };
  let frames: Map<number, FrameRequestCallback>;
  let clearRect: ReturnType<typeof vi.fn>;
  let fillText: ReturnType<typeof vi.fn>;
  let cleanup: void | (() => void);

  beforeEach(() => {
    documentState = Object.assign(new EventTarget(), { hidden: false });
    media = Object.assign(new EventTarget(), { matches: false });
    frames = new Map();
    let nextFrame = 0; // A request ID of zero must still be cancellable.
    clearRect = vi.fn();
    fillText = vi.fn();
    hooks.canvas = {
      style: {}, width: 0, height: 0,
      getContext: () => ({
        setTransform: vi.fn(), clearRect, fillRect: vi.fn(), fillText,
      }),
    };
    vi.stubGlobal('document', documentState);
    vi.stubGlobal('window', Object.assign(new EventTarget(), {
      innerWidth: 800, innerHeight: 600, devicePixelRatio: 1,
      matchMedia: () => media,
    }));
    vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => {
      const id = nextFrame++;
      frames.set(id, callback);
      return id;
    }));
    vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => frames.delete(id)));
  });

  afterEach(() => {
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const mount = (props: MatrixRainProps = {}) => {
    MatrixRain(props);
    cleanup = hooks.effect?.();
  };

  it('fits and observes a container-sized canvas at the capped pixel ratio', () => {
    const canvas = Object.assign(hooks.canvas as HTMLCanvasElement, { clientWidth: 250, clientHeight: 90 });
    Object.assign(window, { devicePixelRatio: 3 });
    const observe = vi.fn();
    const disconnect = vi.fn();
    let resize!: () => void;
    vi.stubGlobal('ResizeObserver', class {
      observe = observe;
      disconnect = disconnect;
      constructor(callback: () => void) { resize = callback; }
    });
    mount({ fit: 'parent' });
    expect([canvas.width, canvas.height]).toEqual([500, 180]);
    expect(observe).toHaveBeenCalledWith(canvas);
    Object.assign(canvas, { clientWidth: 125, clientHeight: 50 });
    resize();
    expect([canvas.width, canvas.height]).toEqual([250, 100]);
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it.each([
    ['🪐', '🪐'],
    ['', '0'],
  ])('draws the configured alphabet %j with a classic fallback', (characters, expected) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    mount({ characters });
    for (const time of [100, 200]) {
      const frame = Array.from(frames.values())[0];
      frames.clear();
      frame(time);
    }
    expect(fillText.mock.calls.length).toBeGreaterThan(0);
    expect(fillText.mock.calls.every(([glyph]) => glyph === expected)).toBe(true);
  });

  it.each([
    [20, 20], [0, 13], [-1, 13], [0.25, 13], [NaN, 13], [Infinity, 13],
  ])('uses a bounded column grid for font size %s', (fontSize, expectedSize) => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    mount({ fontSize });
    // Each frame advances a deterministic column by half a glyph height.
    frames.get(0)!(100);
    frames.get(1)!(200);
    expect(fillText).toHaveBeenCalledWith(expect.any(String), expectedSize, expectedSize / 2);
  });

  it('waits for a tab that was hidden before mount to become visible', () => {
    documentState.hidden = true;
    mount();
    expect(frames.size).toBe(0);
    documentState.hidden = false;
    documentState.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(1);
  });

  it('resumes an offscreen canvas only when it is visible and motion is allowed', () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    let visibility!: (entries: { isIntersecting: boolean }[]) => void;
    vi.stubGlobal('IntersectionObserver', class {
      observe = observe;
      disconnect = disconnect;
      constructor(callback: typeof visibility) { visibility = callback; }
    });
    mount();
    expect(observe).toHaveBeenCalledWith(hooks.canvas);
    visibility([{ isIntersecting: true }, { isIntersecting: false }]);
    expect(frames.size).toBe(0);
    expect(clearRect).not.toHaveBeenCalled();
    documentState.hidden = true;
    documentState.dispatchEvent(new Event('visibilitychange'));
    visibility([{ isIntersecting: true }]);
    expect(frames.size).toBe(0);
    media.matches = true;
    documentState.hidden = false;
    documentState.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
    media.matches = false;
    media.dispatchEvent(new Event('change'));
    visibility([{ isIntersecting: true }]);
    expect(frames.size).toBe(1);
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    expect(disconnect).toHaveBeenCalledOnce();
    visibility([{ isIntersecting: true }]);
    expect(frames.size).toBe(0);
  });

  it('can keep drawing offscreen for capture or recording', () => {
    const observer = vi.fn();
    vi.stubGlobal('IntersectionObserver', observer);
    mount({ pauseWhenOffscreen: false });
    expect(observer).not.toHaveBeenCalled();
    expect(frames.size).toBe(1);
  });

  it('keeps animating in a visible tab without IntersectionObserver', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    mount();
    expect(frames.size).toBe(1);
    documentState.hidden = true;
    documentState.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
  });

  it('stops and clears immediately when reduced motion is enabled', () => {
    mount();
    expect(frames.size).toBe(1);
    media.matches = true;
    media.dispatchEvent(new Event('change'));
    expect(frames.size).toBe(0);
    expect(clearRect).toHaveBeenCalledWith(0, 0, 800, 600);
    documentState.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
  });

  it('resumes after reduced motion is disabled without duplicate loops', () => {
    media.matches = true;
    mount();
    expect(frames.size).toBe(0);
    media.matches = false;
    media.dispatchEvent(new Event('change'));
    media.dispatchEvent(new Event('change'));
    expect(frames.size).toBe(1);
  });

  it('keeps a hidden tab paused when reduced motion is disabled', () => {
    documentState.hidden = true;
    media.matches = true;
    mount();
    media.matches = false;
    media.dispatchEvent(new Event('change'));
    expect(frames.size).toBe(0);
  });

  it('supports opting out of the motion preference', () => {
    media.matches = true;
    mount({ respectReducedMotion: false });
    expect(frames.size).toBe(1);
    expect(clearRect).not.toHaveBeenCalled();
  });

  it('cancels frames and removes listeners on unmount', () => {
    mount();
    if (typeof cleanup === 'function') cleanup();
    cleanup = undefined;
    expect(frames.size).toBe(0);
    media.dispatchEvent(new Event('change'));
    documentState.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
  });
});
