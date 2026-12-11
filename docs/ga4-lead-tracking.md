# GA4 generate_lead tracking (G-3HVLTC1R3P)

PR notes. No URL, copy or layout changes. Consent: the owner chose the Consent Mode v2 cookieless ping (see below).

## Cause of 0 lead events (8 Nov - 7 Dec)
- `public/analytics.js` sets Consent Mode v2 with `analytics_storage` denied by default; it is only granted after the visitor clicks Accept.
- `public/contact-form.js` and `public/audit-popup.js` call `gtag('event','generate_lead',...)` only if `consented()` is true (localStorage `aikx_cookie_consent === 'granted'`). Visitors who decline or ignore the banner send no lead event at all.
- This is the most likely cause, from code reading. I could not see the owner's GA4 or the form submission inbox, so I could not confirm whether any real enquiry happened in the window. Owner: please check the enquiry inbox for 8 Nov - 7 Dec.
- GA4 data in the card (449 page_views, 112 sessions, 0 generate_lead) is consistent with this, but is not proof on its own.

## What this PR changes
- `generate_lead` now carries an explicit `page_location` (origin + path + query, so utm_* are kept; no hash). Applies to every `.contact-form` and the homepage audit popup.
- Tests added in `tests/contact-form.test.mjs` for every form id, exactly-once firing, no event on rejected/failed/invalid submits, and no personal fields in parameters.

## Where generate_lead fires (only after the server returns accepted:true)
Event parameters: form_id, form_name, form_location, form_page, page_location, landing_page, branch, budget_band (plus service and page_path on inline forms). Never name, email, domain or message text.

| form_id | Page | budget_band |
|---|---|---|
| contact_page | /contact/ | yes |
| homepage_cta | / (CTA form) | yes (if the form has the budget select) |
| enquiry_inline_web_design | /services/web-design/ | yes |
| enquiry_inline_website_redesign | /services/website-redesign/ | yes |
| enquiry_inline_ux_ui_design | /services/ux-ui-design/ | yes |
| enquiry_inline_conversion_rate_optimization | /services/conversion-rate-optimization/ | yes |
| audit_popup | / (hero popup, `audit-popup.js`) | not applicable, no budget field |

budget_band values: under_1500, 1500_3000, 3000_6000, 6000_plus. Other service pages were not found to contain a `.contact-form` in the files I read; I read only the pages listed above.

## Consent decision (owner)
- Owner chose: send generate_lead as a Consent Mode v2 cookieless ping when analytics is denied (identifiers only, no personal data).
- Implemented: the `consented()` check was removed from the generate_lead call in `contact-form.js` and `audit-popup.js`. `analytics.js` is untouched, so analytics_storage stays denied until Accept; gtag then sends cookieless pings. Google may model rather than fully attribute these hits, so denied-consent leads may show with limited source/medium detail.
- The separate Dapem measurement (`enquiry_submitted`) stays consent-gated.
- Suggest the owner check the cookie banner/privacy wording still matches this.

## Redirects and UTMs
netlify.toml and public/_redirects use `:splat`; public/.htaccess uses `$1` with RewriteRule, which keeps the query string by default. From source, query strings should survive http/www -> https non-www. I could not read live response headers with my tools, so a live check of the four URL variants (with and without trailing slash, http://) is still to be done by curl -sIL.

## Owner: GA4 admin steps
1. GA4 Admin > Events: after the first generate_lead arrives, mark it as a key event.
2. Admin > Custom definitions > Create custom dimension: scope Event, event parameter `budget_band` (optionally `form_id`). Data appears only from after registration.

## Owner: test steps
1. Open https://aikonx.com.au/contact/?utm_source=linkedin&utm_medium=social&utm_campaign=li-leads-dec26&utm_content=test
2. Click Accept analytics on the cookie banner (needed for reliable linkedin / social attribution; a declined visitor still sends a cookieless lead ping).
3. Submit one test enquiry with a budget selected.
4. In GA4 DebugView or Realtime, check source linkedin, medium social and a generate_lead event with budget_band.
