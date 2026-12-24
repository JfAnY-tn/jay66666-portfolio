import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react';

const AudioCtx = createContext();

const PLAYLIST = [
  { url: '/bgm.mp3', title: 'Shoreline', artist: 'Roa Music' },
  { url: '/bgm2.mp3', title: 'Pool', artist: 'KV' },
  // New tracks — place bgm3.mp3 ~ bgm7.mp3 in public/
  { url: '/bgm3.mp3', title: 'Upbeat 1', artist: 'Unknown' },
  { url: '/bgm4.mp3', title: 'Upbeat 2', artist: 'Unknown' },
  { url: '/bgm5.mp3', title: 'Upbeat 3', artist: 'Unknown' },
  { url: '/bgm6.mp3', title: 'Upbeat 4', artist: 'Unknown' },
  { url: '/bgm7.mp3', title: 'Upbeat 5', artist: 'Unknown' },
];

const CROSSFADE_S = 2.5; // crossfade duration in seconds

function pickRandom(excludeIdx) {
  if (PLAYLIST.length <= 1) return 0;
  let idx;
  do { idx = Math.floor(Math.random() * PLAYLIST.length); } while (idx === excludeIdx);
  return idx;
}

export function AudioProvider({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);

  const [trackIndex, setTrackIndex] = useState(0);
  const audioCtxRef = useRef(null);

  const gainNodeRef = useRef(null);
  const analyser = useRef(null);
  const master = useRef(null);
  const [volume, setVolumeState] = useState(30);
  const volumeRef = useRef(30);
  const setVolume = value => {
    volumeRef.current = value;
    setVolumeState(value);
    if (master.current) master.current.gain.value = value / 100;
  };
  const sourceRef = useRef(null);
  const audioElRef = useRef(null);

  const trackIdxRef = useRef(0);

  // Crossfade state
  const nextAudioRef = useRef(null);
  const nextGainRef = useRef(null);
  const nextSourceRef = useRef(null);
  const crossfadeRef = useRef(false);
  const crossfadeAnimRef = useRef(null);

  const cleanup = useCallback(() => {
    if (crossfadeAnimRef.current) {
      cancelAnimationFrame(crossfadeAnimRef.current);
      crossfadeAnimRef.current = null;
    }

    gainNodeRef.current?.disconnect();
    nextGainRef.current?.disconnect();
    gainNodeRef.current = null;
    nextGainRef.current = null;
    if (nextSourceRef.current) {
      try { nextSourceRef.current.disconnect(); } catch (e) { /* */ }
      nextSourceRef.current = null;
    }
    if (nextAudioRef.current) {
      nextAudioRef.current.pause();
      nextAudioRef.current.removeAttribute('src');
      nextAudioRef.current = null;
    }
    if (sourceRef.current) {
      try { sourceRef.current.disconnect(); } catch (e) { /* */ }
      sourceRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.removeEventListener('ended', onEnded);
      audioElRef.current.removeEventListener('timeupdate', onTimeUpdate);
      audioElRef.current = null;
    }
    crossfadeRef.current = false;
  }, []);

  const initAudioContext = useCallback(() => {
    let ctx = audioCtxRef.current;
    if (!ctx) {
      ctx = new AudioContext();
      audioCtxRef.current = ctx;
      master.current = ctx.createGain();
      master.current.gain.value = volumeRef.current / 100;
      analyser.current = ctx.createAnalyser();
      analyser.current.fftSize = 512;
      analyser.current.connect(master.current);
      master.current.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();

    return ctx;
  }, []);

  const createAudioSource = useCallback((trackUrl) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return null;
    const audio = new Audio(trackUrl);
    audio.crossOrigin = 'anonymous';
    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    gain.gain.value = 0;
    source.connect(gain);
    gain.connect(analyser.current);
    return { audio, source, gain };
  }, []);

  // Crossfade animation: fade out current, fade in next
  const runCrossfade = useCallback((currentGain, nextGain, onDone) => {
    const startTime = performance.now();
    const duration = CROSSFADE_S * 1000;
    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.max(0, Math.min(1, elapsed / duration));
      // ease-in-out curve for smooth transition
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      currentGain.value = 1 - ease;
      nextGain.value = ease;
      if (t < 1) {
        crossfadeAnimRef.current = requestAnimationFrame(tick);
      } else {
        currentGain.value = 0;
        nextGain.value = 1;
        crossfadeAnimRef.current = null;
        onDone();
      }
    };
    crossfadeAnimRef.current = requestAnimationFrame(tick);
  }, []);

  // Start preloading next track and crossfade
  const startCrossfade = useCallback((currentAudio) => {
    if (crossfadeRef.current) return;
    crossfadeRef.current = true;

    const nextIdx = pickRandom(trackIdxRef.current);
    trackIdxRef.current = nextIdx;
    setTrackIndex(nextIdx);
    const track = PLAYLIST[nextIdx];

    initAudioContext();
    const result = createAudioSource(track.url);
    if (!result) {
      crossfadeRef.current = false;
      return;
    }
    nextAudioRef.current = result.audio;
    nextGainRef.current = result.gain;
    nextSourceRef.current = result.source;

    result.audio.play().catch(() => {
      if (result.audio === nextAudioRef.current) {
        cleanup();
        setIsPlaying(false);
      }
    });

    runCrossfade(gainNodeRef.current.gain, result.gain.gain, () => {
      // Crossfade done — swap: next becomes current
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.removeAttribute('src');
        currentAudio.removeEventListener('ended', onEnded);
        currentAudio.removeEventListener('timeupdate', onTimeUpdate);
      }
      if (sourceRef.current) {
        try { sourceRef.current.disconnect(); } catch (e) { /* */ }
      }

      gainNodeRef.current?.disconnect();
      audioElRef.current = result.audio;
      gainNodeRef.current = result.gain;
      sourceRef.current = result.source;
      result.audio.addEventListener('ended', onEnded);
      result.audio.addEventListener('timeupdate', onTimeUpdate);
      crossfadeRef.current = false;

      // Clean next refs
      nextAudioRef.current = null;
      nextGainRef.current = null;
      nextSourceRef.current = null;
    });
  }, [initAudioContext, createAudioSource, runCrossfade, cleanup]);

  const onTimeUpdate = useCallback(() => {
    const audio = audioElRef.current;
    if (!audio || audio.paused || crossfadeRef.current) return;
    const remaining = audio.duration - audio.currentTime;
    if (remaining < CROSSFADE_S + 0.5 && audio.currentTime > 1) {
      startCrossfade(audio);
    }
  }, [startCrossfade]);

  const onEnded = useCallback(() => {
    // If crossfade already started, onEnded is a safety net
    if (!crossfadeRef.current) {
      startCrossfade(audioElRef.current);
    }
  }, [startCrossfade]);

  const stop = useCallback(() => {
    cleanup();
    setIsPlaying(false);
  }, [cleanup]);

  const pause = useCallback(() => {
    audioElRef.current?.pause();
    nextAudioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const resume = useCallback(() => {
    const audio = audioElRef.current;
    if (!audio) return;
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    audio.play().catch(() => { if (audio === audioElRef.current) pause(); });
    nextAudioRef.current?.play().catch(() => {});
    setIsPlaying(true);
  }, [pause]);

  const play = useCallback(() => {
    cleanup();

    const idx = pickRandom(trackIdxRef.current);
    trackIdxRef.current = idx;
    setTrackIndex(idx);
    const track = PLAYLIST[idx];

    initAudioContext();
    const result = createAudioSource(track.url);
    if (!result) return;

    const { audio, source, gain } = result;
    gain.gain.value = 1;
    audioElRef.current = audio;
    gainNodeRef.current = gain;
    sourceRef.current = source;
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.play().catch(() => { if (audio === audioElRef.current) stop(); });

    setIsPlaying(true);

  }, [initAudioContext, createAudioSource, onEnded, onTimeUpdate, stop]);

  const toggle = useCallback(() => {
    if (isPlaying) pause();
    else if (audioElRef.current) resume();
    else play();
  }, [isPlaying, play, pause, resume]);

  useEffect(() => {
    return () => {
      cleanup();
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const currentTrack = PLAYLIST[trackIndex];

  return (
    <AudioCtx.Provider value={{ isPlaying, toggle, stop, pause, resume, currentTrack, analyser, volume, setVolume, next: play, trackIndex }}>
      {children}
    </AudioCtx.Provider>
  );
}

export function useAudio() {
  return useContext(AudioCtx);
}
