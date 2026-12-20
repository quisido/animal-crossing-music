import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import useAudio from './audio.hook';

const NativeDate: DateConstructor = Date;

const mockHours = (hours: number): void => {
  class MockDate extends NativeDate {
    public getHours(): number {
      return hours;
    }
  }
  globalThis.Date = MockDate as unknown as DateConstructor;
};

afterEach((): void => {
  globalThis.Date = NativeDate;
});

describe('useAudio', (): void => {
  it('plays the current hour of a random theme.', (): void => {
    mockHours(14);
    const { result } = renderHook(() =>
      useAudio({ onMount: (): void => undefined }),
    );
    expect(result.current.src).toMatch(/^\.\/music\/[\w/-]+\/14\.ogg$/);
  });

  // Regression test: the clock used to be sampled on every render, so any
  // re-render (muting, for example) after an hour boundary changed the src
  // attribute mid-song and the browser skipped the music back to the start.
  it('never changes src on re-render, even when the hour ticks over.', (): void => {
    mockHours(14);
    const { result, rerender } = renderHook(() =>
      useAudio({ onMount: (): void => undefined }),
    );
    const { src } = result.current;

    mockHours(15);
    rerender();
    rerender();

    expect(result.current.src).toBe(src);
  });

  it('switches to a new theme and hour only when a track ends.', (): void => {
    mockHours(14);
    const { result } = renderHook(() =>
      useAudio({ onMount: (): void => undefined }),
    );
    const first: string = result.current.src;
    expect(first).toMatch(/\/14\.ogg$/);

    mockHours(15);
    act((): void => {
      result.current.handleEnded();
    });

    const second: string = result.current.src;
    expect(second).toMatch(/\/15\.ogg$/);
    // The theme should have changed too: had it stayed the same, the src
    // would be exactly the previous track with the hour swapped.
    expect(second).not.toBe(first.replace('/14.ogg', '/15.ogg'));
  });
});
