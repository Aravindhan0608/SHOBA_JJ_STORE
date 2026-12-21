import Container from '../components/common/Container';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <section className="section-pad bg-white">
      <Container className="text-center">
        <p className="eyebrow !text-[#8C6A1D]">404</p>
        <h1 className="mt-3 text-4xl font-semibold !text-[#181613] md:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-[#5B564E]">
          The page you are looking for does not exist or has moved.
        </p>
        <Button to="/" className="mt-8">Back to Home</Button>
      </Container>
    </section>
  );
}
