import { WebSiteJsonLd } from '@core';
import { Catalog } from '@widgets/catalog';
import { Footer } from '@widgets/footer';
import { Header } from '@widgets/header';
import { JoinCta } from '@widgets/joinCta';

export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <WebSiteJsonLd />
      <Header />
      <main>
        <Catalog />
        <JoinCta />
      </main>
      <Footer />
    </>
  );
}
