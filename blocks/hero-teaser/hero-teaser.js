/**
 * loads and decorates the hero-teaser block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  // Row 1 = image cell, Row 2 = content cell
  const rows = [...block.children];
  const imageRow = rows[0];
  const contentRow = rows[1];

  if (imageRow) imageRow.classList.add('hero-teaser-image');
  if (contentRow) contentRow.classList.add('hero-teaser-content');

  // Mark blocks with no image so text falls back to dark on light background.
  if (!block.querySelector(':scope > div:first-child picture')) {
    block.classList.add('no-image');
  }

  // Detect a content-alignment variant.
  // Source uses three treatments across the homepage teasers:
  //   1st -> content-left, 2nd -> content-bottom (full height), 3rd -> content-right.
  // Only apply a positional variant if the author has not already set one.
  const explicitVariant = ['content-left', 'content-right', 'content-bottom']
    .some((v) => block.classList.contains(v));

  if (!explicitVariant) {
    const teasers = [...document.querySelectorAll('.hero-teaser')];
    const index = teasers.indexOf(block);
    const variants = ['content-left', 'content-bottom', 'content-right'];
    block.classList.add(variants[index % variants.length]);
  }
}
