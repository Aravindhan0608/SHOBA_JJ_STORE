import Container from './Container';

export default function PageHeader({ eyebrow, title, text }) {
  return (
    <section className="border-b border-line bg-obsidian-950 py-12 text-center text-ivory sm:py-14 md:py-20">
      <Container>
        <p className="eyebrow !text-gold-light">{eyebrow}</p>
        <h1 className="mt-3 text-3xl font-semibold !text-ivory sm:text-4xl md:text-6xl">{title}</h1>
        {text && <p className="mx-auto mt-4 max-w-xl text-sm text-silver sm:text-base">{text}</p>}
      </Container>
    </section>
  );
}
