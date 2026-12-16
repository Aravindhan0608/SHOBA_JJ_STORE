import Container from '../components/common/Container';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <section className="section-pad">
      <Container className="text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-silver">
          The page you are looking for does not exist or has moved.
        </p>
        <Button to="/" className="mt-8">Back to Home</Button>
      </Container>
    </section>
  );
}
