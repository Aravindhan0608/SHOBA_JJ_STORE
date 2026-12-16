import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import categories from '../../data/categories';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import Reveal from '../common/Reveal';
import ProductImage from '../product/ProductImage';

export default function CategoryGrid() {
  return (
    <section className="section-pad bg-charcoal">
      <Container>
        <SectionHeading eyebrow="Shop by Category" title="Find your favourite" text="Seven carefully curated collections of the finest dry fruits and nuts." />
        <div className="mt-10 grid grid-cols-2 gap-3.5 sm:mt-12 sm:gap-6 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 70}>
              <Link
                to={`/shop?category=${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-obsidian shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 hover:shadow-lift"
              >
                <ProductImage
                  src={c.image}
                  alt={`${c.name} in a warm ceramic bowl`}
                  category={c.slug}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/95 via-obsidian-950/35 to-transparent transition-opacity duration-300" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                  <p className="font-display text-base font-semibold leading-snug text-ivory sm:text-xl lg:text-2xl">{c.name}</p>
                  <ArrowRight size={16} className="mb-0.5 shrink-0 text-gold-light opacity-80 transition-all duration-300 group-hover:translate-x-0.5 sm:mb-1 sm:opacity-0 sm:group-hover:opacity-100" />
                </div>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={210}>
            <Link
              to="/shop"
              className="group flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border border-gold/45 bg-obsidian-950 p-4 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold hover:bg-charcoal hover:shadow-lift sm:p-5"
            >
              <span className="eyebrow !text-gold-light">Full Range</span>
              <span className="mt-2 font-display text-base font-semibold text-ivory sm:text-xl lg:text-2xl">
                View All Products
              </span>
              <span className="mt-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 text-gold-light transition-transform duration-300 group-hover:translate-x-0.5 sm:mt-4 sm:h-9 sm:w-9">
                <ArrowRight size={16} />
              </span>
            </Link>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
