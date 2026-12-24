import { useState, useEffect } from 'react';

export default function useScrollSpy(sectionIds) {
  const [current, setCurrent] = useState(sectionIds[0]);
  useEffect(() => {
    const sections = sectionIds.map(id => document.getElementById(id)).filter(Boolean);
    function sync() {
      const active = sections.filter(el => el.getBoundingClientRect().top <= 104).pop();
      setCurrent(active?.id || sectionIds[0]);
    }
    const observer = new ResizeObserver(sync);
    sections.forEach(section => observer.observe(section));
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [sectionIds]);
  return current;
}
