import { useEffect, useRef, useState } from 'react';
import { Motion, TaijiKit, Reels } from './generated/runtime';
import Player from './Player';

const pageSize = 8;
const featured = ['tcOpening', 'artField', 'print', 'artGlobe', 'vector', 'trend', 'pin', 'map'];
const subgroups = { ...Motion.shelfTitles, taiji: TaijiKit.groups, reels: Reels.groups };
const items = Motion.templates.map(t => {
  const category = TaijiKit.isTaiji(t) ? 'taiji' : t.cat;
  const label = Motion.categories[category][0];
  const group = category === 'taiji' ? TaijiKit.groupOf(t) : t.reel || t.section;
  const detail = subgroups[category]?.[group];
  return {
    template: t, category, group, label: detail || label,
    search: [t.name, label, detail, t.keywords, TaijiKit.searchTerms(t)].join(' ').toLowerCase(),
    cover: ({FanCut:.272, MoonGate:.302, Wash:.135, Brush:.234, Book:.437, Switch:.38, Splash:.31})[t.kit] ?? .694
  };
});
const rank = id => featured.includes(id) ? featured.indexOf(id) : featured.length;
const mixed = [...items].sort((a, b) => rank(a.template.id) - rank(b.template.id));
const categories = Object.entries(Motion.categories).map(([id, [label]]) => [id,label]);

function Filters({title, options, source, field, value, change, all}) {
  return (
    <div role="group" aria-label={title} className={'motion-tabs motion-' + field}>
      {[[null, all], ...options].map(([key, label]) => (
        <button key={key || 'all'} aria-pressed={value === key} onClick={() => change(key)}>
          {label}<small>{key ? source.filter(t => t[field] === key).length : source.length}</small>
        </button>
      ))}
    </div>
  );
}

function Clip({item, open, blocked, tall}) {
  const canvas = useRef(null);
  const [hover, setHover] = useState(false);
  const t = item.template;
  const play = hover && !blocked;
  const portrait = Boolean(t.reel);
  const width = t.reel === 'cover' ? 480 : portrait ? 360 : 640;

  useEffect(() => {
    const target = canvas.current;
    const params = Motion.defaultParams(t);
    if (t.reel && t.reel !== 'cover') params.ratio = '9:16';
    let raf, start, last = -100;
    const draw = position => Motion.render(target, t, params, position);
    const tick = now => {
      start ??= now;
      if (now - last >= 32) {
        draw(((now - start) / (1000 * t.seconds)) % 1);
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    const image = Motion.photo(t.photo);
    const paint = () => draw(item.cover);
    if (play) raf = requestAnimationFrame(tick);
    else if (image && !image.complete) image.addEventListener('load', paint);
    else paint();
    return () => {
      image?.removeEventListener('load', paint);
      cancelAnimationFrame(raf);
    };
  }, [item, play, t]);

  return (
    <button className="motion-clip" aria-label={'播放 ' + t.name} data-clip={t.id}
      onPointerEnter={e => {
        if (e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches) setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onClick={() => {setHover(false); open();}}>
      <span className="motion-poster" style={{backgroundColor: portrait ? '#141414' : t.bg, aspectRatio: tall ? '3 / 4' : undefined}}>
        <canvas ref={canvas} width={width} height={portrait ? 640 : 360} style={{height:'100%', objectFit:'contain'}} aria-hidden="true"/>
        <span className="motion-duration">
          <svg width="9" height="10" viewBox="0 0 9 10" fill="currentColor" aria-hidden="true"><path d="M1 0v10l8-5z"/></svg>
          0:{t.seconds < 10 ? '0' : ''}{t.seconds}
        </span>
      </span>
      <span className="motion-caption">
        <span>{item.label}</span>
        <strong>{t.name}</strong>
      </span>
    </button>
  );
}

export default function Gallery({query, clearQuery}) {
  const [category, setCategory] = useState(null);
  const [group, setGroup] = useState(null);
  const [page, setPage] = useState(0);
  const [index, setIndex] = useState(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matches = (category ? items : mixed).filter(t => terms.every(term => t.search.includes(term)));
  const subset = category ? matches.filter(t => t.category === category) : matches;
  const results = group ? subset.filter(t => t.group === group) : subset;
  const pages = Math.ceil(results.length / pageSize);
  const current = Math.max(0, Math.min(page, pages - 1));
  const offset = current * pageSize;
  useEffect(() => { setPage(0); }, [query]);

  const go = next => {
    setPage(next);
    const section = document.getElementById('motion');
    if (section.getBoundingClientRect().top < 78) section.scrollIntoView({behavior:'instant'});
  };
  const reset = () => {
    setCategory(null);
    setGroup(null);
    setPage(0);
    clearQuery();
  };

  return (
    <div className="motion-gallery">
      <Filters title="动效分类" field="category" options={categories} source={matches} all="全部"
        value={category} change={key => {setCategory(key); setGroup(null); setPage(0);}} />
      {subgroups[category] &&
        <Filters title={Motion.categories[category][0] + '子分类'} field="group" options={Object.entries(subgroups[category])} source={subset}
          all="全部子类" value={group} change={key => {setGroup(key); setPage(0);}} />}
      {results.length ? <>
        <div className="motion-grid">
          {results.slice(offset, offset + pageSize).map((item, i) =>
            <Clip key={item.template.id} item={item} tall={category === 'reels'} blocked={index !== null} open={() => setIndex(offset + i)} />)}
        </div>
        <div className="motion-bottom">
          <span role="status">{offset + 1} – {Math.min(offset + pageSize, results.length)}　/　{results.length} 款</span>
          {pages > 1 && <div className="motion-pages">
            <button aria-label="动效上一页" disabled={!current} onClick={() => go(current - 1)}>←</button>
            <select value={current} aria-label="动效页码" onChange={e => go(Number(e.target.value))}>
              {Array.from({length:pages}, (_, i) => <option key={i} value={i}>{i + 1} / {pages}</option>)}
            </select>
            <button aria-label="动效下一页" disabled={current === pages - 1} onClick={() => go(current + 1)}>→</button>
          </div>}
        </div>
      </> : <div className="motion-empty" role="status">
        没有匹配的动效<button onClick={reset}>清除筛选</button>
      </div>}
      {index !== null && <Player item={results[index]} index={index} count={results.length}
        step={delta => setIndex(i => (i + delta + results.length) % results.length)}
        close={() => setIndex(null)} />}
    </div>
  );
}
