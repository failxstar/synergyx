import { track } from '@vercel/analytics';

const ANALYTICS_HOSTS = new Set(['insyraa.com', 'www.insyraa.com']);

export function isAnalyticsHost() {
  return typeof window !== 'undefined' && ANALYTICS_HOSTS.has(window.location.hostname);
}

export function trackEnquirySubmitted(service: string) {
  if (!isAnalyticsHost()) return;
  track('enquiry_submitted', { service });
}
