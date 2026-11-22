import { env } from '../env/env.config';

export const siteConfig = {
  name: 'Наші. Хорватія',
  subtitle: 'Послуги від українців у Спліті, Загребі та околицях',
  description:
    'Каталог послуг від українців у Хорватії: Спліт, Каштела, Солін, Трогір, Подстрана, Оміш, Загреб, Велика Гориця, Самобор, Запрешич і околиці. Краса, ремонт, переклад, перевезення та інше.',
  contactTelegram: env.contactTelegram,
  /** In-page anchors shared between widgets (e.g. header button → join banner). */
  sectionIds: {
    catalog: 'catalog',
    join: 'join',
  },
  /** Link preview image (public/og.png, source in assets/og-image.svg). */
  ogImage: {
    url: '/og.png',
    width: 1200,
    height: 630,
    alt: 'Наші. Хорватія — послуги від українців у Спліті, Загребі та околицях',
  },
  /** Listing price shown in the "Надаєте послуги?" section. */
  listingPrice: '5 € на місяць',
} as const;
