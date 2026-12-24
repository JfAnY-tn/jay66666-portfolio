import { STORAGE_KEY } from '../../context/Library';
import EditBackdrop from '../ui/EditBackdrop';
import ScrollReveal from '../ui/ScrollReveal';
import siteConfig from '../../data/siteConfig.json';
import useSmoothScroll from '../../hooks/useSmoothScroll';

function handleExportEdits() {
  let edits;
  try { edits = localStorage.getItem(STORAGE_KEY); }
  catch { alert('浏览器已禁用本地存储。'); return; }
  if (!edits || edits === '{}') {
    alert('没有编辑数据可导出');
    return;
  }
  const blob = new Blob([edits], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'portfolio_edits.json';
  a.click();
  URL.revokeObjectURL(url);
}

export default function Footer() {
  const scrollTo = useSmoothScroll();

  return (
    <footer className="end-roll">
      <div className="credit-stage">
        <EditBackdrop section="credits" />
        <ScrollReveal>
          <img src="/tan-ning.svg" alt="" width="60" height="38" />
          <p>EDITED BY</p>
          <h2>{siteConfig.siteName}</h2>
          <p>TAN NING</p>
          <p>THANKS FOR WATCHING</p>
          <button onClick={() => scrollTo("hero")}>↺　回到片头</button>
        </ScrollReveal>
      </div>
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex justify-center">
          <div className="flex flex-wrap justify-center gap-6">
            {siteConfig.navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => scrollTo(item.href.replace('#', ''))}
                className="text-sm text-cinema-text-muted hover:text-vivid-purple-400 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col md:flex-row items-center justify-center gap-4 text-sm text-cinema-text-muted">
          {Object.keys(siteConfig.socialLinks).length > 0 && <div className="flex gap-4">
            {Object.entries(siteConfig.socialLinks).map(([name, url]) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="capitalize text-cinema-text-muted hover:text-vivid-purple-400 transition-colors"
              >
                {name}
              </a>
            ))}
          </div>}
          <p>© {new Date().getFullYear()} {siteConfig.siteName}. All rights reserved.</p>
          {import.meta.env.DEV && (
          <button
            onClick={handleExportEdits}
            className="text-xs text-gray-400 hover:text-vivid-purple-400 transition-colors underline"
            title="导出编辑数据"
          >
            📤 导出编辑数据
          </button>
          )}
        </div>
      </div>
    </footer>
  );
}
