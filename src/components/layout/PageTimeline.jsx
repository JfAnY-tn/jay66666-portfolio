import { useEffect, useRef } from 'react';

export default function PageTimeline({ sections }) {
  const input = useRef(null);
  const rail = useRef(null);
  useEffect(() => {
    const range = input.current;
    const track = rail.current;
    const chapters = sections.map(id => document.getElementById(id));
    let frame;
    const sync = () => {
      frame = null;
      const end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const value = Math.max(0, Math.min(1, scrollY / end));
      range.value = Math.round(value * 10000);
      track.style.setProperty('--position', value * 100 + '%');
      range.setAttribute('aria-valuetext', Math.round(value * 100) + '%');
      chapters.forEach((chapter, i) => {
        const start = chapter.getBoundingClientRect().top + scrollY - 80;
        track.children[i].style.left = Math.min(100, Math.max(0, start / end * 100)) + '%';
      });
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const observer = new ResizeObserver(update);
    chapters.forEach(el => observer.observe(el));
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    sync();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cancelAnimationFrame(frame);
    };
  }, [sections]);
  return (
    <div className="page-rail" ref={rail}>
      {sections.map(id => <i key={id} aria-hidden="true" />)}
      <input ref={input} type="range" aria-label="拖动浏览网站章节" min="0" max="10000" step="10" defaultValue="0"
        onInput={e => window.scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * e.target.valueAsNumber / 10000, behavior:'instant' })} />
    </div>
  );
}
