import EditBackdrop from '../ui/EditBackdrop';
import SectionHeading from '../ui/SectionHeading';
import { lazy, Suspense, useState, useMemo, useRef, useCallback, useEffect } from 'react';
import HeroSection from './HeroSection';

import VideoCard from '../ui/VideoCard';

import PasswordGate from '../ui/PasswordGate';
import { useLibrary, saveEdits, saveOrder } from '../../context/Library';

const EditVideoModal = lazy(() => import('../ui/EditVideoModal'));
const DESKTOP_COLS = 3;
const MOBILE_COLS = 2;
const ITEMS_DESKTOP = 6;  // 3 cols × 2 rows
const ITEMS_MOBILE = 4;
const GAP = 24;

const categories = [
  { key: 'all', label: '全部' },
  { key: 'corporate', label: '企业宣传' },
  { key: 'short-video', label: '短视频' },
  { key: 'course-production', label: '课程制作' },
];

function cardVisibility(pageIndex, colIndex, scrollX, containerW) {
  if (containerW === 0) return 1;
  const pageStart = pageIndex * (containerW + GAP);
  const stagger = containerW * 0.07 * colIndex;
  const cardEntry = pageStart + stagger;
  const fadeZone = containerW * 0.8;

  const progress = (scrollX + containerW - cardEntry) / fadeZone;
  return Math.max(0, Math.min(1, progress));
}

function updateCardStyles(container, x, w) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = container.querySelectorAll('[data-portfolio-card]');
  for (const card of cards) {
    const pageIdx = Number(card.dataset.page);
    const col = Number(card.dataset.col);
    const v = reduce ? 1 : cardVisibility(pageIdx, col, x, w);
    card.style.opacity = v;
    card.style.transform = `translateX(${(1 - v) * 80}px)`;
  }
}

export default function PortfolioSection() {
  const [activeCategory, setActiveCategory] = useState('all');
  const { portfolio, play, saved, order, setOrder, edits, setEdits } = useLibrary();
  const [editingItem, setEditingItem] = useState(null);

  const [dragId, setDragId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const lastFlipRef = useRef(0);

  const handleScrollDragOver = (e) => {
    if (!dragId) return;
    const el = scrollRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const zone = 100;
    const now = Date.now();

    if (now - lastFlipRef.current < 500) return;

    const page = el.querySelector('.snap-start');
    const pageW = (page?.offsetWidth || rect.width) + 24;

    if (x < zone) {
      lastFlipRef.current = now;
      el.scrollLeft = Math.max(0, el.scrollLeft - pageW);
    } else if (x > rect.width - zone) {
      lastFlipRef.current = now;
      el.scrollLeft = Math.min(el.scrollWidth - rect.width, el.scrollLeft + pageW);
    }
  };

  const [unlocked, setUnlocked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activePage, setActivePage] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(
    window.innerWidth < 1024 ? ITEMS_MOBILE : ITEMS_DESKTOP
  );
  const [colsPerRow, setColsPerRow] = useState(
    window.innerWidth < 1024 ? MOBILE_COLS : DESKTOP_COLS
  );

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024;
      setItemsPerPage(mobile ? ITEMS_MOBILE : ITEMS_DESKTOP);
      setColsPerRow(mobile ? MOBILE_COLS : DESKTOP_COLS);
    };
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const filtered = useMemo(
    () =>
      activeCategory === 'all'
        ? portfolio
        : portfolio.filter((item) => item.category === activeCategory),
    [portfolio, activeCategory]
  );

  const pages = useMemo(() => {
    const result = [];
    for (let i = 0; i < filtered.length; i += itemsPerPage) {
      result.push(filtered.slice(i, i + itemsPerPage));
    }
    return result;
  }, [filtered, itemsPerPage]);

  const totalPages = pages.length;

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const x = el.scrollLeft;
    const w = el.clientWidth;
    setCanScrollLeft(x > 4);
    const maxScroll = el.scrollWidth - w;
    setCanScrollRight(maxScroll > 0 && x < maxScroll - 4);
    if (maxScroll === 0) setActivePage(0);
    if (maxScroll > 0) {
      const progress = x / maxScroll;
      const idx = Math.round(progress * (totalPages - 1));
      setActivePage(Math.max(0, Math.min(idx, totalPages - 1)));
    }
    updateCardStyles(el, x, w);
  }, [totalPages]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();
    return () => {
      el.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [handleScroll, activeCategory, itemsPerPage]);

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const page = el.querySelector('.snap-start');
    const pageWidth = page?.offsetWidth || el.clientWidth;
    el.scrollTo({ left: (activePage + direction) * (pageWidth + GAP), behavior: 'auto' });
  };

  const handleCategoryChange = (key) => {
    setActiveCategory(key);
    setActivePage(0);
    scrollRef.current?.scrollTo({ left: 0, behavior: 'instant' });
  };

  const handleEditSave = (updated) => {
    const newEdits = { ...edits, [updated.id]: updated };
    setEdits(newEdits);
    saveEdits(newEdits);
  };

  const handleEditReset = (id) => {
    const newEdits = { ...edits };
    delete newEdits[id];
    setEdits(newEdits);
    saveEdits(newEdits);
  };

  const handleCaptureThumbnail = (id, path) => {
    const newEdits = { ...edits, [id]: { ...(edits[id] || {}), thumbnailUrl: path } };
    setEdits(newEdits);
    saveEdits(newEdits);
  };

  return (
    <>
      <HeroSection portfolio={portfolio} onPlay={play} onBrowseAll={() => handleCategoryChange('all')} />
      <section id="portfolio" className="scroll-mt-16 py-10 md:py-14">
        <EditBackdrop section="portfolio" />
      <div className="mx-auto max-w-7xl px-6">
        <div className="archive-head">
          <SectionHeading number="01" english="WORK" title="作品集" />
          <div className="paging">
            <button aria-label="上一页" disabled={!canScrollLeft} onClick={() => scroll(-1)}>←</button>
            <button aria-label="下一页" disabled={!canScrollRight} onClick={() => scroll(1)}>→</button>
          </div>
          <div className="filters">
            {categories.map((cat) => (
              <button
                key={cat.key}
                aria-pressed={activeCategory === cat.key}
                onClick={() => handleCategoryChange(cat.key)}
                className="filter-tab"
              >
                {cat.label} <span className="ml-1 font-mono text-xs">{cat.key === "all" ? portfolio.length : portfolio.filter(item => item.category === cat.key).length}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="reference-link">
          <span>{unlocked ? '拖动作品排序，点击铅笔编辑' : '点击书签收藏作品，加入合作简报'}</span>
          <a href="#contact">参考清单 · {saved.length} ↗</a>
        </div>
        {/* Carousel */}
        {filtered.length > 0 && (
          <div className="relative">
            {/* Scrollable track */}
            <div
              ref={scrollRef}
              className={`flex gap-6 overflow-x-auto scrollbar-hide pb-4 scroll-smooth ${dragId ? '' : 'snap-x snap-mandatory'}`}
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              onDragOver={handleScrollDragOver}
            >
              {pages.map((pageItems, pageIdx) => (
                <div
                  key={pageIdx}
                  inert={pageIdx === activePage || dragId ? undefined : ""}
                  className="snap-start flex-shrink-0 w-full grid gap-4 md:gap-6 self-start grid-cols-2 lg:grid-cols-3"
                >
                  {pageItems.map((item, i) => {
                    const col = i % colsPerRow;
                    const isDragging = dragId === item.id;
                    const isDragOver = dragOverId === item.id && dragId !== item.id;
                    return (
                      <div
                        key={item.id}
                        data-portfolio-card
                        data-page={pageIdx}
                        data-col={col}
                        className={`h-full transition-all duration-200 ${isDragging ? 'opacity-40 scale-95' : ''} ${isDragOver ? 'ring-2 ring-vivid-purple-500 rounded-2xl scale-105' : ''}`}
                        style={{
                          opacity: isDragging ? 0.4 : 1,
                          willChange: 'opacity, transform',
                        }}
                        draggable={unlocked}
                        onDragStart={(e) => {
                          if (!unlocked) { e.preventDefault(); return; }
                          e.dataTransfer.effectAllowed = 'move';
                          setDragId(item.id);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          if (dragId && dragId !== item.id) setDragOverId(item.id);
                        }}
                        onDragLeave={() => {
                          if (dragOverId === item.id) setDragOverId(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragId && dragId !== item.id) {
                            const newOrder = order.length > 0 ? [...order] : portfolio.map(p => p.id);
                            // Ensure both items are in the order list
                            if (!newOrder.includes(dragId)) newOrder.push(dragId);
                            if (!newOrder.includes(item.id)) newOrder.push(item.id);
                            // Now reorder
                            const fromIdx = newOrder.indexOf(dragId);
                            const toIdx = newOrder.indexOf(item.id);
                            newOrder.splice(fromIdx, 1);
                            newOrder.splice(toIdx, 0, dragId);
                            setOrder(newOrder);
                            saveOrder(newOrder);
                          }
                          setDragId(null);
                          setDragOverId(null);
                        }}
                        onDragEnd={() => {
                          setDragId(null);
                          setDragOverId(null);
                        }}
                      >
                        <VideoCard
                          {...item}
                          onClick={() => play(item, filtered)}
                          onCaptureThumbnail={unlocked ? path => handleCaptureThumbnail(item.id, path) : undefined}
                          onEdit={unlocked ? () => setEditingItem(item) : undefined}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Page dots */}
        {totalPages > 1 && (
          <div className="work-pages">
            {pages.map((_, i) => (
              <button
                key={i}
                onClick={() => scroll(i - activePage)}
                aria-current={i === activePage ? "page" : undefined}
                aria-label={`第 ${i + 1} 页`}
              />
            ))}
          </div>
        )}

        <div className="manage-work">
          <button type="button" onClick={() => unlocked ? setUnlocked(false) : setShowPassword(true)}>
            {unlocked ? '结束编辑' : '作品管理'}
          </button>
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-gray-500 dark:text-cinema-text-muted py-12">
            该分类暂无作品，敬请期待。
          </p>
        )}
      </div>

      {editingItem && <Suspense fallback={<p role="status">正在加载编辑器…</p>}>
        <EditVideoModal key={editingItem.id} item={editingItem} isOpen onClose={() => setEditingItem(null)}
          onSave={handleEditSave} onReset={handleEditReset} />
      </Suspense>}
      <PasswordGate
        isOpen={showPassword}
        onClose={() => setShowPassword(false)}
        onUnlock={() => {
          setUnlocked(true);
          setShowPassword(false);
        }}
      />
      </section>

    </>
  );
}
