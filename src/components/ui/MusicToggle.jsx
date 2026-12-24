import { useState, useRef, useEffect } from 'react';
import { useAudio } from '../../context/AudioContext';

export default function MusicToggle() {
  const { isPlaying, toggle, currentTrack, trackIndex, trackCount, next, analyser, volume, setVolume } = useAudio();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = e => { if (!root.current?.contains(e.target)) setOpen(false); };
    const escape = e => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const meter = analyser.current;
    const data = meter && new Uint8Array(meter.frequencyBinCount);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame, last = -100;
    function render(now) {
      if (isPlaying && !motion.matches) frame = requestAnimationFrame(render);
      if (now - last < 42 || !el.offsetWidth) return;
      last = now;
      if (meter && isPlaying) meter.getByteFrequencyData(data);
      ctx.clearRect(0, 0, 80, 48);
      ctx.fillStyle = isPlaying ? '#ff743d' : '#eee';
      for (let i = 0; i < 10; i++) {
        const height = isPlaying && data ? 4 + data[Math.round(1.72 ** i)] / 6 : [10,20,12,30,38,22,12,28,16,8][i];
        ctx.fillRect(i * 8 + 1, 24 - height / 2, 5, height);
      }
    }
    render(0);
    const observer = new ResizeObserver(() => { cancelAnimationFrame(frame); last = -100; render(performance.now()); });
    observer.observe(el);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [analyser, isPlaying]);

  return (
    <div className="audio-desk" ref={root}>
      <button onClick={toggle} aria-label={isPlaying ? '暂停音乐' : '播放音乐'} title={isPlaying ? '暂停音乐' : '播放音乐'}>
        <canvas ref={canvas} width="80" height="48" aria-hidden="true" />
      </button>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="音乐设置">⌄</button>
      {open && <div className="mixer">
        <p>A1　/　背景音乐　{trackIndex + 1} / {trackCount}</p>
        <strong aria-live="polite">{currentTrack.title}</strong>
        <div>
          <button onClick={toggle}>{isPlaying ? '暂停' : '播放'}</button>
          <button onClick={next}>下一首 ⏭</button>
        </div>
        <label>音量 {volume}%
          <input type="range" aria-label="背景音乐音量" value={volume} onChange={e => setVolume(e.target.valueAsNumber)} />
        </label>
      </div>}
    </div>
  );
}
