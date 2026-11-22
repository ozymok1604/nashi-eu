import type { AnalyticsEvent } from '../config/analytics/analytics.config';

type AnalyticsAttributes = { 'data-umami-event': AnalyticsEvent } & Record<`data-umami-event-${string}`, string>;

/**
 * Data attributes that make Umami record a click on the element, e.g.
 * `<a {...analyticsAttributes('contact-click', { provider: 'id', type: 'telegram' })}>`.
 * No JS handler is needed — the Umami script listens for clicks on these attributes.
 */
export const analyticsAttributes = (
  event: AnalyticsEvent,
  data: Record<string, string> = {},
): AnalyticsAttributes => {
  const attributes: AnalyticsAttributes = { 'data-umami-event': event };
  for (const [key, value] of Object.entries(data)) {
    attributes[`data-umami-event-${key}`] = value;
  }
  return attributes;
};
