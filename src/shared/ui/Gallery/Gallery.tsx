'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';

import { Icon } from '../Icon/Icon';
import styles from './Gallery.module.scss';

export type GalleryPhoto = {
  src: string;
  alt: string;
};

type GalleryProps = {
  photos: readonly GalleryPhoto[];
  /** Number of thumbnails shown in the grid; the last one shows "+N" for the rest. */
  maxPreview?: number;
};

const SWIPE_THRESHOLD_PX = 40;

/** Thumbnail grid that opens a fullscreen viewer (native <dialog>: Esc closes, focus is restored). */
export const Gallery = ({ photos, maxPreview = 6 }: GalleryProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const total = photos.length;
  const active = photos[activeIndex];
  const preview = photos.slice(0, maxPreview);
  const hiddenCount = total - preview.length;
  const canNavigate = total > 1;

  const open = (index: number) => {
    setActiveIndex(index);
    dialogRef.current?.showModal();
  };

  const close = () => dialogRef.current?.close();

  const step = (delta: number) => setActiveIndex((index) => (index + delta + total) % total);

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'ArrowRight') {
      step(1);
    } else if (event.key === 'ArrowLeft') {
      step(-1);
    }
  };

  // Clicking the dialog's own padding area (outside the bars and photo) closes the viewer.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) {
      close();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    swipeStartX.current = event.clientX;
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null || !canNavigate) {
      return;
    }
    const deltaX = event.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(deltaX) >= SWIPE_THRESHOLD_PX) {
      step(deltaX < 0 ? 1 : -1);
    }
  };

  if (total === 0) {
    return null;
  }

  return (
    <>
      <ul className={styles.grid}>
        {preview.map((photo, index) => {
          const isLastWithMore = index === preview.length - 1 && hiddenCount > 0;
          return (
            <li key={`${photo.src}-${index}`}>
              <button
                type="button"
                className={styles.thumb}
                onClick={() => open(index)}
                aria-label={
                  isLastWithMore
                    ? `Переглянути всі фото: ще ${hiddenCount}`
                    : `Відкрити фото ${index + 1} з ${total}: ${photo.alt}`
                }
              >
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
                  className={styles.thumbImage}
                />
                {isLastWithMore && (
                  <span className={styles.more} aria-hidden="true">
                    +{hiddenCount}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        className={styles.viewer}
        aria-label="Перегляд фото"
        onKeyDown={handleKeyDown}
        onClick={handleBackdropClick}
      >
        <div className={styles.topBar}>
          <span className={styles.counter} aria-live="polite">
            {activeIndex + 1} / {total}
          </span>
          <button type="button" className={styles.control} onClick={close} aria-label="Закрити перегляд">
            <Icon name="close" />
          </button>
        </div>

        <div className={styles.stage} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
          {active && (
            <div className={styles.frame}>
              <Image
                key={`${active.src}-${activeIndex}`}
                src={active.src}
                alt={active.alt}
                fill
                sizes="100vw"
                draggable={false}
                className={styles.photo}
              />
            </div>
          )}
          {canNavigate && (
            <>
              <button
                type="button"
                className={`${styles.control} ${styles.prev}`}
                onClick={() => step(-1)}
                aria-label="Попереднє фото"
              >
                <Icon name="chevronLeft" />
              </button>
              <button
                type="button"
                className={`${styles.control} ${styles.next}`}
                onClick={() => step(1)}
                aria-label="Наступне фото"
              >
                <Icon name="chevronRight" />
              </button>
            </>
          )}
        </div>

        {active && <p className={styles.caption}>{active.alt}</p>}
      </dialog>
    </>
  );
};
