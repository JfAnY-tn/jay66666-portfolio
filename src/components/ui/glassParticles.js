// Use the same letter contours for the refracted photo and the light inside it.
export function letterPath(letters) {
  const path = new Path2D();
  for (const [d, x, y] of letters) {
    path.addPath(new Path2D(d), new DOMMatrix().translate(x, y));
  }
  return path;
}

// Paint the halos once, rather than creating gradients for each point on every frame.
function makeGlow(rgb) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const pen = sprite.getContext('2d');
  const glow = pen.createRadialGradient(24, 24, 0, 24, 24, 24);
  glow.addColorStop(0, '#fff');
  glow.addColorStop(.10, '#fff');
  glow.addColorStop(.17, `rgba(${rgb},.97)`);
  glow.addColorStop(.25, `rgba(${rgb},.39)`);
  glow.addColorStop(.54, `rgba(${rgb},.09)`);
  glow.addColorStop(1, `rgba(${rgb},0)`);
  pen.fillStyle = glow;
  pen.fillRect(0, 0, 48, 48);
  return sprite;
}

let glows;
export function createParticles(canvas, letters) {
  const ctx = canvas?.getContext('2d');
  if (!ctx || !window.Path2D || !window.ResizeObserver) return;
  glows ??= ['218,244,255', '255,164,67', '144,212,255'].map(makeGlow);
  const title = !!letters;
  const shape = title ? letterPath(letters) : null;
  if (title) {
    shape.moveTo(388.6, 197);
    shape.arc(373, 197, 15.6, 0, Math.PI * 2);
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const random = Math.random;
  const pick = () => glows[random() < .53 ? 0 : random() < .6 ? 1 : 2];
  let width, height, frame, visible = false, lastFrame = 0;
  let points = [], trail = [], cursor = null, clip = null;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (title) {
      const scale = new DOMMatrix().scale(width / 392, height / 218).translate(2, 2);
      clip = new Path2D();
      clip.addPath(shape, scale);
    }
    const count = title ? Math.min(164, Math.round(width * .36)) : Math.min(88, Math.ceil(width / 13));
    points = [];
    for (let i = 0; i < count * 6 && points.length < count; i++) {
      const x = random() * width, y = random() * height;
      if (clip && !ctx.isPointInPath(clip, x, y, 'evenodd')) continue;
      points.push({ x, y, dx: 0, dy: 0, phase: random() * 6.28, size: .46 + random() ** 2 * .98, glow: pick() });
    }
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = '#ffe4ac';
    restart();
  }

  function light(x, y, size, alpha, glow) {
    const r = size * 5.4;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
  }

  function draw(time) {
    if (!visible || document.hidden || !width || !height || reduced.matches) return;
    frame = requestAnimationFrame(draw);
    const interval = trail.length ? 15 : cursor ? 30 : title ? 45 : 78;
    if (time - lastFrame < interval) return;
    const dt = Math.min(.09, (time - lastFrame) / 1000);
    lastFrame = time;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (clip) ctx.clip(clip, 'evenodd');
    const radius = title ? Math.min(82, width * .23) : 58;
    const ease = 1 - Math.exp(-dt * (cursor ? 13 : 5));
    for (const p of points) {
      const phase = p.phase + time * .001 * (.56 + p.size * .38);
      const dx = cursor ? cursor.x - p.x : 0, dy = cursor ? cursor.y - p.y : 0;
      const pull = cursor ? Math.max(0, 1 - Math.hypot(dx, dy) / radius) : 0;
      // A tangential component gives the particles a slight curl as they gather.
      const curl = .58 + .24 * Math.sin(phase * 2);
      p.dx += ((dx * .74 + dy * curl) * pull - p.dx) * ease;
      p.dy += ((dy * .74 - dx * curl) * pull - p.dy) * ease;
      const x = p.x + p.dx + 2.8 * Math.sin(phase);
      const y = p.y + p.dy + 2 * Math.cos(phase * 1.27);
      const pulse = .5 + .5 * Math.cos(p.phase + phase * 2.4);
      const alpha = (title ? .72 : .48) * (.28 + .72 * pulse) + pull * .9;
      light(x, y, p.size * (1 + pull * .72), alpha, p.glow);
    }
    for (let i = trail.length - 1; i >= 0; i--) {
      const spark = trail[i];
      const age = Math.max(0, (time - spark.birth) / spark.life);
      if (age >= 1) { trail.splice(i, 1); continue; }
      const drift = 1 - (1 - age) ** 3;
      const x = spark.x + drift * spark.vx;
      const y = spark.y + drift * spark.vy - age * 6;
      light(x, y, spark.size * (1 - age * .54), (1 - age) ** 1.24, spark.glow);
      if (spark.flare) {
        const gleam = Math.sin(Math.min(1, age * 1.85) * Math.PI);
        const r = gleam * (title ? 5 : 3.5);
        ctx.globalAlpha = gleam * .76;
        ctx.fillRect(x - r, y - .4, r * 2, .8);
        ctx.fillRect(x - .4, y - r * .75, .8, r * 1.5);
      }
    }
    ctx.restore();
  }

  function move(x, y, pressed) {
    if (reduced.matches || !visible || x < 0 || x > width || y < 0 || y > height) {
      cursor = null;
      return;
    }
    const previous = cursor || { x, y };
    const dx = x - previous.x, dy = y - previous.y;
    const travel = Math.hypot(dx, dy);
    if (cursor && travel < 1 && !pressed) return;
    const count = pressed ? 14 : cursor ? Math.min(14, Math.ceil(travel / 4)) : 5;
    const birth = performance.now();
    for (let i = 0; i < count; i++) {
      const t = (i + random()) / count, angle = random() * 6.28;
      const speed = (title ? 27 : 18) * (.25 + random());
      const flare = random() < .14;
      trail.push({
        x: x - t * dx, y: y - t * dy, birth, life: 700 + random() * 550,
        vx: Math.cos(angle) * speed + dx * .15, vy: Math.sin(angle) * speed + dy * .15,
        size: .92 + random() * 1.35, glow: flare ? glows[1] : pick(), flare,
      });
    }
    if (trail.length > 72) trail.splice(0, trail.length - 72);
    cursor = { x, y };
  }

  function restart() {
    cancelAnimationFrame(frame);
    cursor = null;
    trail = [];
    if (reduced.matches) ctx.clearRect(0, 0, width, height);
    else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const bounds = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restart();
  });
  bounds.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', restart);
  reduced.addEventListener('change', restart);
  return {
    move,
    leave() { cursor = null; },
    dispose() {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      visibility.disconnect();
      reduced.removeEventListener('change', restart);
      document.removeEventListener('visibilitychange', restart);
    },
  };
}
