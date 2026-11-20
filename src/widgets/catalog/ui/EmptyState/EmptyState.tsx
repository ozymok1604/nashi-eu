import { Button, Icon } from '@shared/ui';

import styles from './EmptyState.module.scss';

type EmptyStateProps = {
  onReset: () => void;
};

export const EmptyState = ({ onReset }: EmptyStateProps) => (
  <div className={styles.empty}>
    <Icon name="search" className={styles.icon} />
    <p className={styles.title}>Нічого не знайдено</p>
    <p className={styles.text}>Спробуйте змінити запит, категорію або місто.</p>
    <Button variant="secondary" onClick={onReset}>
      Скинути фільтри
    </Button>
  </div>
);
