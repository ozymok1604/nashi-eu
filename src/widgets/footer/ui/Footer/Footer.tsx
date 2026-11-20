import { siteConfig } from '@shared/config';
import { getTelegramUrl } from '@shared/lib';
import { Container } from '@shared/ui';

import styles from './Footer.module.scss';

// Evaluated once at build time (static export).
const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => (
  <footer className={styles.footer}>
    <Container className={styles.inner}>
      <p className={styles.note}>
        Майстрів і компанії додано до каталогу за їхньою згодою. Кожен може будь-коли попросити змінити або
        видалити свою картку — просто напишіть нам у Telegram:{' '}
        <a href={getTelegramUrl(siteConfig.contactTelegram)} target="_blank" rel="noopener noreferrer">
          @{siteConfig.contactTelegram}
        </a>
        .
      </p>
      <p className={styles.copy}>
        © {CURRENT_YEAR} {siteConfig.name}
      </p>
    </Container>
  </footer>
);
