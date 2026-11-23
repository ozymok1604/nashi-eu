import type { Location, Region } from './location.types';

// All towns covered by the catalog.
export const locations: readonly Location[] = [
  // Split region
  { id: 'split', label: 'Спліт', labelIn: 'у Спліті' },
  { id: 'kastela', label: 'Каштела', labelIn: 'у Каштелі' },
  { id: 'solin', label: 'Солін', labelIn: 'у Соліні' },
  { id: 'trogir', label: 'Трогір', labelIn: 'у Трогірі' },
  { id: 'podstrana', label: 'Подстрана', labelIn: 'у Подстрані' },
  { id: 'omis', label: 'Оміш', labelIn: 'в Оміші' },
  // Zagreb region
  { id: 'zagreb', label: 'Загреб', labelIn: 'у Загребі' },
  { id: 'velika-gorica', label: 'Велика Гориця', labelIn: 'у Великій Гориці' },
  { id: 'samobor', label: 'Самобор', labelIn: 'у Самоборі' },
  { id: 'zapresic', label: 'Запрешич', labelIn: 'у Запрешичі' },
  { id: 'sveta-nedelja', label: 'Свєта Неделя', labelIn: 'у Свєтій Неделі' },
  { id: 'dugo-selo', label: 'Дуго Село', labelIn: 'у Дуго Селі' },
];

// Regions in display order. To add a town, add it to `locations` and to its region's `towns`.
export const regions: readonly Region[] = [
  {
    id: 'split',
    label: 'Спліт і околиці',
    mainTown: 'split',
    towns: ['split', 'kastela', 'solin', 'trogir', 'podstrana', 'omis'],
  },
  {
    id: 'zagreb',
    label: 'Загреб і околиці',
    mainTown: 'zagreb',
    towns: ['zagreb', 'velika-gorica', 'samobor', 'zapresic', 'sveta-nedelja', 'dugo-selo'],
  },
];
