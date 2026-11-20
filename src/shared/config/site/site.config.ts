import { env } from '../env/env.config';

export const siteConfig = {
  name: 'Наші у Європі',
  subtitle: 'Послуги від українців у Спліті й околицях',
  description:
    'Каталог послуг від українців у Спліті, Каштелі, Соліні, Трогірі, Подстрані та Оміші: краса, ремонт, переклад, перевезення та інше.',
  contactTelegram: env.contactTelegram,
  /** Listing terms shown in the "Надаєте послуги?" section (free during launch). */
  listingOffer: 'Перші 10 послуг розміщуємо безкоштовно',
} as const;
