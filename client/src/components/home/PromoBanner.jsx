import promo from '../../data/promo';
import Container from '../common/Container';
import Button from '../common/Button';
import Reveal from '../common/Reveal';

export default function PromoBanner() {
  return (
    <section className="pb-10 md:pb-14">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-gold/35 bg-charcoal px-6 py-12 text-center shadow-card ring-1 ring-inset ring-gold/15 sm:px-8 sm:py-14 md:px-16 md:py-20">
            <p className="eyebrow !text-gold-light">{promo.eyebrow}</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-semibold !text-ivory sm:text-3xl md:text-5xl">{promo.title}</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-silver sm:text-base">{promo.text}</p>
            <Button to={promo.cta.to} className="mt-8 w-full sm:w-auto">{promo.cta.label}</Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
