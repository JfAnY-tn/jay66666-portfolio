export default function TestimonialCard({ name, role, company, quote }) {
  return (
    <figure className="credit-quote">
      <blockquote>{quote}</blockquote>
      <figcaption>
        <strong>{name}</strong>
        <span>{company}　/　{role}</span>
      </figcaption>
    </figure>
  );
}
