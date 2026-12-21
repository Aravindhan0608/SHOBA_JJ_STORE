import Container from '../components/common/Container';
import PageHeader from '../components/common/PageHeader';
import ContactForm from '../components/contact/ContactForm';
import ContactInfo from '../components/contact/ContactInfo';
import MapEmbed from '../components/contact/MapEmbed';

export default function Contact() {
  return (
    <>
      <PageHeader eyebrow="Contact Us" title="We’d love to hear from you" text="Questions, bulk orders or gifting ideas? Send us a message." />
      <section className="bg-white py-14 md:py-20">
        <Container className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3"><ContactForm /></div>
          <div className="lg:col-span-2"><ContactInfo /></div>
        </Container>
        <Container className="mt-10"><MapEmbed /></Container>
      </section>
    </>
  );
}
