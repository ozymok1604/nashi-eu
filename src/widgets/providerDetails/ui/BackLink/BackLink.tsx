'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { MouseEvent } from 'react';

import { isReturnTarget } from '@shared/lib';
import { Icon } from '@shared/ui';

import styles from './BackLink.module.scss';

/**
 * Returns to the catalog. If the user came from the catalog, goes back in history so the
 * filters and scroll position are restored; otherwise (shared link) opens the catalog.
 */
export const BackLink = () => {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isReturnTarget(pathname)) {
      event.preventDefault();
      router.back();
    }
  };

  return (
    <Link href="/" onClick={handleClick} className={styles.link}>
      <Icon name="arrowLeft" size="sm" />
      До каталогу
    </Link>
  );
};
