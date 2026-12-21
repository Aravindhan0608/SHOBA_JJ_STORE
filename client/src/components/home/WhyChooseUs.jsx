import { Leaf, PackageCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { features } from '../../data/homeContent';
import Container from '../common/Container';
import SectionHeading from '../common/SectionHeading';
import Reveal from '../common/Reveal';

const icons = { Leaf, PackageCheck, ShieldCheck, Sparkles };

export default function WhyChooseUs() {
  return (
    <section className="section-pad bg-white">
      <Container>
        <SectionHeading eyebrow="Why Choose Us" title="Quality you can taste" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const Icon = icons[f.icon];
            return (
              <Reveal key={f.title} delay={i * 80} className="h-full">
                <div className="h-full rounded-2xl border border-[#EAE4D7] bg-white p-6 text-center shadow-[0_2px_10px_rgba(24,22,19,0.03)] transition-all duration-300 hover:border-[#C9A244]/75 hover:shadow-[0_8px_22px_rgba(24,22,19,0.06)] sm:p-8">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E2D6B8] bg-[#FAF8F3] text-[#8C6A1D]">
                    <Icon size={24} strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold !text-[#181613]">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#5B564E]">{f.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
