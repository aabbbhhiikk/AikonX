# Board 828: Melbourne homepage copy and quick wins (PR notes)

Nothing here is merged or deployed. Owner approval is required before merge.

## Before / after: titles, meta descriptions, H1s

| Page | Field | Before | After |
|---|---|---|---|
| / | Title | AIkonX \| Digital Marketing Agency | Unchanged: draft #202 has no title text. Awaiting owner. |
| / | Meta description (and OG/Twitter) | South Melbourne digital marketing agency fully managed by AI agents, with humans monitoring every outcome. SEO, GEO, paid ads, CRO, web. Book a free demo. | Unchanged: draft #202 has no meta text. Awaiting owner. |
| / | H1 | Marketing That Pays You Back. | Melbourne Marketing Agency That Pays You Back. |
| /services/ai-search-optimization/ | Title | AI SEO Agency Melbourne \| AI Search Optimisation \| AIkonX | Unchanged (already Australian spelling) |
| /services/ai-search-optimization/ | H1 | AI SEO agency Melbourne: AI search optimisation for Australian businesses | Unchanged (already newer than the draft #224 H1) |
| /blog/get-cited-in-google-ai-overviews/ | Title / meta / H1 | unchanged | unchanged |
| /blog/seo-for-tradies/ | Title / meta / H1 | unchanged | unchanged |
| /services/google-ads/ | Title / meta / H1 | unchanged | unchanged |
| /services/seo/ | Title / meta / H1 | unchanged | unchanged |
| /industries/tradies/ | Title / meta / H1 | unchanged | unchanged |

## /services/seo/ link (overlap fix)

Before: `Our <a href="/services/ai-search-optimization/">AI SEO services</a> cover that as a separate piece of work.`

After: `Our <a href="/services/ai-search-optimization/">AI search optimisation services</a> cover that as a separate piece of work.`

It is the only link from /services/seo/ to the AI search page. No other "AI search optimisation" wording was added to /services/seo/.

## /industries/tradies/

Added one sentence to the SEO paragraph: "For a step-by-step walkthrough, read our blog guide to [SEO for tradies](/blog/seo-for-tradies/)."

## AI search page spelling (flag for owner)

/services/ai-search-optimization/ on current main already uses "Optimisation" in the title and H1 and contains US "optimization" in the GEO section. Draft #224 also has both spellings. The page was left unchanged: current main (Boards 750/770) is newer than draft #224 and its H1 includes "Melbourne".

## Homepage

- H1 and the new "Your Melbourne marketing agency" section from draft #202. The section has no link to /services/ai-automation/ (that page is not built).
- FAQs 07 to 09 added; FAQs 01 to 06 untouched. The FAQPage JSON-LD now lists all 9, worded the same as the visible FAQs.
- #organization node: address (22 Kings Place, South Melbourne VIC 3205) and phone (+61 3 7058 1446) already match the footer. geo, openingHoursSpecification and sameAs are NOT added: the owner has not supplied values.
- The JSON-LD sits in the head of index.html, so it is in the served HTML of the build. To confirm: view-source on the preview and search for `application/ld+json`.

## Other pages

- /blog/get-cited-in-google-ai-overviews/: new how-to section and the opt-out sentence from draft #214; dateModified set to 2026-12-07.
- /blog/seo-for-tradies/: draft #223 edits (Melbourne section, two new FAQs, rewritten cost section, numbered review steps, sources). Draft #223 omits the "SEO for builders" link at the end of the post, so it was removed as drafted. The owner may want it back.
- /services/google-ads/: "Google Ads management in Melbourne" section from the draft, placed before the FAQs.
- public/sitemap.xml: lastmod 2026-12-07 for /, /services/seo/, /services/google-ads/, /industries/tradies/ and the two blog posts.
