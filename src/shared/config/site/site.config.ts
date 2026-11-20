import { env } from '../env/env.config';

export const siteConfig = {
  name: 'Наші у Європі',
  subtitle: 'Українські майстри та послуги в Спліті й околицях',
  description:
    'Каталог послуг від українців у Спліті, Каштелі, Соліні, Трогірі, Подстрані та Оміші: краса, ремонт, переклад, перевезення та інше.',
  contactTelegram: env.contactTelegram,
  /** Listing terms shown in the "Надаєте послуги?" section (free during launch). */
  listingOffer: 'Для перших 20 майстрів розміщення безкоштовне ',
} as const;
