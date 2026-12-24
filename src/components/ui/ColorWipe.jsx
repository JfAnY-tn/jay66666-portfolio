import { useState } from 'react';
import works from '../../data/portfolio.json';

const looks = [
  ['暖调', 'sepia(.4) contrast(1.12) saturate(1.3)'],
  ['冷调', 'hue-rotate(16deg) saturate(.72) contrast(1.14) brightness(.9)'],
  ['黑白', 'grayscale(1) contrast(1.25)'],
];
const frame = works.find(item => item.id === 'project-25');

export default function ColorWipe() {
  const [split, setSplit] = useState(47);
  const [look, setLook] = useState(2);
  if (!frame) return null;
  return (
    <div className="grade">
      <div className="grade-head">
        <h3>调色对比</h3>
        <div>{looks.map(([label], i) => (
          <button key={label} aria-pressed={look === i} onClick={() => setLook(i)}>{label}</button>
        ))}</div>
      </div>
      <div className="wipe" style={{'--split': split + '%'}}>
        <img loading="lazy" src={frame.thumbnailUrl} alt={frame.title + '封面'} />
        <img loading="lazy" src={frame.thumbnailUrl} alt="" style={{clipPath:'inset(0 0 0 var(--split))',filter:looks[look][1]}} />
        <span>原封面</span><span>{looks[look][0]}</span>
        <i aria-hidden="true" />
        <input type="range" min="0" max="100" value={split} aria-label="调色对比分界线"
          aria-valuetext={'原封面占 ' + split + '%'} onChange={e => setSplit(e.target.valueAsNumber)} />
      </div>
      <p>左右拖动对比画面。这里用作品封面模拟调色效果。</p>
    </div>
  );
}
