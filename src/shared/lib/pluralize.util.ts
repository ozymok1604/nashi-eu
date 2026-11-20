/** Ukrainian plural forms: [one, few, many], e.g. ['відгук', 'відгуки', 'відгуків']. */
export type PluralForms = readonly [one: string, few: string, many: string];

export const pluralizeUk = (count: number, forms: PluralForms): string => {
  const lastTwo = Math.abs(count) % 100;
  const last = lastTwo % 10;

  if (lastTwo > 10 && lastTwo < 20) {
    return forms[2];
  }
  if (last === 1) {
    return forms[0];
  }
  if (last >= 2 && last <= 4) {
    return forms[1];
  }
  return forms[2];
};
