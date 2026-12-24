import { useLibrary } from '../../context/Library';

export default function Bookmark({ id, title, compact = false }) {
  const { saved, toggleSaved } = useLibrary();
  const active = saved.some(p => p.id === id);
  const label = active ? '取消收藏' : '收藏';
  return (
    <button type="button" className={compact ? 'bookmark compact' : 'bookmark'} aria-pressed={active}
      onClick={() => toggleSaved(id)} aria-label={label + '《' + title + '》'} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 3h14v18l-7-4.6L5 21Z" strokeLinejoin="round"/>
      </svg>
      {!compact && (active ? '已收藏' : '收藏作品')}
    </button>
  );
}
