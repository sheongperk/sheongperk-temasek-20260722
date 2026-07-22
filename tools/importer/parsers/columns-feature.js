/* eslint-disable */
/* global WebImporter */
/**
 * Parser for columns-feature. Base block: columns.
 * Source: https://www.temasek.com.sg/en/index
 * Generated for Temasek homepage migration.
 *
 * Library convention (columns): multiple columns/rows.
 *  - Row 1: block name.
 *  - Row 2+: one cell per column. Column count derived from the visual grouping.
 *  This variant is a 2-column feature: left = text, right = image.
 *
 * Source structure:
 *  <div class="fullwidth_shade_wrapper">
 *    <div class="... column_2_1-2">
 *      <div class="... column_2_1-2-c0">                 (left column)
 *        <div class="teaser ...">
 *          <a href="/en/...">
 *            <h2 class="teaser-title">…</h2>
 *            <p>…</p>
 *            <span class="teaser-call-wrapper"><span class="teaser-call">Find Out More</span></span>
 *          </a>
 *        </div>
 *      </div>
 *      <div class="... column_2_1-2-c1">                 (right column)
 *        <div class="image ...">
 *          <figure><img class="cq-dd-image"></figure>
 *        </div>
 *      </div>
 *    </div>
 *  </div>
 *
 * Notes:
 *  - Left column text lives inside a wrapping <a>; the CTA is that link plus the
 *    `.teaser-call` label. We build a clean anchor so link text and href survive.
 *  - Right column is a single image.
 */
export default function parse(element, { document }) {
  // --- Left column: heading + description + CTA ---
  const heading = element.querySelector('h2.teaser-title, h1, h2, h3, [class*="teaser-title"]');
  const description = element.querySelector('.teaser-wrapper-content p, .teaser p, p');

  let cta = null;
  const link = element.querySelector('.teaser-wrapper-content a, .teaser a');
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

  const leftCell = [];
  if (heading) leftCell.push(heading);
  if (description) leftCell.push(description);
  if (cta) leftCell.push(cta);

  // --- Right column: image ---
  // Prefer the image inside the dedicated image column / figure; fall back to any
  // image that is not the teaser's inline image.
  const rightImage = element.querySelector(
    '.image figure img, .image img, figure img, img.cq-dd-image',
  );

  // Empty-block guard.
  if (leftCell.length === 0 && !rightImage) {
    element.replaceWith(...element.childNodes);
    return;
  }

  // Build a 2-column row. Pad any missing side with an empty cell so the row keeps
  // its column count.
  const cells = [];
  cells.push([leftCell.length ? leftCell : '', rightImage || '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-feature', cells });
  element.replaceWith(block);
}
