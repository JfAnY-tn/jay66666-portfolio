import { useEffect, useRef } from 'react';
import { createParticles, letterPath } from './glassParticles';

// Encode the direction of the curved edge in red and green. A neutral centre
// samples the photo in place. Blue carries only the thin reflected light.
function lensMap(width, height, outline) {
  const scale = outline ? 2 : 1;
  const w = width * scale;
  const h = height * scale;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const path = outline ? letterPath(outline) : new Path2D();
  if (!outline) path.roundRect(0, 0, width, height, height / 2);

  // Concentric strokes give the distance to the nearest edge, including
  // the counters of the letters. This map is independent of the photograph.
  const rim = outline ? 10 : 9;
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fff';
  ctx.fill(path, 'evenodd');
  ctx.clip(path, 'evenodd');
  ctx.lineJoin = 'round';
  for (let i = rim * scale; i > 0; i--) {
    const grey = Math.round(255 * (i - .5) / (rim * scale));
    ctx.strokeStyle = `rgb(${grey},${grey},${grey})`;
    ctx.lineWidth = 2 * i / scale;
    ctx.stroke(path);
  }
  const pixels = ctx.getImageData(0, 0, w, h);
  const data = pixels.data;
  const depth = new Uint8Array(w * h);
  for (let i = 0; i < depth.length; i++) depth[i] = data[i * 4];

  for (let i = 0; i < depth.length; i++) {
    const p = i * 4;
    data[p] = data[p + 1] = 128;
    data[p + 2] = 0;
    data[p + 3] = 255;
    if (!depth[i] || depth[i] === 255) continue;
    const x = i % w;
    const dx = (x + scale < w ? depth[i + scale] : 0) - (x >= scale ? depth[i - scale] : 0);
    const dy = (depth[i + w * scale] || 0) - (depth[i - w * scale] || 0);
    const length = Math.hypot(dx, dy) || 1;
    const distance = depth[i] / 255;
    const slope = (1 - distance) ** 2;
    data[p] += 126 * slope * dx / length;
    data[p + 1] += 126 * slope * dy / length;
    // Two grazing highlights. The stronger one follows the upper left rim.
    const light = (.66 * dx + .75 * dy) / length;
    const focus = Math.max(0, 1 - Math.abs(distance - .24) * 4);
    data[p + 2] = 255 * (light * light + .12) * (focus + .38 * slope) * (light > 0 ? 1 : .78);
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

// Move only the highlights and the cover inside the lens. Keep the text,
// hit targets and displacement map stationary, including during a swipe.
function followLight(owner, outline) {
  const isTitle = !!outline;
  const area = isTitle ? owner.closest('.monitor') : owner;
  const particles = createParticles(owner.querySelector(':scope > .glass-particles'), outline);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  const clamp = value => Math.max(0, Math.min(1, value));
  function move(event) {
    if (motion.matches || event.isPrimary === false) return;
    if (event.pointerType === 'touch' && 'ontouchstart' in window) return;
    const { clientX, clientY } = event.touches?.[0] || event;
    const pressed = event.type === 'pointerdown' || event.type === 'touchstart';
    cancelAnimationFrame(frame);
    function update() {
      const box = owner.getBoundingClientRect();
      if (!box.width || !box.height) return;
      particles?.move(clientX - box.left, clientY - box.top, pressed);
      const x = clamp((clientX - box.left) / box.width);
      const y = clamp((clientY - box.top) / box.height);
      if (isTitle) {
        const bounds = area.getBoundingClientRect();
        const tilt = clamp((clientX - bounds.left) / bounds.width);
        owner.style.setProperty('--glint', `translate(${x * 352}px,${y * 212}px)`);
        owner.style.setProperty('--drift', `translate(${(0.5 - tilt) * 8}px,${(0.5 - y) * 5}px)`);
      } else {
        owner.style.setProperty('--glint', `${100 * x}% ${100 * y}%`);
      }
    }
    if (pressed) update();
    else frame = requestAnimationFrame(update);
  }
  function reset() {
    cancelAnimationFrame(frame);
    particles?.leave();
    owner.style.removeProperty('--glint');
    owner.style.removeProperty('--drift');
  }
  // Native scrolling can cancel pointer events. Passive touch listeners keep
  // the light responsive without capturing the user's gesture.
  const listeners = {
    pointerdown: move, pointermove: move, pointerleave: reset, pointercancel: reset,
    pointerup: e => { if (e.pointerType !== 'mouse') reset(); },
    touchstart: move, touchmove: move, touchend: reset, touchcancel: reset,
  };
  for (const [type, handle] of Object.entries(listeners)) {
    area.addEventListener(type, handle, { passive: true });
  }
  motion.addEventListener('change', reset);
  return () => {
    reset();
    particles?.dispose();
    motion.removeEventListener('change', reset);
    for (const [type, handle] of Object.entries(listeners)) area.removeEventListener(type, handle);
  };
}

let typeMap;
export default function GlassLens({ id, outline }) {
  const map = useRef(null);

  useEffect(() => {
    const layer = map.current;
    const owner = layer.ownerSVGElement.parentElement;
    const removeLight = followLight(owner, outline);
    if (!window.Path2D || !window.ResizeObserver || !window.CanvasRenderingContext2D?.prototype.roundRect) return removeLight;
    function update(width, height) {
      if (!width || !height) return;
      const href = outline ? (typeMap ??= lensMap(width, height, outline)) : lensMap(width, height);
      layer.setAttribute('width', width);
      layer.setAttribute('height', height);
      layer.setAttribute('href', href);
      owner.style.setProperty('--lens', `url("#${id}")`);
    }
    if (outline) {
      update(392, 218);
      return removeLight;
    }
    let frame;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => update(owner.offsetWidth, owner.offsetHeight));
    });
    observer.observe(owner);
    return () => { removeLight(); observer.disconnect(); cancelAnimationFrame(frame); };
  }, [id, outline]);

  const filter = (
    <filter id={id} filterUnits={outline ? 'userSpaceOnUse' : 'objectBoundingBox'} x="0" y="0"
      width={outline ? 392 : '100%'} height={outline ? 218 : '100%'} colorInterpolationFilters="sRGB">
      <feImage ref={map} x="0" y="0" preserveAspectRatio="none" result="normals" />
      <feDisplacementMap in="SourceGraphic" in2="normals" scale={outline ? 50 : 30}
        xChannelSelector="R" yChannelSelector="G" result="bent" />
      <feColorMatrix in="normals" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0" />
      <feComposite in2="bent" operator="over" />
    </filter>
  );
  return outline ? filter : (
    <>
      <svg width="0" height="0" style={{ position:'absolute' }} focusable="false" aria-hidden="true">
        <defs>{filter}</defs>
      </svg>
      <canvas className="glass-particles" aria-hidden="true" />
    </>
  );
}
