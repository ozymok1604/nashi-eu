'use client';

import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { categories } from '@entities/category';
import { getLocationLabel, locations, regions } from '@entities/location';
import type { LocationId } from '@entities/location';
import { ANALYTICS_EVENT, siteConfig } from '@shared/config';
import { analyticsAttributes, getTelegramUrl } from '@shared/lib';
import { Button } from '@shared/ui';

import { resizePhoto } from '../../lib/resizePhoto';
import { parseSubmission, SUBMISSION_LANGUAGES, SUBMISSION_LIMITS } from '../../model/submission';
import type { SubmissionDraft, SubmissionField } from '../../model/submission';
import styles from './SubmitProviderForm.module.scss';

type DraftPhoto = {
  id: string;
  file: File;
  previewUrl: string;
};

const EMPTY_DRAFT: SubmissionDraft = {
  name: '',
  categoryId: '',
  locations: [],
  description: '',
  about: '',
  services: '',
  priceFrom: '',
  languages: [],
  telegram: '',
  whatsapp: '',
  phone: '',
  instagram: '',
  website: '',
  consent: false,
};

const lists = {
  categoryIds: categories.map((category) => category.id),
  locationIds: locations.map((location) => location.id),
};

type FormError = { message: string; field?: SubmissionField | 'photos' };

const Required = () => (
  <>
    <span className={styles.required} aria-hidden="true">
      *
    </span>
    <span className="visually-hidden">, обов’язково</span>
  </>
);

export const SubmitProviderForm = () => {
  const [draft, setDraft] = useState<SubmissionDraft>(EMPTY_DRAFT);
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [error, setError] = useState<FormError | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  const setField = (patch: Partial<SubmissionDraft>) => setDraft((current) => ({ ...current, ...patch }));

  useEffect(() => {
    if (!error) {
      return;
    }
    const node = document.getElementById(error.field ?? 'form-error');
    node?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (
      node instanceof HTMLInputElement ||
      node instanceof HTMLTextAreaElement ||
      node instanceof HTMLSelectElement
    ) {
      node.focus({ preventScroll: true });
    }
  }, [error]);

  const toggleTown = (townId: LocationId) => {
    setDraft((current) => ({
      ...current,
      locations: current.locations.includes(townId)
        ? current.locations.filter((id) => id !== townId)
        : [...current.locations, townId],
    }));
  };

  const toggleLanguage = (language: string) => {
    setDraft((current) => ({
      ...current,
      languages: current.languages.includes(language)
        ? current.languages.filter((item) => item !== language)
        : [...current.languages, language],
    }));
  };

  const addPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const selected = [...(input.files ?? [])];
    input.value = '';
    if (selected.length === 0) {
      return;
    }

    const room = SUBMISSION_LIMITS.photos - photos.length;
    if (room <= 0) {
      setError({ message: `Можна додати до ${SUBMISSION_LIMITS.photos} фото.`, field: 'photos' });
      return;
    }

    const next: DraftPhoto[] = [];
    let failed = '';
    for (const file of selected.slice(0, room)) {
      try {
        const blob = await resizePhoto(file);
        const resized = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
        next.push({ id: crypto.randomUUID(), file: resized, previewUrl: URL.createObjectURL(resized) });
      } catch (caught) {
        failed =
          caught instanceof Error && caught.message === 'size'
            ? 'Фото завелике навіть після стискання. Оберіть інше.'
            : 'Це фото не вдалося прочитати. Збережіть його як JPG, PNG або WebP.';
        break;
      }
    }

    if (next.length > 0) {
      setPhotos((current) => [...current, ...next]);
    }
    if (failed) {
      setError({ message: failed, field: 'photos' });
      return;
    }
    if (selected.length > room) {
      setError({
        message: `Можна додати до ${SUBMISSION_LIMITS.photos} фото. Зайві не додано.`,
        field: 'photos',
      });
      return;
    }
    setError(null);
  };

  const makeCover = (id: string) => {
    setPhotos((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index <= 0) {
        return current;
      }
      const next = [...current];
      const photo = next[index];
      if (!photo) {
        return current;
      }
      next.splice(index, 1);
      return [photo, ...next];
    });
  };

  const removePhoto = (id: string) => {
    setPhotos((current) => {
      const photo = current.find((item) => item.id === id);
      if (photo) {
        URL.revokeObjectURL(photo.previewUrl);
      }
      return current.filter((item) => item.id !== id);
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseSubmission(draft, lists);
    if (!parsed.ok) {
      setError({ message: parsed.message, field: parsed.field });
      return;
    }

    const body = new FormData(event.currentTarget);
    for (const photo of photos) {
      body.append('photos', photo.file);
    }

    setPending(true);
    setError(null);
    try {
      const response = await fetch('/api/submissions/', { method: 'POST', body });
      const payload = (await response.json()) as { ok?: boolean; message?: string };
      if (!response.ok || !payload.ok) {
        setError({ message: payload.message || 'Не вдалося надіслати оголошення. Спробуйте ще раз.' });
        return;
      }
      setDone(true);
    } catch {
      setError({ message: 'Немає з’єднання. Перевірте інтернет і спробуйте ще раз.' });
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <p className={styles.success} role="status">
        Дякуємо. Картка з’явиться в каталозі після перевірки. Якщо треба щось змінити — напишіть нам:{' '}
        <a href={getTelegramUrl(siteConfig.contactTelegram)} target="_blank" rel="noopener noreferrer">
          @{siteConfig.contactTelegram}
        </a>
        .
      </p>
    );
  }

  const fieldError = (field: FormError['field']) => {
    if (!error || error.field !== field) {
      return null;
    }
    return (
      <p className={styles.error} role="alert">
        {error.message}
      </p>
    );
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="company">Компанія</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <label className={styles.field}>
        <span className={styles.label}>
          Ім’я або назва
          <Required />
        </span>
        <input
          id="name"
          name="name"
          required
          maxLength={SUBMISSION_LIMITS.name.max}
          value={draft.name}
          onChange={(event) => setField({ name: event.target.value })}
          className={styles.input}
          autoComplete="name"
        />
        {fieldError('name')}
      </label>

      <label className={styles.field}>
        <span className={styles.label}>
          Категорія
          <Required />
        </span>
        <select
          id="categoryId"
          name="categoryId"
          required
          value={draft.categoryId}
          onChange={(event) => setField({ categoryId: event.target.value })}
          className={styles.input}
        >
          <option value="">Оберіть категорію</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
        {fieldError('categoryId')}
      </label>

      <fieldset className={styles.field} id="locations">
        <legend className={styles.label}>
          Де працюєте
          <Required />
        </legend>
        <div className={styles.regions}>
          {regions.map((region) => (
            <div key={region.id}>
              <p className={styles.region}>{region.label}</p>
              <div className={styles.towns}>
                {region.towns.map((townId) => (
                  <label key={townId} className={styles.town}>
                    <input
                      type="checkbox"
                      name="locations"
                      value={townId}
                      checked={draft.locations.includes(townId)}
                      onChange={() => toggleTown(townId)}
                    />
                    {getLocationLabel(townId)}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        {fieldError('locations')}
      </fieldset>

      <label className={styles.field}>
        <span className={styles.label}>
          Коротко про послугу
          <Required /> <span className={styles.note}>(від {SUBMISSION_LIMITS.description.min} символів)</span>
        </span>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          maxLength={SUBMISSION_LIMITS.description.max}
          value={draft.description}
          onChange={(event) => setField({ description: event.target.value })}
          className={styles.input}
          placeholder="1–2 речення, які побачать на картці"
        />
        {fieldError('description')}
      </label>

      <label className={styles.field}>
        <span className={styles.label}>
          Докладніше, якщо хочете <span className={styles.note}>(порожній рядок — новий абзац)</span>
        </span>
        <textarea
          id="about"
          name="about"
          rows={5}
          maxLength={SUBMISSION_LIMITS.about.max}
          value={draft.about}
          onChange={(event) => setField({ about: event.target.value })}
          className={styles.input}
          placeholder="Як проходить робота, що входить, досвід"
        />
        {fieldError('about')}
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Послуги через кому</span>
        <input
          name="services"
          value={draft.services}
          onChange={(event) => setField({ services: event.target.value })}
          className={styles.input}
          placeholder="манікюр, педикюр"
        />
      </label>

      <div className={styles.pair}>
        <label className={styles.field}>
          <span className={styles.label}>Ціна</span>
          <input
            name="priceFrom"
            maxLength={SUBMISSION_LIMITS.priceFrom.max}
            value={draft.priceFrom}
            onChange={(event) => setField({ priceFrom: event.target.value })}
            className={styles.input}
            placeholder="від 25 €"
          />
        </label>
        <fieldset className={styles.field}>
          <legend className={styles.label}>Мови</legend>
          <div className={styles.towns}>
            {SUBMISSION_LANGUAGES.map((language) => (
              <label key={language} className={styles.town}>
                <input
                  type="checkbox"
                  name="languages"
                  value={language}
                  checked={draft.languages.includes(language)}
                  onChange={() => toggleLanguage(language)}
                />
                {language.charAt(0).toLocaleUpperCase('uk') + language.slice(1)}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <fieldset className={styles.field} id="contacts">
        <legend className={styles.label}>
          Контакти — хоча б один
          <Required />
        </legend>
        <div className={styles.contacts}>
          <label className={styles.field} id="telegram">
            <span className={styles.label}>Telegram</span>
            <input
              name="telegram"
              value={draft.telegram}
              onChange={(event) => setField({ telegram: event.target.value })}
              className={styles.input}
              placeholder="@username"
              autoComplete="off"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Телефон</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              value={draft.phone}
              onChange={(event) => setField({ phone: event.target.value })}
              className={styles.input}
              placeholder="+385 …"
              autoComplete="tel"
            />
            {fieldError('phone')}
          </label>
          <label className={styles.field}>
            <span className={styles.label}>WhatsApp</span>
            <input
              id="whatsapp"
              name="whatsapp"
              type="tel"
              inputMode="tel"
              value={draft.whatsapp}
              onChange={(event) => setField({ whatsapp: event.target.value })}
              className={styles.input}
              placeholder="+385 …"
              autoComplete="tel"
            />
            {fieldError('whatsapp')}
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Instagram</span>
            <input
              name="instagram"
              value={draft.instagram}
              onChange={(event) => setField({ instagram: event.target.value })}
              className={styles.input}
              placeholder="@username"
              autoComplete="off"
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Сайт</span>
            <input
              id="website"
              name="website"
              type="url"
              inputMode="url"
              value={draft.website}
              onChange={(event) => setField({ website: event.target.value })}
              className={styles.input}
              placeholder="site.com"
              autoComplete="url"
            />
            {fieldError('website')}
          </label>
        </div>
        {fieldError('contacts')}
      </fieldset>

      <div className={styles.field} id="photos">
        <span className={styles.label}>
          Фото <span className={styles.note}>(перше буде основним, до {SUBMISSION_LIMITS.photos})</span>
        </span>
        {photos.length > 0 && (
          <ul className={styles.photos}>
            {photos.map((photo, index) => (
              <li key={photo.id} className={styles.photo}>
                {/* Blob preview of a photo the person just picked. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.previewUrl} alt="" className={styles.preview} />
                {index === 0 && <span className={styles.cover}>Основне</span>}
                <div className={styles.photoActions}>
                  {index > 0 && (
                    <button type="button" className={styles.remove} onClick={() => makeCover(photo.id)}>
                      Зробити основним
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Прибрати фото ${index + 1}`}
                    onClick={() => removePhoto(photo.id)}
                  >
                    Прибрати
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {photos.length < SUBMISSION_LIMITS.photos && (
          <label className={styles.fileButton}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={addPhotos}
              className={styles.fileInput}
            />
            {photos.length === 0 ? 'Додати фото' : 'Додати ще'}
          </label>
        )}
        {fieldError('photos')}
      </div>

      <div id="consent">
        <label className={styles.consent}>
          <input
            type="checkbox"
            name="consent"
            checked={draft.consent}
            onChange={(event) => setField({ consent: event.target.checked })}
          />
          Публікую свої дані й фото і маю згоду людей, яких на них видно.
        </label>
        {fieldError('consent')}
      </div>

      {error && !error.field && (
        <p id="form-error" className={styles.error} role="alert">
          {error.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className={styles.submit}
        {...analyticsAttributes(ANALYTICS_EVENT.submitService)}
      >
        {pending ? 'Надсилаємо…' : 'Надіслати на перевірку'}
      </Button>
    </form>
  );
};
