import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@shared/lib';

import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './Button.module.scss';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse';

type CommonProps = {
  variant?: ButtonVariant;
  iconName?: IconName;
  children: ReactNode;
};

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;

export const Button = ({
  variant = 'primary',
  iconName,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) => (
  <button type={type} className={cn(styles.button, styles[variant], className)} {...rest}>
    {iconName && <Icon name={iconName} size="sm" />}
    {children}
  </button>
);

type ButtonLinkProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    /** Opens in a new tab with safe rel attributes. */
    external?: boolean;
  };

export const ButtonLink = ({
  variant = 'primary',
  iconName,
  className,
  external = false,
  children,
  ...rest
}: ButtonLinkProps) => (
  <a
    className={cn(styles.button, styles[variant], className)}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    {...rest}
  >
    {iconName && <Icon name={iconName} size="sm" />}
    {children}
  </a>
);
