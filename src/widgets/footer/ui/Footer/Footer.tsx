import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, getTelegramUrl } from '@shared/lib';
import { Container } from '@shared/ui';

import styles from './Footer.module.scss';

// Evaluated once at build time (static export).
const CURRENT_YEAR = new Date().getFullYear();

export const Footer = () => (
  <footer className={styles.footer}>
    <Container className={styles.inner}>
      <p className={styles.note}>
        Послуги додано до каталогу за згодою тих, хто їх надає. Кожен може будь-коли попросити змінити або
        видалити свою картку — просто напишіть нам у Telegram:{' '}
        <a
          href={getTelegramUrl(siteConfig.contactTelegram)}
          target="_blank"
          rel="noopener noreferrer"
          {...analyticsAttributes(ANALYTICS_EVENT.footerTelegramClick)}
        >
          @{siteConfig.contactTelegram}
        </a>
        .
      </p>
      <p className={styles.note}>
        Ми рахуємо анонімну статистику відвідувань і кліків, щоб покращувати каталог. Без cookies і без збору
        особистих даних.
      </p>
      <p className={styles.copy}>
        © {CURRENT_YEAR} {siteConfig.name}
      </p>
    </Container>
  </footer>
);
