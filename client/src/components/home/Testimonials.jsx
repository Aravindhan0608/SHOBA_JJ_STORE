import { Quote } from 'lucide-react';
import { testimonials } from '../../data/homeContent';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import RatingStars from '../common/RatingStars';
import Reveal from '../common/Reveal';

export default function Testimonials() {
  return (
    <section className="section-pad border-t border-[#EAE4D7] bg-[#FAF8F3]">
      <Container>
        <SectionHeading eyebrow="Testimonials" title="Loved by our customers" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={`${t.name}-${i}`} delay={i * 80} className="h-full">
              <figure className="flex h-full flex-col rounded-2xl border border-[#EAE4D7] bg-white p-6 shadow-[0_2px_10px_rgba(24,22,19,0.04)] sm:p-8">
                <Quote size={26} className="text-[#C9A244]" strokeWidth={1.5} />
                <blockquote className="mt-4 flex-1 leading-relaxed text-[#5B564E]">{t.text}</blockquote>
                <figcaption className="mt-6 border-t border-[#EAE4D7] pt-5">
                  <RatingStars rating={5} />
                  <p className="mt-2 font-semibold text-[#181613]">{t.name}</p>
                  <p className="text-xs text-[#736D63]">{t.place}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-[#736D63]">Sample reviews shown for demo purposes.</p>
      </Container>
    </section>
  );
}
