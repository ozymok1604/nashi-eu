import { cn } from '@shared/lib';

import type { Provider } from '../../model/provider.types';
import styles from './ProviderRating.module.scss';

type ProviderRatingProps = Pick<Provider, 'rating'> & {
  size?: 'md' | 'lg';
};

/** "★ 4.8"; nothing is shown when the provider has no rating yet. */
export const ProviderRating = ({ rating, size = 'md' }: ProviderRatingProps) => {
  if (rating === undefined) {
    return null;
  }

  return (
    <p className={cn(styles.rating, styles[size])}>
      <span aria-hidden="true" className={styles.star}>
        ★
      </span>{' '}
      <span className={styles.value}>{rating.toFixed(1)}</span>
    </p>
  );
};
