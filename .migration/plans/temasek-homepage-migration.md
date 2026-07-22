# Temasek Homepage Migration Plan

**Target page:** `https://www.temasek.com.sg/en/index`
**Project:** `sheongperk-temasek-20260722` (Edge Delivery Services)

## Overview
Single-page content migration from the live Temasek homepage into this AEM Edge Delivery Services project. The project is currently a fresh AEM boilerplate (default blocks only: hero, columns, cards, header, footer, fragment, widget) with no migration infrastructure yet. The migration will scrape the source page, analyze its structure, build the needed block variants and import infrastructure, generate the imported content, and verify the rendered result against the original.

## Approach
Driven through the site-migration orchestration workflow, which coordinates the sub-steps below in order. The homepage is typically the most complex page (hero, feature sections, cards, navigation, footer), so expect several new block variants and design/styling work.

## Checklist

- [ ] **Confirm project properties** — determine project type (doc/da/xwalk) and the Block Library endpoint for discovering reusable blocks
- [ ] **Scrape the source page** — fetch `https://www.temasek.com.sg/en/index`, extract metadata, download images, produce cleaned HTML and analysis JSON
- [ ] **Identify page structure** — detect section boundaries and content sequences on the homepage
- [ ] **Page analysis** — classify each sequence as default content vs. block, select/plan block variants, produce analysis artifacts
- [ ] **Create/update page template** — record the homepage template (name, URL, description) and map block variants
- [ ] **Build required block variants** — create or reuse blocks for the homepage's distinct sections (hero, cards, columns, etc.), including CSS/JS
- [ ] **Migrate navigation (header)** — instrument the site header/nav from the source
- [ ] **Migrate footer** — build the EDS footer from the source
- [ ] **Generate import infrastructure** — build block parsers and page transformers
- [ ] **Build import script & run import** — generate the bundled import script and produce the HTML content file for the homepage
- [ ] **Apply design/styling** — extract design tokens and match block styling to the original
- [ ] **Preview & verify** — render the imported page in the local preview and visually compare against the original, iterating on fixes
- [ ] **Report results** — summarize what was migrated, new blocks created, and any items needing author/manual attention

## Notes / Decisions
- This pass focuses on the main homepage page itself (not the full site). Additional pages/templates can be migrated in follow-up passes.

---

**Plan approved.** Execution requires **Execute mode** — please switch to Execute mode (exit plan mode) so I can begin running the migration workflow.
