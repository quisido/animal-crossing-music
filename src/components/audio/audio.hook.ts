import {
  MutableRefObject,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import mapOldThemeToNewTheme from '../../map/map-old-theme-to-new-theme';
import getRandomTheme from '../../utils/get-random-theme';
import leftPad from '../../utils/left-pad';

interface Props {
  onMount(audio: HTMLAudioElement): void;
}

interface State {
  handleEnded(): void;
  ref: MutableRefObject<HTMLAudioElement | null>;
  src: string;
}

interface Track {
  hour: number;
  theme: string;
}

const createTrack = (): Track => {
  return { hour: new Date().getHours(), theme: getRandomTheme() };
};

const createNextTrack = (track: Track): Track => {
  return {
    hour: new Date().getHours(),
    theme: mapOldThemeToNewTheme(track.theme),
  };
};

const toSource = (track: Track): string => {
  return `./music/${track.theme}/${leftPad(track.hour)}.ogg`;
};

export default function useAudio({ onMount }: Props): State {
  // States
  const ref: MutableRefObject<HTMLAudioElement | null> = useRef(null);

  // The playing track is frozen in state. The clock is read only when a track
  // is chosen (on mount, and each time a track finishes), never during render.
  // Reading it during render let an unrelated re-render swap the src
  // attribute the moment the hour ticked over, which reloads the media element
  // and skips the song back to its beginning while it is still playing.
  const [track, setTrack] = useState<Track>(createTrack);

  useLayoutEffect((): void => {
    if (ref.current === null) {
      return;
    }
    onMount(ref.current);
  }, [onMount]);

  return {
    ref,
    src: toSource(track),

    // The source only ever changes once a track has played to its end, so
    // music is never cut short or rewound to stay on the hour. The clock is
    // resampled at that moment, so each track that starts matches the current
    // hour, and drift between the music and the clock never exceeds one
    // track. These hour tracks are ripped to loop cleanly, so their ends are
    // natural seams; playing each one start-to-finish is what makes the
    // listening experience pleasant even between hour boundaries.
    handleEnded: useCallback((): void => {
      setTrack(createNextTrack);
    }, []),
  };
}
