import { Quote } from 'lucide-react';
import { testimonials } from '../../data/homeContent';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import RatingStars from '../common/RatingStars';
import Reveal from '../common/Reveal';

export default function Testimonials() {
  return (
    <section className="section-pad bg-charcoal">
      <Container>
        <SectionHeading eyebrow="Testimonials" title="Loved by our customers" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={`${t.name}-${i}`} delay={i * 80} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl border border-line bg-obsidian p-6 shadow-card sm:p-8">
                <Quote size={28} className="text-gold" strokeWidth={1.5} />
                <blockquote className="mt-4 flex-1 leading-relaxed text-silver">{t.text}</blockquote>
                <figcaption className="mt-6 border-t border-line pt-5">
                  <RatingStars rating={5} />
                  <p className="mt-2 font-semibold">{t.name}</p>
                  <p className="text-xs text-silver">{t.place}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-silver">Sample reviews shown for demo purposes.</p>
      </Container>
    </section>
  );
}
