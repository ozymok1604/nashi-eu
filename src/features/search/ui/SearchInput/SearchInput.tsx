'use client';

import { useEffect, useState } from 'react';

import { Icon } from '@shared/ui';

import { SEARCH_DEBOUNCE_MS } from '../../model/search.const';
import styles from './SearchInput.module.scss';

type SearchInputProps = {
  /** Query currently applied to the catalog (e.g. from the URL). */
  committedValue: string;
  onSearch: (query: string) => void;
  debounceMs?: number;
};

/** Search field with a local draft that is committed after a debounce. */
export const SearchInput = ({ committedValue, onSearch, debounceMs = SEARCH_DEBOUNCE_MS }: SearchInputProps) => {
  const [draft, setDraft] = useState(committedValue);
  const [lastSent, setLastSent] = useState(committedValue);
  const [syncedValue, setSyncedValue] = useState(committedValue);

  // The committed value changed from outside (reset button, back/forward navigation):
  // adopt it, unless it is just the echo of what this input sent itself.
  if (committedValue !== syncedValue) {
    setSyncedValue(committedValue);
    if (committedValue !== lastSent) {
      setLastSent(committedValue);
      setDraft(committedValue);
    }
  }

  useEffect(() => {
    const next = draft.trim();
    if (next === committedValue) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setLastSent(next);
      onSearch(next);
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [draft, committedValue, onSearch, debounceMs]);

  return (
    <div className={styles.field}>
      <label htmlFor="catalog-search" className="visually-hidden">
        Пошук за назвою, описом або послугою
      </label>
      <Icon name="search" className={styles.searchIcon} />
      <input
        id="catalog-search"
        type="search"
        inputMode="search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Манікюр, переклад, ремонт…"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className={styles.input}
      />
      {draft !== '' && (
        <button type="button" className={styles.clear} onClick={() => setDraft('')} aria-label="Очистити пошук">
          <Icon name="close" size="sm" />
        </button>
      )}
    </div>
  );
};
