import type { Metadata } from 'next';

import { SubmitProviderForm } from '@features/submitProvider';
import { siteConfig } from '@shared/config';
import { getTelegramUrl } from '@shared/lib';
import { Container } from '@shared/ui';
import { Footer } from '@widgets/footer';
import { ProviderTopBar } from '@widgets/providerDetails';

import styles from './page.module.scss';

const title = `Додати послугу | ${siteConfig.name}`;
const description = 'Додайте свою картку в каталог послуг від українців у Хорватії. Вона з’явиться після перевірки.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/dodaty/' },
  openGraph: {
    title,
    siteName: siteConfig.name,
    description,
    locale: 'uk_UA',
    type: 'website',
  },
};

export default function AddProviderPage() {
  return (
    <>
      <ProviderTopBar />
      <main className={styles.main}>
        <Container className={styles.inner}>
          <h1 className={styles.title}>Додати послугу</h1>
          <p className={styles.lead}>
            Розкажіть, хто ви і що робите. Картка з’явиться в каталозі після перевірки. Для зв’язку пишіть сюди:{' '}
            <a href={getTelegramUrl(siteConfig.contactTelegram)} target="_blank" rel="noopener noreferrer">
              @{siteConfig.contactTelegram}
            </a>
            .
          </p>
          <SubmitProviderForm />
        </Container>
      </main>
      <Footer />
    </>
  );
}
