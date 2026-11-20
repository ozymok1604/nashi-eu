import type { ReactNode } from 'react';

import { cn } from '@shared/lib';

import styles from './Container.module.scss';

type ContainerProps = {
  className?: string;
  children: ReactNode;
};

export const Container = ({ className, children }: ContainerProps) => (
  <div className={cn(styles.container, className)}>{children}</div>
);
