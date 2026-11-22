'use client';

import { useState } from 'react';

import type { analyticsAttributes } from '@shared/lib';
import { Button } from '@shared/ui';

const COPIED_RESET_MS = 2000;

type ShareButtonProps = {
  title: string;
  className?: string;
  /** Analytics data attributes (from `analyticsAttributes`), spread onto the button. */
  analytics?: ReturnType<typeof analyticsAttributes>;
};

/** Native share sheet on phones; copies the link elsewhere. */
export const ShareButton = ({ title, className, analytics }: ShareButtonProps) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url });
      } catch {
        // The user closed the share sheet — nothing to do.
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      window.prompt('Скопіюйте посилання:', url);
    }
  };

  return (
    <Button
      variant="ghost"
      iconName={copied ? 'check' : 'share'}
      onClick={handleShare}
      className={className}
      {...analytics}
    >
      <span aria-live="polite">{copied ? 'Посилання скопійовано' : 'Поділитися'}</span>
    </Button>
  );
};
