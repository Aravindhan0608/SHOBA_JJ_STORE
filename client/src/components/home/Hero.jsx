import { ArrowRight } from 'lucide-react';
import siteConfig from '../../data/siteConfig';
import Container from '../common/Container';
import Button from '../common/Button';
import ProductImage from '../product/ProductImage';

const pills = ['Naturally sourced', 'Packed fresh', 'Premium grade'];

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-obsidian-950 text-ivory">
      <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-gold/[0.06] blur-3xl" />
      <Container className="grid items-center gap-10 py-14 sm:py-18 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="animate-fade-up">
          <p className="eyebrow !text-gold-light">Premium Dry Fruits &amp; Nuts</p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.06] !text-ivory sm:mt-5 sm:text-5xl md:text-7xl">
            Pure. Fresh.<br />
            <span className="text-gold">Premium.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-silver sm:mt-6 sm:text-lg">
            {siteConfig.tagline} {siteConfig.description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button to="/shop" className="w-full sm:w-auto">Shop Now <ArrowRight size={16} /></Button>
            <Button to="/about" variant="outline-light" className="w-full sm:w-auto">Our Story</Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-silver sm:mt-10 sm:gap-x-7">
            {pills.map((p) => (
              <li key={p} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-gold" />{p}</li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[270px] sm:max-w-md lg:max-w-[440px]">
          <div className="absolute inset-0 -m-3 rounded-full border border-gold/25 sm:-m-4" />
          <div className="relative aspect-square overflow-hidden rounded-full border-2 border-gold/60 bg-charcoal shadow-lift">
            <ProductImage
              src={siteConfig.heroImage}
              alt="Overhead arrangement of assorted premium almonds, cashews, pistachios, dates, walnuts, and raisins in walnut and brass bowls"
              category="mixed-dry-fruits"
              priority
              className="h-full w-full"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
