import { cn } from '@shared/lib';

import { icons } from './icons';
import type { IconName } from './icons';
import styles from './Icon.module.scss';

type IconProps = {
  name: IconName;
  size?: 'sm' | 'md';
  className?: string;
  /** When set, the icon is announced to screen readers; otherwise it is decorative. */
  title?: string;
};

export const Icon = ({ name, size = 'md', className, title }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    focusable="false"
    role={title ? 'img' : undefined}
    aria-hidden={title ? undefined : true}
    className={cn(styles.icon, styles[size], className)}
  >
    {title && <title>{title}</title>}
    {icons[name]}
  </svg>
);
