import Link from 'next/link';

import { getLandingNavigation } from '@entities/landing';
import { getLandingCatalog } from '@entities/landing/server';
import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, getTelegramUrl } from '@shared/lib';
import { Container } from '@shared/ui';

import styles from './Footer.module.scss';

export const Footer = async () => {
  const year = new Date().getFullYear();
  // Town and category pages; on every page so search engines find them.
  const navigation = getLandingNavigation(await getLandingCatalog()).filter((group) => group.links.length > 0);

  return (
  <footer className={styles.footer}>
    <Container className={styles.inner}>
      <div className={styles.navigation}>
        {navigation.map((group) => (
          <nav key={group.title} aria-label={group.title} className={styles.navGroup}>
            <h2 className={styles.navTitle}>{group.title}</h2>
            <ul className={styles.navLinks}>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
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
        © {year} {siteConfig.name}
      </p>
    </Container>
  </footer>
  );
};
