import { siteConfig } from '@shared/config';
import { getTelegramUrl } from '@shared/lib';
import { ButtonLink, Container } from '@shared/ui';

import styles from './JoinCta.module.scss';

export const JoinCta = () => (
  <section aria-labelledby="join-title" className={styles.section}>
    <Container>
      <div className={styles.box}>
        <div className={styles.content}>
          <h2 id="join-title" className={styles.title}>
            Надаєте послуги? Розмістимо вас у каталозі
          </h2>
          <p className={styles.text}>
            Лише {siteConfig.listingPrice}, без договорів і прихованих платежів. Напишіть нам у Telegram: хто
            ви, які послуги надаєте та в якому місті. Картку можна змінити або видалити будь-коли.
          </p>
        </div>
        <ButtonLink
          href={getTelegramUrl(siteConfig.contactTelegram)}
          external
          variant="inverse"
          iconName="telegram"
          className={styles.button}
        >
          Написати в Telegram
        </ButtonLink>
      </div>
    </Container>
  </section>
);
