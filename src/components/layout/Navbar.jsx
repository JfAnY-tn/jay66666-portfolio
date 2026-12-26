import PageTimeline from './PageTimeline';
import GlassLens from '../ui/GlassLens';
import { useState, useEffect } from 'react';
import siteConfig from '../../data/siteConfig.json';
import useScrollSpy from '../../hooks/useScrollSpy';
import useSmoothScroll from '../../hooks/useSmoothScroll';
import MobileMenu from './MobileMenu';
import ThemeToggle from '../ui/ThemeToggle';
import MusicToggle from '../ui/MusicToggle';

const sectionIds = ['hero', 'portfolio', 'motion', 'services', 'about', 'testimonials', 'contact'];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeId = useScrollSpy(sectionIds);
  const scrollTo = useSmoothScroll();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (href) => {
    setMobileOpen(false);
    scrollTo(href.replace('#', ''));
  };

  return (
    <>
      <nav className={scrolled ? "topbar topbar-solid" : "topbar"}>
        <div className="nav-inner glass flex items-center justify-between">
          <GlassLens id="nav-lens" />
          <button
            onClick={() => scrollTo('hero')}
            className="wordmark"
          >
            <img src="/tan-ning.svg" width="60" height="38" alt="" /> {siteConfig.siteName}
          </button>

          <div className="hidden md:flex items-center gap-4 lg:gap-8">
            {siteConfig.navItems.map((item) => (
              <button
                key={item.href}
                aria-current={activeId === item.href.slice(1) ? "location" : undefined}
                onClick={() => handleNav(item.href)}
                className={`text-sm tracking-wide transition-colors hover:text-vivid-purple-400 ${
                  activeId === item.href.replace('#', '')
                    ? 'text-vivid-purple-400'
                    : 'text-gray-500 dark:text-cinema-text-muted'
                }`}
              >
                {item.label}
              </button>
            ))}
            <MusicToggle />
            <ThemeToggle />
          </div>

          <div className="flex md:hidden items-center gap-3">
            <MusicToggle />
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen(true)}
              className="flex flex-col gap-1.5 p-2"
              aria-label="打开菜单"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              <span className="block h-0.5 w-6 bg-gray-700 dark:bg-cinema-text" />
              <span className="block h-0.5 w-6 bg-gray-700 dark:bg-cinema-text" />
              <span className="block h-0.5 w-4 bg-gray-700 dark:bg-cinema-text" />
            </button>
          </div>
        </div>
        <PageTimeline sections={sectionIds} />
      </nav>

      <MobileMenu
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navItems={siteConfig.navItems}
        activeId={activeId}
        onNavigate={handleNav}
      />
    </>
  );
}
