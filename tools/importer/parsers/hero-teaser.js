/* eslint-disable */
/* global WebImporter */
/**
 * Parser for hero-teaser. Base block: hero.
 * Source: https://www.temasek.com.sg/en/index
 * Generated for Temasek homepage migration.
 *
 * Library convention (hero): 1 column, 3 rows.
 *  - Row 1: block name.
 *  - Row 2: Background Image (optional, single cell).
 *  - Row 3: single cell with Title (heading), Subheading (text), Call-to-Action (link).
 *
 * Source structure (feature teaser):
 *  <div class="teaser parbase section">
 *    <div class="teaser-wrapper ..." style="background-image:url(...)">
 *      <div class="teaser-wrapper-content">
 *        <a href="/en/...">                         (whole teaser is one link)
 *          <div class="teaser-image-wrapper"><img class="teaser-image"></div>
 *          <h2 class="teaser-title">…</h2>
 *          <p>…</p>
 *          <span class="teaser-call-wrapper"><span class="teaser-call">CTA TEXT</span>…</span>
 *        </a>
 *      </div>
 *    </div>
 *  </div>
 *
 * Notes:
 *  - Full-bleed background is a CSS background-image on `.teaser-wrapper`; there is
 *    also an inner <img class="teaser-image">. Prefer the real <img>; fall back to
 *    building an <img> from the background-image URL.
 *  - The CTA is the wrapping <a> (href) + the `.teaser-call` label. We build a clean
 *    anchor so the link text and href are preserved.
 */
export default function parse(element, { document }) {
  const wrapper = element.querySelector('.teaser-wrapper, [class*="teaser-wrapper"]') || element;
  const link = element.querySelector('.teaser-wrapper-content a, a');

  // --- Background image ---
  let bgImage = element.querySelector('img.teaser-image, .teaser-image-wrapper img, img');
  if (!bgImage) {
    const style = (wrapper.getAttribute('style') || '')
      + ' ' + (element.getAttribute('style') || '');
    const match = style.match(/background-image\s*:\s*url\((['"]?)(.*?)\1\)/i);
    if (match && match[2]) {
      const img = document.createElement('img');
      img.src = match[2];
      img.alt = '';
      bgImage = img;
    }
  }

  // --- Heading / description ---
  const heading = element.querySelector('h2.teaser-title, h1, h2, h3, [class*="teaser-title"]');
  const description = element.querySelector('.teaser-wrapper-content p, p');

  // --- CTA: build a real anchor from the wrapping link + call label ---
  let cta = null;
  const callLabel = element.querySelector('.teaser-call, [class*="teaser-call"]:not([class*="wrapper"])');
  if (link) {
    const href = link.getAttribute('href');
    const label = callLabel ? callLabel.textContent.trim()
      : (link.getAttribute('aria-label') || link.textContent.trim());
    if (href && label) {
      cta = document.createElement('a');
      cta.href = href;
      cta.textContent = label;
    }
  }

  // Empty-block guard.
  if (!heading && !description && !cta && !bgImage) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const cells = [];

  // Row 2: background image (optional).
  if (bgImage) cells.push([bgImage]);

  // Row 3: content cell (heading + description + CTA).
  const contentCell = [];
  if (heading) contentCell.push(heading);
  if (description) contentCell.push(description);
  if (cta) contentCell.push(cta);
  cells.push([contentCell]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-teaser', cells });
  element.replaceWith(block);
}
