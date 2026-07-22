/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroBannerParser from './parsers/hero-banner.js';
import cardsArticlesParser from './parsers/cards-articles.js';
import heroTeaserParser from './parsers/hero-teaser.js';
import columnsFeatureParser from './parsers/columns-feature.js';

// TRANSFORMER IMPORTS
import cleanupTransformer from './transformers/temasek-cleanup.js';
import sectionsTransformer from './transformers/temasek-sections.js';

// PARSER REGISTRY
const parsers = {
  'hero-banner': heroBannerParser,
  'cards-articles': cardsArticlesParser,
  'hero-teaser': heroTeaserParser,
  'columns-feature': columnsFeatureParser,
};

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'Temasek corporate homepage: animated hero banner, latest stories/news carousel, feature teasers (sustainability, portfolio evolution, community), header alert, navigation header and site footer.',
  urls: [
    'https://www.temasek.com.sg/en/index',
  ],
  blocks: [
    {
      name: 'hero-banner',
      instances: [
        'body > div.page > div.html.parbase > section.animated-hero-banner',
        'section.animated-hero-banner',
      ],
    },
    {
      name: 'cards-articles',
      instances: [
        'body > div.page > div.stories-carousel.articles-carousel.parbase',
        '.stories-carousel.articles-carousel',
      ],
    },
    {
      name: 'hero-teaser',
      instances: [
        'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(1)',
        'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(4)',
        'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(6)',
      ],
    },
    {
      name: 'columns-feature',
      instances: [
        'body > div.page > div.par.parsys > div.fullwidth_shade_wrapper',
        '.fullwidth_shade_wrapper',
      ],
    },
  ],
  sections: [
    {
      id: 'section-1', name: 'Animated Hero Banner', selector: 'body > div.page > div.html.parbase', style: null, blocks: ['hero-banner'], defaultContent: [],
    },
    {
      id: 'section-2', name: 'Latest Stories and News', selector: 'body > div.page > div.stories-carousel.articles-carousel.parbase', style: null, blocks: ['cards-articles'], defaultContent: ['h2'],
    },
    {
      id: 'section-3', name: 'Sustainability Feature Teaser', selector: 'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(1)', style: null, blocks: ['hero-teaser'], defaultContent: [],
    },
    {
      id: 'section-4', name: 'Positioning Ourselves', selector: 'body > div.page > div.par.parsys > div.fullwidth_shade_wrapper', style: null, blocks: ['columns-feature'], defaultContent: [],
    },
    {
      id: 'section-5', name: 'A Journey of Growth', selector: 'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(4)', style: null, blocks: ['hero-teaser'], defaultContent: [],
    },
    {
      id: 'section-7', name: 'Making a Difference', selector: 'body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(6)', style: null, blocks: ['hero-teaser'], defaultContent: [],
    },
  ],
};

// TRANSFORMER REGISTRY - cleanup runs first, sections after (only if 2+ sections)
const transformers = [
  cleanupTransformer,
  ...(PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [sectionsTransformer] : []),
];

/**
 * Execute all page transformers for a specific hook
 */
function executeTransformers(hookName, element, payload) {
  const enhancedPayload = {
    ...payload,
    template: PAGE_TEMPLATE,
  };

  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

/**
 * Find all blocks on the page based on the embedded template configuration
 */
function findBlocksOnPage(document, template) {
  const pageBlocks = [];
  const seen = new Set();

  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
      }
      elements.forEach((element) => {
        if (seen.has(element)) return; // avoid duplicate matches across fallback selectors
        seen.add(element);
        pageBlocks.push({
          name: blockDef.name,
          selector,
          element,
          section: blockDef.section || null,
        });
      });
    });
  });

  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

export default {
  transform: (payload) => {
    const {
      document, url, html, params,
    } = payload;

    const main = document.body;

    // 1. beforeTransform (initial cleanup)
    executeTransformers('beforeTransform', main, payload);

    // 2. Find blocks
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    // 3. Parse each block
    pageBlocks.forEach((block) => {
      if (!block.element.parentNode) return; // Already replaced by earlier parser
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      } else {
        console.warn(`No parser found for block: ${block.name}`);
      }
    });

    // 4. afterTransform (final cleanup + section breaks)
    executeTransformers('afterTransform', main, payload);

    // 5. WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // 6. Generate sanitized path
    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, ''),
    );

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
