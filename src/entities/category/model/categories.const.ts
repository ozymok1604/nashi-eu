import type { Category } from './category.types';

// Display order of category chips.
export const categories: readonly Category[] = [
  { id: 'beauty', label: 'Краса', icon: 'beauty' },
  { id: 'health', label: 'Здоров’я і масаж', icon: 'health' },
  { id: 'repair', label: 'Ремонт і будівництво', icon: 'repair' },
  { id: 'auto', label: 'Авто', icon: 'auto' },
  { id: 'kids', label: 'Діти і навчання', icon: 'kids' },
  { id: 'documents', label: 'Переклад і документи', icon: 'documents' },
  { id: 'delivery', label: 'Перевезення і посилки', icon: 'delivery' },
  { id: 'food', label: 'Їжа і випічка', icon: 'food' },
  { id: 'media', label: 'Фото і відео', icon: 'media' },
  { id: 'pets', label: 'Тварини', icon: 'pets' },
  { id: 'cleaning', label: 'Прибирання', icon: 'cleaning' },
  { id: 'events', label: 'Event-послуги', icon: 'events' },
  { id: 'other', label: 'Інше', icon: 'other' },
];
