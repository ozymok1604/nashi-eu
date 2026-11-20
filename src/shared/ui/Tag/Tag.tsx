import type { ReactNode } from 'react';

import styles from './Tag.module.scss';

export const Tag = ({ children }: { children: ReactNode }) => <span className={styles.tag}>{children}</span>;
