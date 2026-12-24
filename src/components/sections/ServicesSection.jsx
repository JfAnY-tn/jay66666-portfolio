import EditBackdrop from '../ui/EditBackdrop';
import { useLibrary } from '../../context/Library';
import SectionHeading from '../ui/SectionHeading';
import ScrollReveal from '../ui/ScrollReveal';
import ServiceCard from '../ui/ServiceCard';
import services from '../../data/services.json';

export default function ServicesSection() {
  const { portfolio, play: onPlay } = useLibrary();
  const queues = {
    "svc-1": portfolio.filter(p => p.category === "corporate"),
    "svc-2": portfolio.filter(p => p.category === "short-video"),
    "svc-3": portfolio.filter(p => p.category === "course-production"),
    "svc-4": portfolio.filter(p => p.id === "project-8"),
  };
  return (
    <section id="services" className="py-24 md:py-32">
        <EditBackdrop section="services" />
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          number="02" english="SERVICES"
          title="剪辑服务"
          subtitle="点击胶片中的画面，观看对应案例。"
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((svc, i) => (
            <ScrollReveal key={svc.id} delay={i * 100} className="h-full">
              <ServiceCard {...svc} index={i} clips={queues[svc.id]} onPlay={onPlay} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
