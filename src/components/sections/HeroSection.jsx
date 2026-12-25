import EditBackdrop from '../ui/EditBackdrop';
import GlassTitle from '../ui/GlassTitle';
import GlassLens from '../ui/GlassLens';
import { useRef, useState } from 'react';
import site from '../../data/siteConfig.json';

const picks = ['project-25', 'project-11', 'project-13', 'project-29'];
const labels = { corporate: '企业宣传', 'short-video': '短视频', 'course-production': '课程制作' };
const pad = n => String(n).padStart(2, '0');
const timecode = seconds => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(pad).join(':');

export default function HeroSection({ portfolio, onPlay, onBrowseAll }) {
  const [selected, select] = useState(0);
  const still = useRef(null);
  const clips = picks.map(id => portfolio.find(item => item.id === id)).filter(Boolean);
  const clip = clips[selected] || clips[0];
  if (!clip) return null;
  const change = step => select((selected + step + clips.length) % clips.length);
  const duration = clip.episodes?.[0]?.duration || clip.duration;
  const seconds = duration?.split(':').reduce((sum, part) => sum * 60 + Number(part), 0);
  return (
    <section id="hero" className="stage" aria-label="精选作品">
      <div className="monitor" data-clip={clip.id}>
        <EditBackdrop section="hero" />
        <img ref={still} key={clip.id} className="still" src={clip.thumbnailUrl} alt="" />
        <div className="frame">
          <div className="identity">
            <div className="eyebrow"><i /> VIDEO EDITOR &nbsp; / &nbsp; BEIJING</div>
            <h1><GlassTitle src={clip.thumbnailUrl} still={still} />
              <span className="byline">{site.siteName} <b>/</b> 视频剪辑师</span>
            </h1>
            <div className="actions">
              <button className="glass" onClick={() => onPlay(clip, clips)} aria-label={'播放' + clip.title}>
                <GlassLens id="play-lens" />
                <svg width="13" height="14" viewBox="0 0 13 14" fill="currentColor" aria-hidden="true"><path d="M1 1v12L12 7Z"/></svg>
                播放作品
              </button>
              <a className="glass" href="#portfolio" onClick={onBrowseAll}>
                <GlassLens id="browse-lens" />
                全部作品 <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="clip-title" aria-live="polite">
            <span className="eyebrow"><span className="ink">{pad(selected + 1)} / {pad(clips.length)}</span>　{labels[clip.category]}</span>
            <p>{clip.title}</p>
          </div>
        </div>
      </div>
      <div className="timeline">
        <div className="transport">
          <span className="eyebrow">精选片段 <span className="hidden sm:inline">　/　SELECTED CUTS</span></span>
          <div className="flex items-center">
            <button aria-label="上一部" onClick={() => change(-1)}>❮</button>
            <button aria-label="下一部" onClick={() => change(1)}>❯</button>
          </div>
          <span className="runtime">{clip.episodes?.length ? '首集' : '片长'}　<span className="ink">{Number.isFinite(seconds) ? timecode(seconds) : '—'}</span></span>
        </div>
        <div className="tracks">
          {clips.map((item,i) => (
            <button key={item.id} aria-label={'切换至' + item.title} aria-pressed={item === clip} onClick={() => select(i)}>
              <img src={item.thumbnailUrl} alt="" />
              <span>{pad(i+1)}</span><strong>{item.title}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
