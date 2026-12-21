import promo from '../../data/promo';
import Container from '../common/Container';
import Button from '../common/Button';
import Reveal from '../common/Reveal';

export default function PromoBanner() {
  return (
    <section className="bg-white pb-10 md:pb-14">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#E2D6B8] bg-[#FAF8F3] px-6 py-12 text-center shadow-[0_2px_12px_rgba(24,22,19,0.04)] sm:px-8 sm:py-14 md:px-16 md:py-20">
            <p className="eyebrow !text-[#8C6A1D]">{promo.eyebrow}</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-semibold !text-[#181613] sm:text-3xl md:text-5xl">{promo.title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#5B564E] sm:text-base">{promo.text}</p>
            <Button to={promo.cta.to} className="mt-8 w-full sm:w-auto">{promo.cta.label}</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
