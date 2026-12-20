import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import App from './app.view';

afterEach((): void => {
  cleanup();
});

describe('App', (): void => {
  it('mounts an audio element with the current hour of a theme, and a clock.', (): void => {
    render(<App />);

    const audio: HTMLAudioElement | null = document.querySelector('audio');
    expect(audio).not.toBeNull();
    const hour: string = String(new Date().getHours()).padStart(2, '0');
    expect(audio?.getAttribute('src')).toMatch(
      new RegExp(`^\\./music/[\\w/-]+/${hour}\\.ogg$`),
    );

    const time: HTMLElement | null = document.querySelector('[class*="time"]');
    expect(time?.textContent).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });

  it('advances to a new track when the current one ends.', (): void => {
    render(<App />);

    const audio: HTMLAudioElement | null = document.querySelector('audio');
    expect(audio).not.toBeNull();
    const before: string | null = audio?.getAttribute('src') ?? null;

    act((): void => {
      audio?.dispatchEvent(new Event('ended', { bubbles: true }));
    });

    const after: string | null | undefined = audio?.getAttribute('src');
    expect(after).not.toBe(before);
    expect(after).toMatch(
      new RegExp(
        `^\\./music/[\\w/-]+/${String(new Date().getHours()).padStart(2, '0')}\\.ogg$`,
      ),
    );
  });
});
