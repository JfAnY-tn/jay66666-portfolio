import { useEffect, useRef } from 'react';

export default function MobileMenu({ isOpen, onClose, navItems, activeId, onNavigate }) {
  const menu = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const el = menu.current;
    const previous = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeDesktop = () => { if (desktop.matches) onClose(); };
    desktop.addEventListener('change', closeDesktop);
    return () => desktop.removeEventListener('change', closeDesktop);
  }, [isOpen, onClose]);

  return (
    <dialog id="mobile-menu" ref={menu} aria-label="网站导航"
      onCancel={onClose} className="mobile-menu">
      <button
        onClick={onClose}
        className="absolute top-6 right-6 p-2 text-gray-500 dark:text-cinema-text-muted hover:text-gray-800 dark:hover:text-cinema-text"
        aria-label="关闭菜单"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {navItems.map(item => (
        <button
          key={item.href}
          aria-current={activeId === item.href.slice(1) ? "location" : undefined}
          onClick={() => onNavigate(item.href)}
          className={`text-2xl tracking-widest transition-all hover:text-vivid-purple-400 ${
            activeId === item.href.replace('#', '')
              ? 'text-vivid-purple-400'
              : 'text-gray-500 dark:text-cinema-text-muted'
          }`}
        >
          {item.label}
        </button>
      ))}
    </dialog>
  );
}
