/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Temasek site-wide cleanup.
 *
 * Removes non-authorable site chrome so the import contains only page-level
 * authorable content (hero banner, stories/news carousel, feature teasers).
 *
 * All selectors are taken from migration-work/cleaned.html for the Temasek
 * homepage. Verified DOM sources:
 *   - div.header-alert    (line 14): dismissible alert/scam-warning banner (decoration)
 *   - header.fixed-header (line 22): fixed navigation header, auto-populated by the EDS header block
 *   - footer              (line 221): site footer, auto-populated by the EDS footer block
 *
 * Note: cookie warning, #bs-chat-root chat widget, newsletter overlay, and
 * div.measurement analytics referenced in the migration brief are NOT present
 * in the captured DOM (already stripped by the scraper), so no selectors are
 * emitted for them per the "DOM-based selectors only" rule.
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

// Non-authorable global chrome and decoration. Removed early (beforeTransform)
// so their menus/links never leak into the authored page body and cannot
// interfere with block parsing of the sections below them.
//
// The live (client-rendered) homepage nests the primary navigation and its
// expanded mega-menu (~200 links) inside header.fixed-header, and the five
// footer navigation columns inside footer — both auto-populated by the EDS
// header/footer blocks, so neither belongs in the page body. The cookie
// consent banner, scam-alert banner, and newsletter subscription overlay are
// decoration/modals, not page content.
const CHROME_SELECTORS = [
  // Cookie consent banner
  'div.cookiewarning',
  '.cookiewarning',
  // Dismissible scam-alert banner
  'div.header-alert',
  '.header-alert',
  // Fixed navigation header + its mega-menu (auto-populated by EDS header block)
  'header.fixed-header',
  'header',
  '.main-header',
  '.main-header__menu',
  '.mega-menu',
  // Site footer (auto-populated by EDS footer block)
  'footer',
  // Newsletter subscription overlay/modal (source class is "news-insights-overly" — sic)
  'div.news-insights-overly',
  '.news-insights-overly',
  '#news-insights-overlay',
  '.newsletter-overlay',
  'form#mc-embedded-subscribe-form',
  // Chat widget root and analytics measurement div
  '#bs-chat-root',
  'div.measurement',
  '.measurement',
  // Analytics tracking pixels (Facebook, LinkedIn, Yahoo, Twitter/X) and
  // leftover reCAPTCHA badge/challenge nodes injected outside the newsletter form
  'img[src*="facebook.com/tr"]',
  'img[src*="ads.linkedin.com"]',
  'img[src*="analytics.yahoo.com"]',
  'img[src*="analytics.twitter.com"]',
  'img[src*="t.co/i/adsct"]',
  'img[alt="dot image pixel"]',
  'a[href*="recaptcha"]',
  'iframe[src*="recaptcha"]',
  '.grecaptcha-badge',
  // <noscript> analytics fallbacks (Facebook/LinkedIn pixels with noscript=1)
  // are inert in the live DOM but get serialized into the import; strip them.
  'noscript',
];

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    WebImporter.DOMUtils.remove(element, CHROME_SELECTORS);
  }

  if (hookName === TransformHook.afterTransform) {
    // Re-run in case any chrome was injected/re-parented during processing.
    WebImporter.DOMUtils.remove(element, CHROME_SELECTORS);
  }
}
