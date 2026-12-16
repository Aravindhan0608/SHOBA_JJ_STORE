import Hero from '../components/home/Hero';
import BrandIntro from '../components/home/BrandIntro';
import CategoryGrid from '../components/home/CategoryGrid';
import FeaturedProducts from '../components/home/FeaturedProducts';
import PromoBanner from '../components/home/PromoBanner';
import WhyChooseUs from '../components/home/WhyChooseUs';
import Testimonials from '../components/home/Testimonials';

export default function Home() {
  return (
    <>
      <Hero />
      <BrandIntro />
      <CategoryGrid />
      <FeaturedProducts />
      <PromoBanner />
      <WhyChooseUs />
      <Testimonials />
    </>
  );
}
