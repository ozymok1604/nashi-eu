import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes } from '@shared/lib';
import { ButtonLink, Container } from '@shared/ui';

import styles from './JoinCta.module.scss';

export const JoinCta = () => (
  <section id={siteConfig.sectionIds.join} aria-labelledby="join-title" className={styles.section}>
    <Container>
      <div className={styles.box}>
        <div className={styles.content}>
          <h2 id="join-title" className={styles.title}>
            Надаєте послуги? Додайте картку самі
          </h2>
          <p className={styles.text}>
            Заповніть форму: хто ви, які послуги надаєте, місто і фото. Картка з’явиться в каталозі після
            перевірки. Без договорів і прихованих платежів, прибрати її можна будь-коли.
          </p>
        </div>
        <ButtonLink
          href="/dodaty/"
          variant="inverse"
          iconName="plus"
          className={styles.button}
          {...analyticsAttributes(ANALYTICS_EVENT.addServiceClick)}
        >
          Додати послугу
        </ButtonLink>
      </div>
    </Container>
  </section>
);
