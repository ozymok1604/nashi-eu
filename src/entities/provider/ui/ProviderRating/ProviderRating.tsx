import { cn, pluralizeUk } from '@shared/lib';

import type { Provider } from '../../model/provider.types';
import styles from './ProviderRating.module.scss';

const REVIEW_FORMS = ['відгук', 'відгуки', 'відгуків'] as const;

type ProviderRatingProps = Pick<Provider, 'rating' | 'reviewsCount'> & {
  size?: 'md' | 'lg';
};

/** "★ 4.8 (23 відгуки)" or "Ще немає оцінок". */
export const ProviderRating = ({ rating, reviewsCount, size = 'md' }: ProviderRatingProps) => {
  if (rating === undefined) {
    return <p className={cn(styles.rating, styles[size], styles.muted)}>Ще немає оцінок</p>;
  }

  return (
    <p className={cn(styles.rating, styles[size])}>
      <span aria-hidden="true" className={styles.star}>
        ★
      </span>{' '}
      <span className={styles.value}>{rating.toFixed(1)}</span>
      {reviewsCount !== undefined && reviewsCount > 0 && (
        <span className={styles.muted}>
          {' '}
          ({reviewsCount} {pluralizeUk(reviewsCount, REVIEW_FORMS)})
        </span>
      )}
    </p>
  );
};
