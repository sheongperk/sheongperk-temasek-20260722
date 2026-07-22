/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/hero-banner.js
  function parse(element, { document }) {
    const bgImage = element.querySelector(
      '.background-image img, [class*="background-image"] img, [class*="hero-bg"]'
    );
    const subtitle = element.querySelector('.subtitle, [class*="subtitle"], [class*="eyebrow"]');
    const title = element.querySelector("h1, h2, h1.title, h2.title");
    const cta = element.querySelector(".hero-content a.cta, .hero-content a, a.cta");
    if (!title && !subtitle && !cta && !bgImage) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const cells = [];
    if (bgImage) cells.push([bgImage]);
    const contentCell = [];
    if (subtitle) contentCell.push(subtitle);
    if (title) contentCell.push(title);
    if (cta) contentCell.push(cta);
    cells.push([contentCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-articles.js
  function parse2(element, { document }) {
    let cards = Array.from(
      element.querySelectorAll('.articles-carousel-card, [class*="articles-carousel-card"][class*="card-category"]')
    ).filter((card) => !card.classList.contains("slick-cloned"));
    if (cards.length === 0) {
      cards = Array.from(element.querySelectorAll('[class*="carousel-card"]:not([class*="card-img"]):not([class*="card-body"]):not([class*="card-footer"]):not([class*="thumbnail"])'));
    }
    const seen = /* @__PURE__ */ new Set();
    const cells = [];
    cards.forEach((card) => {
      const titleLink = card.querySelector(".articles-carousel-card-body h3 a, h3 a, .articles-carousel-card-body a");
      const href = titleLink ? titleLink.getAttribute("href") : null;
      if (!titleLink) return;
      if (href && seen.has(href)) return;
      if (href) seen.add(href);
      let imgCell = "";
      const imgDiv = card.querySelector('.articles-carousel-card-img, [class*="card-img"]');
      const existingImg = card.querySelector(".articles-carousel-card-thumbnail img, img");
      if (existingImg) {
        imgCell = existingImg;
      } else if (imgDiv) {
        const style = imgDiv.getAttribute("style") || "";
        const match = style.match(/url\((['"]?)(.*?)\1\)/i);
        if (match && match[2]) {
          const img = document.createElement("img");
          img.src = match[2];
          const alt = titleLink && titleLink.textContent.trim() || "";
          img.alt = alt;
          imgCell = img;
        }
      }
      const textCell = [];
      const heading = card.querySelector(".articles-carousel-card-body h3, h3");
      if (heading) {
        textCell.push(heading);
      } else if (titleLink) {
        textCell.push(titleLink);
      }
      const footer = card.querySelector(".articles-carousel-card-footer p, .articles-carousel-card-footer, footer p");
      if (footer) textCell.push(footer);
      if (textCell.length > 0) {
        cells.push([imgCell, textCell]);
      }
    });
    if (cells.length === 0) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-articles", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-teaser.js
  function parse3(element, { document }) {
    const wrapper = element.querySelector('.teaser-wrapper, [class*="teaser-wrapper"]') || element;
    const link = element.querySelector(".teaser-wrapper-content a, a");
    let bgImage = element.querySelector("img.teaser-image, .teaser-image-wrapper img, img");
    if (!bgImage) {
      const style = (wrapper.getAttribute("style") || "") + " " + (element.getAttribute("style") || "");
      const match = style.match(/background-image\s*:\s*url\((['"]?)(.*?)\1\)/i);
      if (match && match[2]) {
        const img = document.createElement("img");
        img.src = match[2];
        img.alt = "";
        bgImage = img;
      }
    }
    const heading = element.querySelector('h2.teaser-title, h1, h2, h3, [class*="teaser-title"]');
    const description = element.querySelector(".teaser-wrapper-content p, p");
    let cta = null;
    const callLabel = element.querySelector('.teaser-call, [class*="teaser-call"]:not([class*="wrapper"])');
    if (link) {
      const href = link.getAttribute("href");
      const label = callLabel ? callLabel.textContent.trim() : link.getAttribute("aria-label") || link.textContent.trim();
      if (href && label) {
        cta = document.createElement("a");
        cta.href = href;
        cta.textContent = label;
      }
    }
    if (!heading && !description && !cta && !bgImage) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const cells = [];
    if (bgImage) cells.push([bgImage]);
    const contentCell = [];
    if (heading) contentCell.push(heading);
    if (description) contentCell.push(description);
    if (cta) contentCell.push(cta);
    cells.push([contentCell]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-teaser", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-feature.js
  function parse4(element, { document }) {
    const heading = element.querySelector('h2.teaser-title, h1, h2, h3, [class*="teaser-title"]');
    const description = element.querySelector(".teaser-wrapper-content p, .teaser p, p");
    let cta = null;
    const link = element.querySelector(".teaser-wrapper-content a, .teaser a");
    const callLabel = element.querySelector('.teaser-call, [class*="teaser-call"]:not([class*="wrapper"])');
    if (link) {
      const href = link.getAttribute("href");
      const label = callLabel ? callLabel.textContent.trim() : link.getAttribute("aria-label") || link.textContent.trim();
      if (href && label) {
        cta = document.createElement("a");
        cta.href = href;
        cta.textContent = label;
      }
    }
    const leftCell = [];
    if (heading) leftCell.push(heading);
    if (description) leftCell.push(description);
    if (cta) leftCell.push(cta);
    const rightImage = element.querySelector(
      ".image figure img, .image img, figure img, img.cq-dd-image"
    );
    if (leftCell.length === 0 && !rightImage) {
      element.replaceWith(...element.childNodes);
      return;
    }
    const cells = [];
    cells.push([leftCell.length ? leftCell : "", rightImage || ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-feature", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/temasek-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  var CHROME_SELECTORS = [
    // Cookie consent banner
    "div.cookiewarning",
    ".cookiewarning",
    // Dismissible scam-alert banner
    "div.header-alert",
    ".header-alert",
    // Fixed navigation header + its mega-menu (auto-populated by EDS header block)
    "header.fixed-header",
    "header",
    ".main-header",
    ".main-header__menu",
    ".mega-menu",
    // Site footer (auto-populated by EDS footer block)
    "footer",
    // Newsletter subscription overlay/modal (source class is "news-insights-overly" — sic)
    "div.news-insights-overly",
    ".news-insights-overly",
    "#news-insights-overlay",
    ".newsletter-overlay",
    "form#mc-embedded-subscribe-form",
    // Chat widget root and analytics measurement div
    "#bs-chat-root",
    "div.measurement",
    ".measurement",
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
    ".grecaptcha-badge",
    // <noscript> analytics fallbacks (Facebook/LinkedIn pixels with noscript=1)
    // are inert in the live DOM but get serialized into the import; strip them.
    "noscript"
  ];
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      WebImporter.DOMUtils.remove(element, CHROME_SELECTORS);
    }
    if (hookName === TransformHook.afterTransform) {
      WebImporter.DOMUtils.remove(element, CHROME_SELECTORS);
    }
  }

  // tools/importer/transformers/temasek-sections.js
  var TransformHook2 = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function transform2(hookName, element, payload) {
    if (hookName !== TransformHook2.afterTransform) return;
    const template = payload && payload.template;
    const sections = template && Array.isArray(template.sections) ? template.sections : [];
    if (sections.length < 2) return;
    const doc = element.ownerDocument;
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section || !section.selector) continue;
      const sectionEl = element.querySelector(section.selector);
      if (!sectionEl) continue;
      if (section.style) {
        const meta = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        sectionEl.after(meta);
      }
      if (i > 0) {
        sectionEl.before(doc.createElement("hr"));
      }
    }
  }

  // tools/importer/import-homepage.js
  var parsers = {
    "hero-banner": parse,
    "cards-articles": parse2,
    "hero-teaser": parse3,
    "columns-feature": parse4
  };
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "Temasek corporate homepage: animated hero banner, latest stories/news carousel, feature teasers (sustainability, portfolio evolution, community), header alert, navigation header and site footer.",
    urls: [
      "https://www.temasek.com.sg/en/index"
    ],
    blocks: [
      {
        name: "hero-banner",
        instances: [
          "body > div.page > div.html.parbase > section.animated-hero-banner",
          "section.animated-hero-banner"
        ]
      },
      {
        name: "cards-articles",
        instances: [
          "body > div.page > div.stories-carousel.articles-carousel.parbase",
          ".stories-carousel.articles-carousel"
        ]
      },
      {
        name: "hero-teaser",
        instances: [
          "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(1)",
          "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(4)",
          "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(6)"
        ]
      },
      {
        name: "columns-feature",
        instances: [
          "body > div.page > div.par.parsys > div.fullwidth_shade_wrapper",
          ".fullwidth_shade_wrapper"
        ]
      }
    ],
    sections: [
      {
        id: "section-1",
        name: "Animated Hero Banner",
        selector: "body > div.page > div.html.parbase",
        style: null,
        blocks: ["hero-banner"],
        defaultContent: []
      },
      {
        id: "section-2",
        name: "Latest Stories and News",
        selector: "body > div.page > div.stories-carousel.articles-carousel.parbase",
        style: null,
        blocks: ["cards-articles"],
        defaultContent: ["h2"]
      },
      {
        id: "section-3",
        name: "Sustainability Feature Teaser",
        selector: "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(1)",
        style: null,
        blocks: ["hero-teaser"],
        defaultContent: []
      },
      {
        id: "section-4",
        name: "Positioning Ourselves",
        selector: "body > div.page > div.par.parsys > div.fullwidth_shade_wrapper",
        style: null,
        blocks: ["columns-feature"],
        defaultContent: []
      },
      {
        id: "section-5",
        name: "A Journey of Growth",
        selector: "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(4)",
        style: null,
        blocks: ["hero-teaser"],
        defaultContent: []
      },
      {
        id: "section-7",
        name: "Making a Difference",
        selector: "body > div.page > div.par.parsys > div.teaser.parbase.section:nth-of-type(6)",
        style: null,
        blocks: ["hero-teaser"],
        defaultContent: []
      }
    ]
  };
  var transformers = [
    transform,
    ...PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [transform2] : []
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), {
      template: PAGE_TEMPLATE
    });
    transformers.forEach((transformerFn) => {
      try {
        transformerFn.call(null, hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template) {
    const pageBlocks = [];
    const seen = /* @__PURE__ */ new Set();
    template.blocks.forEach((blockDef) => {
      blockDef.instances.forEach((selector) => {
        const elements = document.querySelectorAll(selector);
        if (elements.length === 0) {
          console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
        }
        elements.forEach((element) => {
          if (seen.has(element)) return;
          seen.add(element);
          pageBlocks.push({
            name: blockDef.name,
            selector,
            element,
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  var import_homepage_default = {
    transform: (payload) => {
      const {
        document,
        url,
        html,
        params
      } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
      pageBlocks.forEach((block) => {
        if (!block.element.parentNode) return;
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
      executeTransformers("afterTransform", main, payload);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "")
      );
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_homepage_exports);
})();
