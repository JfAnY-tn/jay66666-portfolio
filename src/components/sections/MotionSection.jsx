import { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import SectionHeading from '../ui/SectionHeading';
import './MotionSection.css';
import DesktopDownload from './DesktopDownload';
import MotionFilm from './MotionFilm';

export default function MotionSection() {
  const {ref, inView} = useInView({ triggerOnce: true, rootMargin: '480px' });
  const [Gallery, setGallery] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (location.hash !== '#motion') return;
    const frame = requestAnimationFrame(() => {
      document.getElementById('motion')?.scrollIntoView({ behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!inView) return;
    let cancelled = false;
    import('../../motion/Gallery').then(module => {
      if (!cancelled) setGallery(() => module.default);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [inView]);

  return (
    <section id="motion" ref={ref} aria-label="动效库">
      <div className="mx-auto max-w-7xl px-6">
        <div className="motion-head">
          <SectionHeading number="02" english="MOTION" title="动效库" />
          <div className="mk-tools">
            <label className="motion-search">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>
              </svg>
              <input type="search" aria-label="搜索动效" placeholder="搜索动效、用途或关键词"
                value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <DesktopDownload />
          </div>
        </div>
        <MotionFilm />
        {Gallery ? <Gallery query={query} clearQuery={() => setQuery('')} /> :
          <div className="motion-loading" role="status">
            {failed ? <button onClick={() => location.reload()}>加载失败，点击刷新</button> : '正在加载动效…'}
          </div>}
      </div>
    </section>
  );
}
