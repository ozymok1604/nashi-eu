import { categories, getCategory } from '@entities/category';
import type { CategoryId } from '@entities/category';
import { getLocationLabel, getLocationLabelIn, locations } from '@entities/location';
import type { LocationId } from '@entities/location';
import { providers } from '@entities/provider';
import type { Provider } from '@entities/provider';
import { pluralizeUk } from '@shared/lib';

import type { LandingContent, LandingLink, LandingPage } from '../model/landing.types';
import {
  buildLandingPages,
  getCategoryPath,
  getCityCategoryPath,
  getCityPath,
  getLandingPath,
  getLandingProviders,
  getProvidersCategories,
  getProvidersServices,
  getProvidersTowns,
} from './landingPages.util';

const TOWN_ORDER = locations.map((location) => location.id);
const CATEGORY_ORDER = categories.map((category) => category.id);
/** How many service tags go into the meta description. */
const DESCRIPTION_SERVICES = 6;

/** All landing pages of the catalog, computed once at build time. */
export const landingPages: readonly LandingPage[] = buildLandingPages(providers, TOWN_ORDER, CATEGORY_ORDER);

const landingPaths = new Set(landingPages.map(getLandingPath));

export const hasLandingPage = (page: LandingPage): boolean => landingPaths.has(getLandingPath(page));

export const getPageProviders = (page: LandingPage): Provider[] => getLandingProviders(providers, page);

const lowerFirst = (text: string): string => text.charAt(0).toLocaleLowerCase('uk') + text.slice(1);

const countServices = (count: number): string =>
  `${count} ${pluralizeUk(count, ['послуга', 'послуги', 'послуг'])}`;

/** "<lead>: <topics>. Контакти…"; topics default to the most common service tags. */
const buildDescription = (lead: string, list: readonly Provider[], topics?: readonly string[]): string => {
  const items = (topics ?? getProvidersServices(list)).slice(0, DESCRIPTION_SERVICES);
  const itemsText = items.length > 0 ? `: ${items.join(', ')}` : '';
  return `${lead}${itemsText}. Контакти, ціни та фото — пишіть напряму українською.`;
};

export const getLandingContent = (page: LandingPage): LandingContent => {
  const list = getPageProviders(page);
  const count = countServices(list.length);

  switch (page.kind) {
    case 'city': {
      const town = getLocationLabel(page.cityId);
      const townIn = getLocationLabelIn(page.cityId);
      const topics = getProvidersCategories(list, CATEGORY_ORDER)
        .filter((categoryId) => categoryId !== 'other')
        .map((categoryId) => lowerFirst(getCategory(categoryId).label));
      const heading = `Послуги від українців ${townIn}`;
      return {
        title: heading,
        heading,
        intro: `${count} від українців, які працюють ${townIn}${topics.length ? `: ${topics.join(', ')}` : ''}.`,
        // A town mixes many categories, so they describe it better than individual service tags.
        description: buildDescription(`${count} від українців ${townIn}`, list, topics),
        shortLabel: town,
      };
    }
    case 'category': {
      const category = getCategory(page.categoryId).label;
      const towns = getProvidersTowns(list, TOWN_ORDER).map(getLocationLabel);
      const heading = `${category} — послуги від українців у Хорватії`;
      return {
        title: heading,
        heading,
        intro: `${count} від українців у категорії «${lowerFirst(category)}». Міста: ${towns.join(', ')}.`,
        description: buildDescription(`${category} від українців у Хорватії`, list),
        shortLabel: category,
      };
    }
    case 'cityCategory': {
      const category = getCategory(page.categoryId).label;
      const townIn = getLocationLabelIn(page.cityId);
      const heading = `${category} ${townIn} — послуги від українців`;
      return {
        title: heading,
        heading,
        intro: `${count} від українців ${townIn} у категорії «${lowerFirst(category)}».`,
        description: buildDescription(`${category} ${townIn} від українців`, list),
        shortLabel: category,
      };
    }
  }
};

/** Path from the home page to this page, the page itself last. */
export const getLandingBreadcrumbs = (page: LandingPage): LandingLink[] => {
  switch (page.kind) {
    case 'city':
      return [{ href: getCityPath(page.cityId), label: getLocationLabel(page.cityId) }];
    case 'category':
      return [{ href: getCategoryPath(page.categoryId), label: getCategory(page.categoryId).label }];
    case 'cityCategory':
      return [
        { href: getCityPath(page.cityId), label: getLocationLabel(page.cityId) },
        { href: getCityCategoryPath(page.cityId, page.categoryId), label: getCategory(page.categoryId).label },
      ];
  }
};

export type LandingLinkGroup = {
  title: string;
  links: LandingLink[];
};

const cityLink = (cityId: LocationId): LandingLink => ({ href: getCityPath(cityId), label: getLocationLabel(cityId) });
const categoryLink = (categoryId: CategoryId): LandingLink => ({
  href: getCategoryPath(categoryId),
  label: getCategory(categoryId).label,
});

/** Links to neighbouring landing pages (internal links help both visitors and search engines). */
export const getRelatedLandingLinks = (page: LandingPage): LandingLinkGroup[] => {
  const cityPages = landingPages.filter((p) => p.kind === 'city');
  const categoryPages = landingPages.filter((p) => p.kind === 'category');
  const cityCategoryPages = landingPages.filter((p) => p.kind === 'cityCategory');

  const groups: LandingLinkGroup[] = [];
  switch (page.kind) {
    case 'city':
      groups.push({
        title: `Категорії ${getLocationLabelIn(page.cityId)}`,
        links: cityCategoryPages
          .filter((p) => p.cityId === page.cityId)
          .map((p) => ({ href: getLandingPath(p), label: getCategory(p.categoryId).label })),
      });
      groups.push({
        title: 'Інші міста',
        links: cityPages.filter((p) => p.cityId !== page.cityId).map((p) => cityLink(p.cityId)),
      });
      break;
    case 'category':
      groups.push({
        title: `${getCategory(page.categoryId).label} у містах`,
        links: cityCategoryPages
          .filter((p) => p.categoryId === page.categoryId)
          .map((p) => ({ href: getLandingPath(p), label: getLocationLabel(p.cityId) })),
      });
      groups.push({
        title: 'Інші категорії',
        links: categoryPages.filter((p) => p.categoryId !== page.categoryId).map((p) => categoryLink(p.categoryId)),
      });
      break;
    case 'cityCategory':
      groups.push({
        title: 'Дивіться також',
        links: [
          { href: getCityPath(page.cityId), label: `Усі послуги ${getLocationLabelIn(page.cityId)}` },
          ...(hasLandingPage({ kind: 'category', categoryId: page.categoryId })
            ? [{ href: getCategoryPath(page.categoryId), label: `${getCategory(page.categoryId).label} у всій Хорватії` }]
            : []),
        ],
      });
      break;
  }
  return groups.filter((group) => group.links.length > 0);
};

/** Town and category pages for site-wide navigation (footer). */
export const getLandingNavigation = (): LandingLinkGroup[] => [
  {
    title: 'Міста',
    links: landingPages.flatMap((p) => (p.kind === 'city' ? [cityLink(p.cityId)] : [])),
  },
  {
    title: 'Категорії',
    links: landingPages.flatMap((p) => (p.kind === 'category' ? [categoryLink(p.categoryId)] : [])),
  },
];
