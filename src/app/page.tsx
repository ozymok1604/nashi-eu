import { Catalog } from '@widgets/catalog';
import { Footer } from '@widgets/footer';
import { Header } from '@widgets/header';
import { JoinCta } from '@widgets/joinCta';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Catalog />
        <JoinCta />
      </main>
      <Footer />
    </>
  );
}
