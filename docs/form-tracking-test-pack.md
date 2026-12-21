# AIkonX enquiry form test pack (GA4 + Web3Forms)

Every test uses a URL ending in `#dapem-test`. That adds `test_enquiry=true` to the GA4 events and starts the email subject with `TEST:`.

## Steps (same for every form)
1. Open the URL in a normal (non-private) browser window on aikonx.com.au, with ad blockers off.
2. In the cookie banner click **Accept analytics**.
3. Open GA4 > Reports > Realtime in another tab.
4. Click into the first field of the form and type. Expected: `form_start` in Realtime (once per form).
5. Fill every required field. Put **TEST** in the message / goals field. Submit.
6. Expected: the form shows the thank-you note, `generate_lead` appears in Realtime once, and a `TEST:` email arrives in the enquiry inbox.

## Screenshots per form
- GA4 Realtime (or DebugView) showing `form_start` and `generate_lead` with `form_id` and `service`.
- Browser dev tools > Network: the `submit` request to api.web3forms.com with response `{"success":true ...}`.
- The arriving email (subject starts `TEST:`).

## Forms (10 inline forms plus the homepage popup)
| # | URL to open | form_id | expected service |
|---|---|---|---|
| 1 | https://aikonx.com.au/#dapem-test | homepage_cta | general |
| 2 | https://aikonx.com.au/#dapem-test, click "Get your free audit" (popup) | audit_popup | general |
| 3 | https://aikonx.com.au/contact/#dapem-test | contact_page | general |
| 4 | https://aikonx.com.au/services/ux-ui-design/#dapem-test | enquiry_inline_ux_ui_design | ux_ui_design |
| 5 | https://aikonx.com.au/services/conversion-rate-optimization/#dapem-test | enquiry_inline_conversion_rate_optimization | conversion_rate_optimization |
| 6 | https://aikonx.com.au/services/web-design/#dapem-test | enquiry_inline_web_design | web_design |
| 7 | https://aikonx.com.au/services/website-redesign/#dapem-test | enquiry_inline_website_redesign | website_redesign |
| 8 | https://aikonx.com.au/services/ai-automation/#dapem-test | enquiry_inline_ai_automation | ai_automation |
| 9 | https://aikonx.com.au/services/web-design/pricing/#dapem-test | enquiry_inline_web_design_cost | web_design |
| 10 | https://aikonx.com.au/pricing/seo-packages/#dapem-test | as set on the page | as set on the page, otherwise general |
| 11 | https://aikonx.com.au/services/ai-search-optimization/#dapem-test | enquiry_inline_ai_search | ai_visibility_review (or as set on the page) |

To test a passed service on forms 1 and 3, use e.g. `/contact/?service=web_design#dapem-test`.

## Timing
Without `debug_mode`, events show in Realtime straight away but only reach standard reports (Reports > Engagement > Events) after 24 to 48 hours. Check again then for `form_start` and `generate_lead`, with `form_id` and `service` (register them as event-scoped custom dimensions first, and mark `generate_lead` as a key event). Also check Admin > Data filters: an active Internal or Developer traffic filter can hide your own tests.

## Not to expect
- No tracking fires on /thank-you/ and no form redirects there.
- Declining analytics sends no GA4 events (the email still sends).
