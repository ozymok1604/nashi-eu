import { env } from '../env/env.config';

export const siteConfig = {
  name: 'Наші у Європі',
  subtitle: 'Українські майстри та послуги в Спліті й околицях',
  description:
    'Каталог послуг від українців у Спліті, Каштелі, Соліні, Трогірі, Подстрані та Оміші: краса, ремонт, переклад, перевезення та інше.',
  contactTelegram: env.contactTelegram,
  /** Listing price shown in the "Надаєте послуги?" section. */
  listingPrice: '5 € на місяць',
} as const;
