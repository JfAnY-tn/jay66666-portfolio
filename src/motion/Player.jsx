import { useEffect, useRef, useState } from 'react';
import { Motion } from './generated/runtime';

function paramsFor(t) {
  const p = Motion.defaultParams(t);
  if (t.reel && t.reel !== 'cover') p.ratio = '9:16';
  return p;
}

function Playback({template, previous, next, single}) {
  const [playing, setPlaying] = useState(true);
  const canvas = useRef(null);
  const seek = useRef(null);
  const elapsed = useRef(null);
  const position = useRef(0);
  const duration = template.seconds;

  useEffect(() => {
    const params = paramsFor(template);
    let raf, last;
    const paint = () => {
      Motion.render(canvas.current, template, params, position.current / duration);
      seek.current.value = position.current;
      elapsed.current.textContent = position.current.toFixed(1);
    };
    const tick = now => {
      if (last != null && now - last < 32) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (last != null) position.current = (position.current + (now - last) / 1000) % duration;
      last = now;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const image = Motion.photo(template.photo);
    if (image && !image.complete) image.addEventListener('load', paint);
    paint();
    if (playing) raf = requestAnimationFrame(tick);
    return () => {
      image?.removeEventListener('load', paint);
      cancelAnimationFrame(raf);
    };
  }, [template, duration, playing]);

  const toggle = () => setPlaying(p => !p);
  return (
    <>
      <button className="motion-screen" onClick={toggle} aria-label={playing ? '暂停画面' : '播放画面'}>
        <canvas width={template.reel === 'cover' ? 960 : template.reel ? 720 : 1280}
          height={template.reel ? 1280 : 720}
          style={template.reel ? {height:'min(57dvh, 660px)', objectFit:'contain'} : undefined} ref={canvas} aria-hidden="true" />
      </button>
      <div className="motion-controls">
        {!single && <button aria-label="上一款" onClick={previous}>←</button>}
        <button onClick={toggle} className="motion-toggle" aria-label={playing ? '暂停' : '播放'}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d={playing ? 'M2 1h4v14H2zM10 1h4v14h-4z' : 'M3 1v14l12-7z'} />
          </svg>
        </button>
        {!single && <button aria-label="下一款" onClick={next}>→</button>}
        <input type="range" min="0" max={duration} step="0.01" defaultValue="0" ref={seek}
          aria-label="播放进度" onChange={e => {
            position.current = e.target.valueAsNumber;
            setPlaying(false);
            Motion.render(canvas.current, template, paramsFor(template), position.current / duration);
            elapsed.current.textContent = position.current.toFixed(1);
          }} />
        <span><span ref={elapsed}>0.0</span> / {duration}s</span>
      </div>
    </>
  );
}

export default function Player({item, index, count, step, close}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <dialog className="motion-player" aria-labelledby="motion-title" ref={ref}
      onCancel={close} onClick={e => {if (e.target === e.currentTarget) close();}}
      onKeyDown={e => {
        if (e.target.type === 'range') return;
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}>
      <div>
        <div className="motion-title">
          <div><small>{item.label}　/　{index + 1} · {count}</small>
            <h3 id="motion-title">{item.template.name}</h3>
          </div>
          <button aria-label="关闭动效" onClick={close}>×</button>
        </div>
        <Playback key={item.template.id} template={item.template} single={count < 2}
          previous={() => step(-1)} next={() => step(1)} />
      </div>
    </dialog>
  );
}
