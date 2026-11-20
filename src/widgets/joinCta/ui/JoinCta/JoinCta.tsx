import { siteConfig } from '@shared/config';
import { getTelegramUrl } from '@shared/lib';
import { ButtonLink, Container } from '@shared/ui';

import styles from './JoinCta.module.scss';

export const JoinCta = () => (
  <section id={siteConfig.sectionIds.join} aria-labelledby="join-title" className={styles.section}>
    <Container>
      <div className={styles.box}>
        <div className={styles.content}>
          <h2 id="join-title" className={styles.title}>
            Надаєте послуги? Додамо вашу картку
          </h2>
          <p className={styles.text}>
            Розміщення {siteConfig.listingPrice}, дешевше, ніж один пост у чаті, але ваша картка не губиться серед
            повідомлень і доступна в пошуку весь час. Без договорів і прихованих платежів, скасувати можна
            будь-коли. Напишіть у Telegram: хто ви, які послуги надаєте та в якому місті.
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
