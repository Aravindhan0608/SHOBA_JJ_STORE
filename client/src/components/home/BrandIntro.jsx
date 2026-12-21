import siteConfig from '../../data/siteConfig';
import Container from '../common/Container';
import Button from '../common/Button';
import Reveal from '../common/Reveal';

export default function BrandIntro() {
  return (
    <section className="section-pad bg-white">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow !text-[#8C6A1D]">Welcome to {siteConfig.name}</p>
          <h2 className="mt-4 text-2xl font-semibold leading-snug !text-[#181613] sm:text-3xl md:text-5xl">
            Wholesome goodness, thoughtfully selected for your everyday wellbeing.
          </h2>
          <p className="mt-6 leading-relaxed text-[#5B564E]">
            From crunchy almonds to soft Arabian dates, every product is chosen for quality, taste and freshness,
            so a healthy habit feels like a small luxury.
          </p>
          <Button to="/about" variant="gold-outline" className="mt-8 w-full sm:w-auto">Discover Our Story</Button>
        </Reveal>
      </Container>
    </section>
  );
}
