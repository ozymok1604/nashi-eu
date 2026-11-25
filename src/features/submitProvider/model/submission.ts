// Pure checks for the public "add a service" form.
// Only `import type` is used here so the file runs under Node's type stripping (`npm test`).
import type { CategoryId } from '@entities/category';
import type { LocationId } from '@entities/location';
import type { ProviderContacts } from '@entities/provider';

export const SUBMISSION_LIMITS = {
  name: { min: 2, max: 80 },
  description: { min: 20, max: 400 },
  about: { max: 4000 },
  priceFrom: { max: 80 },
  contact: { max: 120 },
  listItem: { max: 40 },
  services: 12,
  locations: 12,
  photos: 6,
  /** Six photos plus the form fields stay under a typical host request limit. */
  photoBytes: 700_000,
} as const;

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Languages a person can tick. Stored labels match the cards already in the catalog. */
export const SUBMISSION_LANGUAGES = ['англійська', 'російська', 'українська', 'хорватська'] as const;

export type PhotoType = (typeof PHOTO_TYPES)[number];

export type SubmissionDraft = {
  name: string;
  categoryId: string;
  locations: readonly string[];
  description: string;
  about: string;
  services: string;
  priceFrom: string;
  languages: readonly string[];
  telegram: string;
  whatsapp: string;
  phone: string;
  instagram: string;
  website: string;
  consent: boolean;
};

export type Submission = {
  name: string;
  categoryId: CategoryId;
  locations: LocationId[];
  description: string;
  about?: string;
  services: string[];
  priceFrom?: string;
  languages: string[];
  contacts: ProviderContacts;
};

export type SubmissionLists = {
  categoryIds: readonly string[];
  locationIds: readonly string[];
};

export type SubmissionField =
  | 'name'
  | 'categoryId'
  | 'locations'
  | 'description'
  | 'about'
  | 'website'
  | 'whatsapp'
  | 'phone'
  | 'contacts'
  | 'consent';

export type SubmissionResult =
  | { ok: true; value: Submission }
  | { ok: false; message: string; field: SubmissionField };

const CYRILLIC: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'h',
  ґ: 'g',
  д: 'd',
  е: 'e',
  є: 'ye',
  ж: 'zh',
  з: 'z',
  и: 'y',
  і: 'i',
  ї: 'yi',
  й: 'i',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ь: '',
  ю: 'yu',
  я: 'ya',
  ё: 'yo',
  э: 'e',
  ы: 'y',
  ъ: '',
};

const collapse = (value: string): string => value.replace(/\s+/g, ' ').trim();

const splitList = (value: string, maxItems: number): string[] => {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const part of value.split(/[,;\n]/)) {
    const item = collapse(part).slice(0, SUBMISSION_LIMITS.listItem.max);
    const key = item.toLocaleLowerCase('uk');
    if (!item || seen.has(key)) {
      continue;
    }
    seen.add(key);
    items.push(item);
    if (items.length >= maxItems) {
      break;
    }
  }
  return items;
};

const digits = (value: string): number => (value.match(/\d/g) ?? []).length;

/** Latin slug for the card URL. Ukrainian letters are transliterated. */
export const slugifyName = (name: string): string => {
  let latin = '';
  for (const char of name.toLocaleLowerCase('uk')) {
    latin += CYRILLIC[char] ?? char;
  }
  const slug = latin
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return slug || 'posluha';
};

export const createProviderId = (name: string): string => {
  const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 4);
  return `${slugifyName(name)}-${suffix}`;
};

const optionalContact = (value: string): string | undefined => {
  const text = collapse(value).slice(0, SUBMISSION_LIMITS.contact.max);
  return text || undefined;
};

const normalizeWebsite = (
  value: string,
): { ok: true; value?: string } | { ok: false; message: string; field: 'website' } => {
  const text = optionalContact(value);
  if (!text) {
    return { ok: true };
  }
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { ok: false, message: 'Посилання на сайт має починатися з http:// або https://.', field: 'website' };
    }
    return { ok: true, value: url.toString() };
  } catch {
    return { ok: false, message: 'Посилання на сайт виглядає некоректно.', field: 'website' };
  }
};

export const isPhotoType = (type: string): type is PhotoType =>
  (PHOTO_TYPES as readonly string[]).includes(type);

export const photoExtension = (type: PhotoType): 'jpg' | 'png' | 'webp' => {
  if (type === 'image/png') {
    return 'png';
  }
  if (type === 'image/webp') {
    return 'webp';
  }
  return 'jpg';
};

export const parseSubmission = (draft: SubmissionDraft, lists: SubmissionLists): SubmissionResult => {
  const name = collapse(draft.name);
  if (name.length < SUBMISSION_LIMITS.name.min || name.length > SUBMISSION_LIMITS.name.max) {
    return { ok: false, message: 'Вкажіть ім’я або назву від 2 до 80 символів.', field: 'name' };
  }

  if (!lists.categoryIds.includes(draft.categoryId)) {
    return { ok: false, message: 'Оберіть категорію зі списку.', field: 'categoryId' };
  }

  const locations = [...new Set(draft.locations)].filter((id) => lists.locationIds.includes(id));
  if (locations.length === 0 || locations.length > SUBMISSION_LIMITS.locations) {
    return { ok: false, message: 'Оберіть хоча б одне місто.', field: 'locations' };
  }

  const description = collapse(draft.description);
  if (
    description.length < SUBMISSION_LIMITS.description.min ||
    description.length > SUBMISSION_LIMITS.description.max
  ) {
    return { ok: false, message: 'Короткий опис має бути від 20 до 400 символів.', field: 'description' };
  }

  const about = draft.about.replace(/\r\n/g, '\n').trim();
  if (about.length > SUBMISSION_LIMITS.about.max) {
    return { ok: false, message: 'Довший опис завеликий. Скоротіть його.', field: 'about' };
  }

  const priceFrom = optionalContact(draft.priceFrom)?.slice(0, SUBMISSION_LIMITS.priceFrom.max);
  const telegram = optionalContact(draft.telegram)?.replace(/^@/, '');
  const whatsapp = optionalContact(draft.whatsapp);
  const phone = optionalContact(draft.phone);
  const instagram = optionalContact(draft.instagram)?.replace(/^@/, '');
  const websiteResult = normalizeWebsite(draft.website);
  if (!websiteResult.ok) {
    return websiteResult;
  }

  if (whatsapp && digits(whatsapp) < 6) {
    return { ok: false, message: 'Номер WhatsApp виглядає неповним.', field: 'whatsapp' };
  }
  if (phone && digits(phone) < 6) {
    return { ok: false, message: 'Номер телефону виглядає неповним.', field: 'phone' };
  }

  const contacts: ProviderContacts = {
    telegram,
    whatsapp,
    phone,
    instagram,
    website: websiteResult.value,
  };
  if (!telegram && !whatsapp && !phone && !instagram && !contacts.website) {
    return {
      ok: false,
      message: 'Додайте хоча б один контакт: Telegram, телефон, WhatsApp, Instagram або сайт.',
      field: 'contacts',
    };
  }

  if (!draft.consent) {
    return {
      ok: false,
      message: 'Потрібне підтвердження, що дані і фото можна публікувати.',
      field: 'consent',
    };
  }

  return {
    ok: true,
    value: {
      name,
      categoryId: draft.categoryId as CategoryId,
      locations: locations as LocationId[],
      description,
      about: about || undefined,
      services: splitList(draft.services, SUBMISSION_LIMITS.services),
      priceFrom,
      languages: SUBMISSION_LANGUAGES.filter((language) => draft.languages.includes(language)),
      contacts,
    },
  };
};
