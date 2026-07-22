import { getMetadata, decorateIcons } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

/**
 * Converts :icon-name: text tokens into icon spans so the local dev
 * environment matches the aem.live pipeline's icon handling.
 * @param {Element} container The element whose text nodes to scan
 */
function replaceIconTokens(container) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    if (/:[a-z0-9-]+:/i.test(walker.currentNode.nodeValue)) textNodes.push(walker.currentNode);
  }
  textNodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    const parts = node.nodeValue.split(/(:[a-z0-9-]+:)/i);
    parts.forEach((part) => {
      const match = part.match(/^:([a-z0-9-]+):$/i);
      if (match) {
        const span = document.createElement('span');
        span.className = `icon icon-${match[1]}`;
        frag.append(span);
      } else if (part) {
        frag.append(document.createTextNode(part));
      }
    });
    node.replaceWith(frag);
  });
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  // load footer as fragment
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/content/footer';
  const fragment = await loadFragment(footerPath);

  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  while (fragment.firstElementChild) footer.append(fragment.firstElementChild);

  replaceIconTokens(footer);
  decorateIcons(footer);

  block.append(footer);
}
