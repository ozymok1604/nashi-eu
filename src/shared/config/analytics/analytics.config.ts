// Analytics event names (Umami). Only anonymous events are sent: which button was clicked
// on which provider — never anything about the visitor.
export const ANALYTICS_EVENT = {
  /** Contact button on a provider card/page. Data: provider id, contact type, place. */
  contactClick: 'contact-click',
  /** "Поділитися" on a provider page. Data: provider id. */
  shareClick: 'share-click',
  /** Header "Додати послугу" button. */
  addServiceClick: 'add-service-click',
  /** "Написати в Telegram" in the join banner. */
  joinTelegramClick: 'join-telegram-click',
  /** Telegram link in the footer. */
  footerTelegramClick: 'footer-telegram-click',
} as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENT)[keyof typeof ANALYTICS_EVENT];
