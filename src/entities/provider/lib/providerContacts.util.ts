import { getInstagramUrl, getPhoneUrl, getTelegramUrl, getWebsiteUrl, getWhatsappUrl } from '@shared/lib';
import type { IconName } from '@shared/ui';

import type { Provider } from '../model/provider.types';

export type ProviderContactLink = {
  key: keyof Provider['contacts'];
  label: string;
  href: string;
  icon: IconName;
  /** Opens in a new tab. tel: links are handed to the dialer instead. */
  external: boolean;
};

/** Contact links in priority order (most convenient first). */
export const getProviderContactLinks = ({ contacts }: Provider): ProviderContactLink[] => {
  const links: ProviderContactLink[] = [];

  if (contacts.telegram) {
    links.push({ key: 'telegram', label: 'Telegram', href: getTelegramUrl(contacts.telegram), icon: 'telegram', external: true });
  }
  if (contacts.whatsapp) {
    links.push({ key: 'whatsapp', label: 'WhatsApp', href: getWhatsappUrl(contacts.whatsapp), icon: 'whatsapp', external: true });
  }
  if (contacts.phone) {
    links.push({ key: 'phone', label: 'Подзвонити', href: getPhoneUrl(contacts.phone), icon: 'phone', external: false });
  }
  if (contacts.instagram) {
    links.push({ key: 'instagram', label: 'Instagram', href: getInstagramUrl(contacts.instagram), icon: 'instagram', external: true });
  }
  if (contacts.website) {
    links.push({ key: 'website', label: 'Сайт', href: getWebsiteUrl(contacts.website), icon: 'globe', external: true });
  }

  return links;
};
