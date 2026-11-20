// Remembers that the user opened a page from the catalog, so "back" can return to the
// exact filtered list and scroll position (history back) instead of a fresh catalog.
const STORAGE_KEY = 'nashi-eu:return-target';

const normalizePath = (path: string): string => path.replace(/\/+$/, '') || '/';

export const rememberReturnTarget = (targetPath: string): void => {
  try {
    sessionStorage.setItem(STORAGE_KEY, normalizePath(targetPath));
  } catch {
    // Storage can be unavailable (privacy mode); the back link then falls back to a normal link.
  }
};

export const isReturnTarget = (currentPath: string): boolean => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === normalizePath(currentPath);
  } catch {
    return false;
  }
};
