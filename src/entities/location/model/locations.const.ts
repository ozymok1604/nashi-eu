import type { Location, Region } from './location.types';

// All towns covered by the catalog.
export const locations: readonly Location[] = [
  // Split region
  { id: 'split', label: 'Спліт' },
  { id: 'kastela', label: 'Каштела' },
  { id: 'solin', label: 'Солін' },
  { id: 'trogir', label: 'Трогір' },
  { id: 'podstrana', label: 'Подстрана' },
  { id: 'omis', label: 'Оміш' },
  // Zagreb region
  { id: 'zagreb', label: 'Загреб' },
  { id: 'velika-gorica', label: 'Велика Гориця' },
  { id: 'samobor', label: 'Самобор' },
  { id: 'zapresic', label: 'Запрешич' },
  { id: 'sveta-nedelja', label: 'Свєта Неделя' },
  { id: 'dugo-selo', label: 'Дуго Село' },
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
