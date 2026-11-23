import type { CategoryId } from '@entities/category';
import type { LocationId } from '@entities/location';

/** A static search landing page: all providers of a town, of a category, or of a category in a town. */
export type LandingPage =
  | { kind: 'city'; cityId: LocationId }
  | { kind: 'category'; categoryId: CategoryId }
  | { kind: 'cityCategory'; cityId: LocationId; categoryId: CategoryId };

/** Texts of a landing page, built from its providers. */
export type LandingContent = {
  /** Document title without the site name */
  title: string;
  /** Visible h1 */
  heading: string;
  /** Lead paragraph under the heading */
  intro: string;
  /** Meta description */
  description: string;
  /** Short name for breadcrumbs and link lists, e.g. "Спліт" or "Краса" */
  shortLabel: string;
};

export type LandingLink = {
  href: string;
  label: string;
};
