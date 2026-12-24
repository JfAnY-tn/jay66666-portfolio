import ScrollReveal from './ScrollReveal';

export default function SectionHeading({ number, english, title, subtitle }) {
  return (
    <ScrollReveal className="chapter">
      <div className="eyebrow"><i />CHAPTER　{number}</div>
      <div className="chapter-line">
        <h2><span lang="en">{english}<b>.</b></span>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </ScrollReveal>
  );
}
