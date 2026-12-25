import { useEffect, useRef } from 'react';
import GlassLens from './GlassLens';

// A rounded, two-line wordmark. The text equivalent stays in the heading.
const N = 'M0 92V8Q0 0 8 0H21Q27 0 31 6L67 55V8Q67 0 75 0H88Q96 0 96 8V92Q96 100 88 100H76Q69 100 65 94L29 45V92Q29 100 21 100H8Q0 100 0 92Z';
const letters = [
  ['M0 8Q0 0 8 0H84Q92 0 92 8V17Q92 25 84 25H62V92Q62 100 54 100H38Q30 100 30 92V25H8Q0 25 0 17Z', 0, 0],
  ['M1 90L33 8Q36 0 44 0H63Q71 0 74 8L106 90Q110 100 100 100H83Q76 100 74 94L71 84H36L33 94Q31 100 24 100H7Q-3 100 1 90ZM43 62H64L53.5 29Z', 85, 0],
  [N, 199, 0], [N, 0, 112],
  ['M0 8Q0 0 8 0H23Q31 0 31 8V92Q31 100 23 100H8Q0 100 0 92Z', 105, 112],
  [N, 145, 112],
  ['M93 32H77Q72 32 68 28C58 16 31 19 31 50C31 71 41 79 55 79C65 79 72 75 74 65H59Q53 65 53 59V51Q53 45 59 45H96Q103 45 103 52C103 81 85 102 53 102C22 102 0 84 0 50C0 18 22 -2 54 -2C78 -2 94 10 99 24Q102 32 93 32Z', 249, 112],
];
const outline = letters.map(([d,x,y]) => <path key={x + '-' + y} d={d} transform={`translate(${x} ${y})`} fillRule="evenodd" clipRule="evenodd" />);

export default function GlassTitle({ src, still }) {
  const surface = useRef(null);
  const reflection = useRef(null);

  useEffect(() => {
    const photo = still.current;
    const title = surface.current;
    const image = reflection.current;
    if (!image) return;
    // Match the cover crop of the photograph behind the letters.
    const align = () => {
      if (!photo.naturalWidth) return;
      const frame = photo.getBoundingClientRect();
      const box = title.getBoundingClientRect();
      if (!box.width) return;
      const scale = Math.max(frame.width / photo.naturalWidth, frame.height / photo.naturalHeight);
      const w = photo.naturalWidth * scale;
      const h = photo.naturalHeight * scale;
      const unit = 392 / box.width;
      const focus = parseFloat(getComputedStyle(photo).objectPosition) / 100;
      const x = frame.left - box.left + (frame.width - w) * focus;
      const y = frame.top - box.top + (frame.height - h) / 2;
      const zoom = 1.045;
      image.setAttribute('x', (x * unit - 176) * zoom + 176);
      image.setAttribute('y', (y * unit - 106) * zoom + 106);
      image.setAttribute('width', w * unit * zoom);
      image.setAttribute('height', h * unit * zoom);
    };
    const observer = new ResizeObserver(align);
    observer.observe(photo);
    observer.observe(title);
    window.addEventListener('resize', align);
    photo.addEventListener('load', align);
    align();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', align);
      photo.removeEventListener('load', align);
    };
  }, [src, still]);

  return (
    <span className="glass-name" lang="en">
      <span className="sr-only">TAN NING.</span>
      <svg ref={surface} viewBox="-2 -2 392 218" aria-hidden="true" focusable="false">
        <defs>
          <g id="tn-type">{outline}</g>
          <clipPath id="tn-window">{outline}</clipPath>
          <mask id="tn-edge">
            <use href="#tn-type" fill="none" stroke="white" strokeWidth="5" />
          </mask>
          <GlassLens id="tn-lens" outline={letters} />
          <linearGradient id="tn-clear" x1="0" y1="0" x2=".42" y2="1">
            <stop stopColor="white" stopOpacity=".21" />
            <stop offset=".48" stopColor="#effaff" stopOpacity=".045" />
            <stop offset="1" stopColor="#e3f3ff" stopOpacity=".17" />
          </linearGradient>
          <linearGradient id="tn-rim" x1=".05" y1="0" x2=".86" y2="1">
            <stop stopColor="white" />
            <stop offset=".18" stopColor="white" stopOpacity=".38" />
            <stop offset=".32" stopColor="#f9fcff" stopOpacity=".92" />
            <stop offset=".52" stopColor="white" stopOpacity=".27" />
            <stop offset=".7" stopColor="white" />
            <stop offset=".93" stopColor="#e7f7ff" stopOpacity=".44" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <radialGradient id="tn-orange" cx=".36" cy=".25" r=".79">
            <stop stopColor="#ffbb7e" /><stop offset=".44" stopColor="#ff7b3a" />
            <stop offset=".83" stopColor="#f54606" /><stop offset="1" stopColor="#ff9e53" />
          </radialGradient>
          <radialGradient id="tn-light">
            <stop stopColor="white" stopOpacity=".94" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g clipPath="url(#tn-window)">
          <g className="glass-photo">
            {src && <image ref={reflection} href={src} preserveAspectRatio="none" />}
          </g>
          <use href="#tn-type" fill="url(#tn-clear)" />
          <use href="#tn-type" fill="none" stroke="url(#tn-rim)" strokeWidth="3" />
          <circle className="title-reflection" r="88" fill="url(#tn-light)" opacity=".14" />
          <g mask="url(#tn-edge)">
            <circle className="title-reflection" r="72" fill="url(#tn-light)" />
            <g transform="translate(352 212) rotate(180)">
              <circle className="title-reflection" r="49" fill="url(#tn-light)" opacity=".57" />
            </g>
          </g>
        </g>
        <circle cx="373" cy="197" r="15.6" fill="url(#tn-orange)" stroke="#ffd0a1" strokeWidth="1.2" />
        <ellipse cx="369" cy="188" rx="5.8" ry="2.3" fill="white" opacity=".7" transform="rotate(-22 369 188)" />
      </svg>
      <canvas className="glass-particles" aria-hidden="true" />
    </span>
  );
}
