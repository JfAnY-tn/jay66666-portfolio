import { createContext, useContext, useRef, useState, useEffect } from 'react';

const AudioCtx = createContext();

const PLAYLIST = [
  { url: '/music/night-cut.mp3', title: '夜剪 · Night Cut' },
  { url: '/music/first-light.mp3', title: '晨光 · First Light' },
];

const DEFAULT_VOLUME = 25;
const CROSSFADE_SECONDS = 3;

function release(track) {
  if (!track) return;
  const { audio, source, gain } = track;
  audio.ontimeupdate = audio.onended = null;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  source.disconnect();
  gain.disconnect();
}

function fade(track, target, seconds) {
  const { gain, context } = track.gain;
  const now = context.currentTime;
  const level = gain.value;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(level, now);
  gain.linearRampToValueAtTime(target, now + seconds);
}

// Create the graph only after a visitor asks to hear music.
function createPlayer(volume, analyser, setTrackIndex, setIsPlaying) {
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = volume / 100;
  analyser.current = context.createAnalyser();
  analyser.current.fftSize = 512;
  analyser.current.connect(master);
  master.connect(context.destination);

  let current = null;
  let outgoing = null;

  function clearOutgoing() {
    release(outgoing);
    outgoing = null;
  }

  function disposeTracks() {
    clearOutgoing();
    release(current);
    current = null;
  }

  function pause() {
    clearOutgoing();
    if (current) {
      current.paused = true;
      current.audio.pause();
    }
    setIsPlaying(false);
  }

  async function start(track, duration) {
    setIsPlaying(true);
    try {
      if (context.state === 'suspended') await context.resume();
      if (track !== current || track.paused) return;
      await track.audio.play();
      if (track !== current || track.audio.paused) return;

      // Wait for the incoming audio to start before fading out the old track.
      fade(track, 1, duration);
      if (outgoing) fade(outgoing, 0, duration);
    } catch (error) {
      if (track !== current || error.name === 'AbortError') return;
      disposeTracks();
      setIsPlaying(false);
    }
  }

  function play(index, duration = 0.45) {
    clearOutgoing();
    outgoing = current;
    const audio = new Audio(PLAYLIST[index].url);
    const source = context.createMediaElementSource(audio);
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(analyser.current);

    const track = { audio, source, gain, paused: false };
    current = track;
    setTrackIndex(index);
    const advance = () => {
      if (track !== current) return;
      play((index + 1) % PLAYLIST.length, CROSSFADE_SECONDS);
    };
    audio.ontimeupdate = () => {
      if (track !== current || audio.paused) return;
      if (outgoing && audio.currentTime >= duration) clearOutgoing();
      if (audio.duration - audio.currentTime <= CROSSFADE_SECONDS) advance();
    };
    audio.onended = advance;
    start(track, duration);
  }

  return {
    play,
    pause,
    resume() {
      if (!current) return play(0);
      current.paused = false;
      current.gain.gain.cancelScheduledValues(context.currentTime);
      current.gain.gain.value = 0;
      start(current, 0.35);
    },
    setVolume(value) {
      master.gain.setTargetAtTime(value / 100, context.currentTime, 0.015);
    },
    dispose() {
      disposeTracks();
      context.close();
    },
  };
}

export function AudioProvider({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const player = useRef(null);
  const analyser = useRef(null);

  function getPlayer() {
    if (!player.current) {
      player.current = createPlayer(volume, analyser, setTrackIndex, setIsPlaying);
    }
    return player.current;
  }

  function setVolume(value) {
    setVolumeState(value);
    player.current?.setVolume(value);
  }

  const pause = () => player.current?.pause();
  const resume = () => player.current?.resume();
  const next = () => getPlayer().play((trackIndex + 1) % PLAYLIST.length);

  function toggle() {
    if (isPlaying) pause();
    else if (player.current) resume();
    else getPlayer().play(0);
  }

  useEffect(() => () => {
    player.current?.dispose();
    player.current = null;
    analyser.current = null;
  }, []);

  return (
    <AudioCtx.Provider value={{
      isPlaying, toggle, next, pause, resume, analyser, volume, setVolume,
      currentTrack: PLAYLIST[trackIndex], trackIndex, trackCount: PLAYLIST.length,
    }}>
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  return useContext(AudioCtx);
}
