import EditBackdrop from '../ui/EditBackdrop';
import { useRef, useState } from 'react';
import SectionHeading from '../ui/SectionHeading';
import TestimonialCard from '../ui/TestimonialCard';
import testimonials from '../../data/testimonials.json';

const total = testimonials.length;

export default function TestimonialsSection() {
  const [current, select] = useState(0);
  const start = useRef(null);
  const step = direction => select(i => (i + direction + total) % total);
  const swipe = e => {
    if (!start.current) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.current.clientX;
    const dy = end.clientY - start.current.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy))) step(dx < 0 ? 1 : -1);
    start.current = null;
  };

  return (
    <section id="testimonials" aria-label="客户评价">
        <EditBackdrop section="testimonials" />
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading number="05" english="VOICES" title="客户评价" />
        <div className="quote-stage" aria-live="polite" onTouchStart={e => { start.current = e.touches[0]; }} onTouchEnd={swipe}>
          <TestimonialCard key={current} {...testimonials[current]} />
        </div>
        <div className="quote-controls">
          <button onClick={() => step(-1)} aria-label="上一条评价">←</button>
          <span>{String(current + 1).padStart(2, '0')} / {total}</span>
          <button onClick={() => step(1)} aria-label="下一条评价">→</button>
        </div>
        <div className="quote-strip">
          {testimonials.map((item,i) => (
            <button key={item.id} aria-label={'第 ' + (i+1) + ' 条评价'} aria-pressed={current === i}
              onClick={() => select(i)} title={item.name} />
          ))}
        </div>
      </div>
    </section>
  );
}
