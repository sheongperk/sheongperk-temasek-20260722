/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Temasek section handling.
 *
 * Inserts section breaks (<hr>) between authorable sections and adds
 * Section Metadata blocks for sections that declare a `style`.
 *
 * Section definitions come from payload.template.sections (page-templates.json,
 * homepage template — 6 sections). Section selectors are DOM-verified against
 * migration-work/cleaned.html:
 *   - body > div.page > div.html.parbase                                   (hero banner, line 41)
 *   - body > div.page > div.stories-carousel.articles-carousel.parbase     (stories carousel, line 64)
 *   - body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(1) (sustainability teaser, line 146)
 *   - body > div.page > div.par.parsys > div:nth-of-type(3)                (positioning columns, line 160)
 *   - body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(4) (journey teaser, line 186)
 *   - body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(6) (making-a-difference teaser, line 205)
 *
 * Runs in afterTransform only (block parsers run between the hooks).
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName !== TransformHook.afterTransform) return;

  const template = payload && payload.template;
  const sections = template && Array.isArray(template.sections) ? template.sections : [];
  if (sections.length < 2) return;

  const doc = element.ownerDocument;

  // Process sections in reverse order so inserted nodes don't shift the
  // positions of sections we haven't handled yet.
  for (let i = sections.length - 1; i >= 0; i -= 1) {
    const section = sections[i];
    if (!section || !section.selector) continue;

    const sectionEl = element.querySelector(section.selector);
    if (!sectionEl) continue;

    // Section Metadata block for sections that declare a style.
    if (section.style) {
      const meta = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      sectionEl.after(meta);
    }

    // Insert a section break before every section except the first.
    if (i > 0) {
      sectionEl.before(doc.createElement('hr'));
    }
  }
}
