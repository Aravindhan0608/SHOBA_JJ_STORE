import { Eye, Target } from 'lucide-react';
import siteConfig from '../data/siteConfig';
import { mission, qualitySteps, sourcing, story, vision } from '../data/aboutContent';
import Container from '../components/common/Container';
import PageHeader from '../components/common/PageHeader';
import SectionHeading from '../components/common/SectionHeading';
import Reveal from '../components/common/Reveal';
import Button from '../components/common/Button';
import ProductImage from '../components/product/ProductImage';
import WhyChooseUs from '../components/home/WhyChooseUs';

export default function About() {
  return (
    <>
      <PageHeader eyebrow="About Us" title="Our Story" text={`Get to know ${siteConfig.name} and what we stand for.`} />

      {/* Brand story */}
      <section className="section-pad overflow-hidden">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative mx-auto max-w-md pb-3 pr-3 sm:pb-4 sm:pr-4 lg:max-w-none">
              <div className="absolute bottom-0 left-3 right-0 top-3 rounded-3xl border border-gold/50 sm:left-4 sm:top-4" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-charcoal shadow-lift">
                <ProductImage
                  src={siteConfig.aboutImage}
                  alt="Glass apothecary jars and wooden tasting bowls filled with almonds, cashews, pistachios, walnuts, and dates"
                  category="mixed-dry-fruits"
                  className="h-full w-full"
                />
              </div>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <p className="eyebrow">Who We Are</p>
            <h2 className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl md:text-5xl">Nature’s best, shared with care</h2>
            <span className="mt-5 block h-px w-14 bg-gold" />
            <div className="mt-6 space-y-4 leading-relaxed text-silver">
              {story.map((para) => <p key={para}>{para}</p>)}
            </div>
            <Button to="/shop" className="mt-8 w-full sm:w-auto">Explore Our Products</Button>
          </Reveal>
        </Container>
      </section>

      {/* Mission & vision */}
      <section className="section-pad bg-charcoal">
        <Container>
          <SectionHeading eyebrow="Purpose" title="Our Mission &amp; Vision" />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {[
              { icon: Target, label: 'Our Mission', text: mission },
              { icon: Eye, label: 'Our Vision', text: vision },
            ].map(({ icon: Icon, label, text }, i) => (
              <Reveal key={label} delay={i * 100} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-obsidian p-6 shadow-card sm:p-10">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/25 bg-charcoal text-gold-light"><Icon size={24} strokeWidth={1.5} /></span>
                  <h3 className="mt-6 text-2xl font-semibold">{label}</h3>
                  <p className="mt-3 leading-relaxed text-silver">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Quality & freshness */}
      <section className="section-pad">
        <Container>
          <SectionHeading eyebrow="Quality &amp; Freshness" title="From selection to sealed pack" text="Three simple steps keep every pack tasting the way it should." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {qualitySteps.map((s, i) => (
              <Reveal key={s.title} delay={i * 100} className="h-full">
                <div className="relative h-full rounded-2xl border border-line bg-charcoal p-6 sm:p-8">
                  <span className="font-display text-5xl font-semibold text-gold/70">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-silver">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Sourcing */}
      <section className="section-pad border-y border-line bg-obsidian-950 text-ivory">
        <Container>
          <SectionHeading eyebrow="Premium Sourcing" title="Where our products come from" text="We keep sourcing simple: good growers, good seasons and good storage." light />
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {sourcing.map((s, i) => (
              <Reveal key={s.title} delay={i * 80} className="bg-obsidian-900">
                <div className="h-full p-6 sm:p-8">
                  <span className="block h-px w-8 bg-gold" />
                  <h3 className="mt-5 text-xl font-semibold !text-gold-light">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-silver">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <WhyChooseUs />

      <section className="pb-16 md:pb-24">
        <Container>
          <div className="rounded-3xl border border-gold/25 bg-charcoal px-6 py-12 text-center sm:px-8 sm:py-14">
            <h2 className="text-2xl font-semibold sm:text-3xl md:text-4xl">Taste the difference</h2>
            <p className="mx-auto mt-3 max-w-md text-silver">Browse our range of premium dry fruits and nuts.</p>
            <Button to="/shop" variant="dark" className="mt-7 w-full sm:w-auto">Shop Now</Button>
          </div>
          <p className="mt-6 text-center text-xs text-silver">Sample content for demo purposes. To be replaced with the brand’s real story.</p>
        </Container>
      </section>
    </>
  );
}
