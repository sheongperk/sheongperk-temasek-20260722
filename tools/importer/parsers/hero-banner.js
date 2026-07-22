/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-banner. Base block: hero.
 * Source: https://www.temasek.com.sg/en/index
 * Generated for Temasek homepage migration.
 *
 * Library convention (hero): 1 column, 3 rows.
 *  - Row 1: block name
 *  - Row 2: background image (optional, single cell)
 *  - Row 3: single cell with Title (heading), Subheading, Call-to-Action
 *
 * Source structure:
 *  <section class="animated-hero-banner">
 *    <div class="background-image"><img class="desktop-visible"></div>
 *    <div class="hero-content">
 *      <div class="subtitle">Temasek Review 2026</div>
 *      <h1 class="title"><span class="line1">…</span><span class="line2">…</span></h1>
 *      <a href="…" class="cta">EXPLORE OUR YEAR IN REVIEW</a>
 *    </div>
 *    <div class="circles">…decorative pods…</div>  (ignored — animated decoration)
 *  </section>
 */
export default function parse(element, { document }) {
  // Background image — prefer desktop asset, fall back to any image in the background container.
  const bgImage = element.querySelector(
    '.background-image img, [class*="background-image"] img, [class*="hero-bg"]',
  );

  // Eyebrow / subtitle text ("Temasek Review 2026").
  const subtitle = element.querySelector('.subtitle, [class*="subtitle"], [class*="eyebrow"]');

  // Two-line headline. Prefer a real heading element; avoid matching `.subtitle`
  // (which would be caught by a loose [class*="title"] since it contains "title").
  const title = element.querySelector('h1, h2, h1.title, h2.title');

  // Single external CTA link.
  const cta = element.querySelector('.hero-content a.cta, .hero-content a, a.cta');

  // Empty-block guard.
  if (!title && !subtitle && !cta && !bgImage) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];

  // Row 2: background image (optional).
  if (bgImage) cells.push([bgImage]);

  // Row 3: content cell (subtitle + title + CTA), preserving source order.
  const contentCell = [];
  if (subtitle) contentCell.push(subtitle);
  if (title) contentCell.push(title);
  if (cta) contentCell.push(cta);
  cells.push([contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-banner', cells });
  element.replaceWith(block);
}
