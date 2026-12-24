export default function ServiceCard({ title, description, priceRange, index, clips = [], onPlay }) {
  const covers = clips.filter(c => c.thumbnailUrl?.startsWith('/')).slice(0, 3);
  const list = [...covers, ...clips.filter(c => !covers.includes(c))];
  return (
    <article className="service-bin">
      <div className="bin-title"><span>V{index + 1}</span><h3>{title}</h3></div>
      <p>{description}</p>
      <div className="bin-price">{priceRange}</div>
      {list.length > 0 && <>
        <div className="bin-frames">
          {covers.map(item => (
            <button key={item.id} title={item.title} aria-label={"播放案例 " + item.title} onClick={() => onPlay(item, list)}>
              <img src={item.thumbnailUrl} loading="lazy" alt="" />
            </button>
          ))}
        </div>
        <button className="bin-play" onClick={() => onPlay(list[0], list)} aria-label={"播放" + title + "案例"}>
          <span>▶　观看案例</span><span>{list.length} 部</span>
        </button>
      </>}
    </article>
  );
}
