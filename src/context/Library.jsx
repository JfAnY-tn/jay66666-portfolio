import { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react';
import defaultPortfolio from '../data/portfolio.json';
import VideoModal from '../components/ui/VideoModal';

const Library = createContext(null);
const SAVED = 'tn-reference-ids';

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(SAVED));
    return Array.isArray(ids) ? [...new Set(ids)] : [];
  } catch { return []; }
}

export function useLibrary() {
  return useContext(Library);
}

// v2 originally used unversioned keys. Leave other versions' data intact.
function cachePrefix() {
  try { if (localStorage.getItem('data_version') === '2') return ''; }
  catch { /* Browser storage disabled. */ }
  return 'tn-v2-';
}

const prefix = cachePrefix();
export const STORAGE_KEY = prefix + 'portfolio_edits';
const ORDER_KEY = prefix + 'portfolio_order';

function writeLocal(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { window.alert('浏览器无法保存这次修改。当前页面仍可查看，刷新后可能丢失。'); }
}

function loadEdits() {
  try {
    const edits = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return edits && typeof edits === "object" && !Array.isArray(edits) ? edits : {};
  } catch { return {}; }
}

export function saveEdits(edits) {
  writeLocal(STORAGE_KEY, edits);
}

function loadOrder() {
  try {
    const order = JSON.parse(localStorage.getItem(ORDER_KEY));
    return Array.isArray(order) ? order : [];
  } catch { return []; }
}

export function saveOrder(order) {
  writeLocal(ORDER_KEY, order);
}

export function LibraryProvider({ children }) {
  const [edits, setEdits] = useState(loadEdits);
  const [order, setOrder] = useState(loadOrder);
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(0);
  function play(item, list) {
    setQueue(list);
    setIndex(list.findIndex(entry => entry.id === item.id));
  }
  const close = useCallback(() => setQueue([]), []);
  const step = delta => setIndex(i => (i + delta + queue.length) % queue.length);
  const portfolio = useMemo(() => {
    const items = defaultPortfolio
      .filter((item) => item.category !== 'event')
      .map((item) => edits[item.id] ? { ...item, ...edits[item.id] } : item);

    // Sort by custom order if set
    const orderMap = new Map(order.map((id, i) => [id, i]));
    items.sort((a, b) => {
      const ai = orderMap.has(a.id) ? orderMap.get(a.id) : Infinity;
      const bi = orderMap.has(b.id) ? orderMap.get(b.id) : Infinity;
      return ai - bi;
    });
    return items;
  }, [edits, order]);


  const [ids, setIds] = useState(readSaved);
  const saved = useMemo(() => ids.map(id => portfolio.find(p => p.id === id)).filter(Boolean), [ids, portfolio]);
  useEffect(() => {
    try {
      if (ids.length) localStorage.setItem(SAVED, JSON.stringify(ids));
      else localStorage.removeItem(SAVED);
    } catch { /* Keep selections in memory if storage is unavailable. */ }
  }, [ids]);

  function toggleSaved(id) {
    setIds(prev => prev.includes(id) ? prev.filter(key => key !== id) : [...prev, id]);
  }
  return (
    <Library.Provider value={{ portfolio, play, saved, toggleSaved, edits, setEdits, order, setOrder }}>
      {children}
      <VideoModal video={queue[index]} isOpen={queue.length > 0} onClose={close}
        onStep={step} index={index} total={queue.length} />
    </Library.Provider>
  );
}
