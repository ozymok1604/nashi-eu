import type { IconName } from '@shared/ui';

export type CategoryId =
  | 'beauty'
  | 'health'
  | 'repair'
  | 'auto'
  | 'kids'
  | 'documents'
  | 'delivery'
  | 'food'
  | 'media'
  | 'pets'
  | 'cleaning'
  | 'events'
  | 'other';

export type Category = {
  id: CategoryId;
  label: string;
  icon: IconName;
};
