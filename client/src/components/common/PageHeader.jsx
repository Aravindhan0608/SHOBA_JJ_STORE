import Container from './Container';

export default function PageHeader({ eyebrow, title, text }) {
  return (
    <section className="border-b border-[#EAE4D7] bg-[#FAF8F3] py-12 text-center text-[#181613] sm:py-14 md:py-20">
      <Container>
        <p className="eyebrow !text-[#8C6A1D]">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-semibold !text-[#181613] sm:text-4xl md:text-6xl">{title}</h1>
        {text && <p className="mx-auto mt-4 max-w-xl text-sm text-[#5B564E] sm:text-base">{text}</p>}
      </Container>
    </section>
  );
}
