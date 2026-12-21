import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import categories from '../../data/categories';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import Reveal from '../common/Reveal';
import ProductImage from '../product/ProductImage';

export default function CategoryGrid() {
  return (
    <section className="section-pad border-y border-[#EAE4D7] bg-[#FAF8F3]">
      <Container>
        <SectionHeading eyebrow="Shop by Category" title="Find your favourite" text="Seven carefully curated collections of the finest dry fruits and nuts." />
        <div className="mt-10 grid grid-cols-2 gap-2.5 min-[360px]:gap-3.5 sm:mt-12 sm:gap-6 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 70}>
              <Link
                to={`/shop?category=${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-[#E6DFD1] bg-white shadow-[0_2px_10px_rgba(24,22,19,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A244] hover:shadow-[0_10px_24px_rgba(24,22,19,0.08)]"
              >
                <ProductImage
                  src={c.image}
                  alt={`${c.name} in a warm ceramic bowl`}
                  category={c.slug}
                  className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141311]/80 via-[#141311]/20 to-transparent transition-opacity duration-300" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-1.5 min-[360px]:bottom-3.5 min-[360px]:left-3.5 min-[360px]:right-3.5 min-[360px]:gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                  <p className="min-w-0 font-display text-sm font-semibold leading-snug text-white min-[360px]:text-base sm:text-xl lg:text-2xl">{c.name}</p>
                  <ArrowRight size={16} className="mb-0.5 shrink-0 text-[#E5C76B] opacity-90 transition-all duration-300 group-hover:translate-x-0.5 sm:mb-1 sm:opacity-0 sm:group-hover:opacity-100" />
                </div>
              </Link>
            </Reveal>
          ))}
          <Reveal delay={210}>
            <Link
              to="/shop"
              className="group flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border border-[#D8C596] bg-white p-3 text-center shadow-[0_2px_10px_rgba(24,22,19,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C9A244] hover:shadow-[0_10px_24px_rgba(24,22,19,0.08)] min-[360px]:p-4 sm:p-5"
            >
              <span className="eyebrow !text-[#8C6A1D]">Full Range</span>
              <span className="mt-1.5 font-display text-sm font-semibold leading-snug text-[#181613] min-[360px]:mt-2 min-[360px]:text-base sm:text-xl lg:text-2xl">
                View All Products
              </span>
              <span className="mt-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A244]/70 text-[#8C6A1D] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-[#C9A244] group-hover:text-[#141311] sm:mt-4 sm:h-9 sm:w-9">
                <ArrowRight size={16} />
              </span>
            </Link>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
