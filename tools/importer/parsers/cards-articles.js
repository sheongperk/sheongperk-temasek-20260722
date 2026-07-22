/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-articles. Base block: cards.
 * Source: https://www.temasek.com.sg/en/index
 * Generated for Temasek homepage migration.
 *
 * Library convention (cards): 2 columns, multiple rows.
 *  - Row 1: block name.
 *  - Each subsequent row = one card:
 *      cell 1: Image (mandatory)
 *      cell 2: Text — Title (heading), optional Description, optional CTA.
 *
 * Source structure (articles carousel):
 *  .articles-carousel-card
 *    .articles-carousel-card-thumbnail > a > div.articles-carousel-card-img[style="background-image:url(...)"]
 *    .articles-carousel-card-body > h3 > a (linked title)
 *    .articles-carousel-card-footer > p (category - date)
 *
 * Notes:
 *  - The section <h2> "Latest stories and news", the category <select> and the
 *    "View All" link are dynamic controls / default content — NOT part of the block.
 *  - The carousel is a slick slider that clones slides (`.slick-cloned`,
 *    duplicate data-slick-index). We de-duplicate to the real cards only.
 *  - The thumbnail is a CSS background-image on a <div>; convert it to a real <img>.
 */
export default function parse(element, { document }) {
  // Collect card elements, excluding slick-cloned duplicates.
  let cards = Array.from(
    element.querySelectorAll('.articles-carousel-card, [class*="articles-carousel-card"][class*="card-category"]'),
  ).filter((card) => !card.classList.contains('slick-cloned'));

  // Fallback: if class-based filtering yields nothing, take any card-like nodes.
  if (cards.length === 0) {
    cards = Array.from(element.querySelectorAll('[class*="carousel-card"]:not([class*="card-img"]):not([class*="card-body"]):not([class*="card-footer"]):not([class*="thumbnail"])'));
  }

  // De-duplicate by the card's title link href (slick may leave duplicates).
  const seen = new Set();
  const cells = [];

  cards.forEach((card) => {
    const titleLink = card.querySelector('.articles-carousel-card-body h3 a, h3 a, .articles-carousel-card-body a');
    const href = titleLink ? titleLink.getAttribute('href') : null;
    // Skip cards without a title link or already-seen hrefs (clones).
    if (!titleLink) return;
    if (href && seen.has(href)) return;
    if (href) seen.add(href);

    // --- Cell 1: image ---
    // Thumbnail is a background-image on a div; turn it into a real <img>.
    let imgCell = '';
    const imgDiv = card.querySelector('.articles-carousel-card-img, [class*="card-img"]');
    const existingImg = card.querySelector('.articles-carousel-card-thumbnail img, img');
    if (existingImg) {
      imgCell = existingImg;
    } else if (imgDiv) {
      const style = imgDiv.getAttribute('style') || '';
      const match = style.match(/url\((['"]?)(.*?)\1\)/i);
      if (match && match[2]) {
        const img = document.createElement('img');
        img.src = match[2];
        const alt = (titleLink && titleLink.textContent.trim()) || '';
        img.alt = alt;
        imgCell = img;
      }
    }

    // --- Cell 2: text content (title link + footer line) ---
    const textCell = [];
    const heading = card.querySelector('.articles-carousel-card-body h3, h3');
    if (heading) {
      textCell.push(heading);
    } else if (titleLink) {
      textCell.push(titleLink);
    }
    const footer = card.querySelector('.articles-carousel-card-footer p, .articles-carousel-card-footer, footer p');
    if (footer) textCell.push(footer);

    // Only emit a row if there is at least some text content.
    if (textCell.length > 0) {
      cells.push([imgCell, textCell]);
    }
  });

  // Empty-block guard: no valid cards.
  if (cells.length === 0) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-articles', cells });
  element.replaceWith(block);
}
