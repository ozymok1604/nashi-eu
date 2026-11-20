const stripAt = (value: string): string => value.trim().replace(/^@/, '');

export const getTelegramUrl = (username: string): string =>
  `https://t.me/${encodeURIComponent(stripAt(username))}`;

export const getWhatsappUrl = (phone: string): string => `https://wa.me/${phone.replace(/\D/g, '')}`;

export const getPhoneUrl = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** Accepts a username ("name", "@name") or a profile link ("https://www.instagram.com/name?utm=..."). */
export const getInstagramUrl = (value: string): string => {
  const trimmed = stripAt(value);
  const fromLink = /^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^/?#]+)/i.exec(trimmed);
  const username = fromLink?.[1] ?? trimmed;
  return `https://www.instagram.com/${encodeURIComponent(username)}/`;
};

/** Only http(s) links are allowed; bare domains get https://. */
export const getWebsiteUrl = (url: string): string => {
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};
