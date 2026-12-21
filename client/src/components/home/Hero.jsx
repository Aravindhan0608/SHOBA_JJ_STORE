import { ArrowRight } from 'lucide-react';
import siteConfig from '../../data/siteConfig';
import Container from '../common/Container';
import Button from '../common/Button';
import ProductImage from '../product/ProductImage';

const pills = ['Naturally sourced', 'Packed fresh', 'Premium grade'];

export default function Hero() {
  return (
    <section className="overflow-hidden border-b border-[#EAE4D7] bg-[#FAF8F3] text-[#181613]">
      <Container className="relative grid grid-cols-1 items-center gap-10 py-10 sm:py-20 md:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="relative z-10 min-w-0 animate-fade-up sm:z-auto">
          <p className="eyebrow !text-[#8C6A1D]">Premium Dry Fruits &amp; Nuts</p>
          <h1 className="mt-3 text-[1.625rem] font-semibold leading-[1.08] !text-[#181613] min-[375px]:text-3xl sm:mt-5 sm:text-5xl md:text-7xl">
            Pure. Fresh.<br />
            <span className="text-[#A37B23]">Premium.</span>
          </h1>
          <p className="mt-3 max-w-[56%] text-[13px] leading-relaxed text-[#5B564E] min-[375px]:mt-4 min-[375px]:text-sm sm:mt-6 sm:max-w-lg sm:text-lg">
            {siteConfig.tagline} {siteConfig.description}
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
            <Button to="/shop" className="w-full !px-4 sm:w-auto sm:!px-7">Shop Now <ArrowRight size={16} /></Button>
            <Button to="/about" variant="outline-light" className="w-full !px-4 sm:w-auto sm:!px-7">Our Story</Button>
          </div>
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#5B564E] min-[375px]:text-sm sm:mt-10 sm:gap-x-7 sm:gap-y-2.5">
            {pills.map((p) => (
              <li key={p} className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#C9A244]" />{p}</li>
            ))}
          </ul>
        </div>

        <div className="pointer-events-none absolute right-4 top-14 z-0 w-[178px] p-1.5 min-[375px]:w-[192px] min-[410px]:top-12 min-[410px]:w-[204px] sm:pointer-events-auto sm:relative sm:right-auto sm:top-auto sm:z-auto sm:mx-auto sm:w-full sm:min-w-0 sm:max-w-md sm:p-0 lg:max-w-[440px]">
          <div className="absolute inset-0 rounded-full border border-[#C9A244]/25 sm:-m-4" />
          <div className="relative aspect-square overflow-hidden rounded-full border border-[#C9A244]/55 bg-white shadow-[0_12px_32px_rgba(24,22,19,0.08)]">
            <ProductImage
              src={siteConfig.heroImage}
              alt="Overhead arrangement of assorted premium almonds, cashews, pistachios, dates, walnuts, and raisins in walnut and brass bowls"
              category="mixed-dry-fruits"
              priority
              className="h-full w-full"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAF8F3]/35 via-[#FAF8F3]/10 via-40% to-transparent sm:hidden"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
