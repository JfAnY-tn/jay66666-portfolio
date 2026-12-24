import { useState } from 'react';
import { useLibrary } from '../../context/Library';

const jobs = [
  ['天天鉴宝', '鉴宝短视频'],
  ['博集天卷', '人物与图书'],
  ['开开华彩', '品牌宣传与活动'],
];

export default function Career() {
  const { portfolio, play } = useLibrary();
  const [selected, select] = useState(0);
  const list = portfolio.filter(item => item.title.includes(jobs[selected][0]));
  return (
    <section className="career" aria-label="工作经历">
      <div className="career-top"><h3>工作经历</h3><span>2021 入行　/　按任职顺序</span></div>
      <div className="career-rail">
        {jobs.map(([name, type], i) => <button key={name} aria-pressed={selected === i} onClick={() => select(i)}>
          <small>0{i+1}</small><strong>{name}</strong><span>{type}</span>
        </button>)}
      </div>
      <div className="career-list">
        {list.map(item => <button key={item.id} onClick={() => play(item, list)}>▶　{item.title}</button>)}
      </div>
    </section>
  );
}
