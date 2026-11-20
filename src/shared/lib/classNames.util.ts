type ClassValue = string | false | null | undefined;

/** Joins truthy class names. */
export const cn = (...values: ClassValue[]): string => values.filter(Boolean).join(' ');
