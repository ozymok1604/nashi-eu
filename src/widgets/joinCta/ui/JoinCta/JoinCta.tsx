import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, getTelegramUrl } from '@shared/lib';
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
            Розміщення {siteConfig.listingPrice}. Ваша картка завжди на виду й доступна в пошуку. Без договорів і
            прихованих платежів, скасувати можна будь-коли. Напишіть у Telegram: хто ви, які послуги надаєте та в
            якому місті.
          </p>
        </div>
        <ButtonLink
          href={getTelegramUrl(siteConfig.contactTelegram)}
          external
          variant="inverse"
          iconName="telegram"
          className={styles.button}
          {...analyticsAttributes(ANALYTICS_EVENT.joinTelegramClick)}
        >
          Написати в Telegram
        </ButtonLink>
      </div>
    </Container>
  </section>
);
