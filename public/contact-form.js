/* Only a positive JSON reply (success: true) from Web3Forms counts as success. */
(function () {
  /* The single place the Web3Forms access key lives. It is a public key, safe in front-end code. */
  var WEB3FORMS_KEY = '0692a19f-71e5-4121-ad5b-36249d82110d';
  var WEB3FORMS_URL = 'https://api.web3forms.com/submit';
  /* Shared by every form: builds the Web3Forms payload and resolves only when Web3Forms reports success. */
  function sendToWeb3Forms(fields, subject) {
    var payload = { access_key: WEB3FORMS_KEY, subject: (isTest() ? 'TEST: ' : '') + subject, from_name: 'AIkonX website', botcheck: false, page: location.pathname, source_url: location.href };
    Object.keys(fields).forEach(function (k) { if (k !== 'bot-field' && fields[k] !== '' && fields[k] != null) payload[k] = fields[k]; });
    return fetch(WEB3FORMS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json(); })
      .then(function (result) { if (!result || result.success !== true) throw new Error('Web3Forms did not confirm this submission.'); return result; });
  }
  /* Reads a form into plain fields; selects send their readable label rather than the code. */
  function formFields(form) {
    var out = {};
    var entries = Array.from(new FormData(form));
    for (var n = 0; n < entries.length; n++) if (typeof entries[n][1] === 'string') out[entries[n][0]] = entries[n][1].trim();
    var sels = form.querySelectorAll('select');
    for (var i = 0; i < sels.length; i++) {
      var s = sels[i], o = s.options && s.options[s.selectedIndex];
      if (s.name && s.value && o) out[s.name] = o.textContent.trim();
    }
    return out;
  }
  var DAPEM_SRC = 'https://dapem.toolsforscale.com/api/measurement/client/ff4f8cf5cd9d86cdf1655d586304859b588d92a921576354.js';
  function consented() { try { return localStorage.getItem('aikx_cookie_consent') === 'granted'; } catch (e) { return false; } }
  function observe(id, testId, formId) {
    if (!consented()) return;
    function send() {
      var d = window.dapemMeasurement;
      if (!d) return;
      d.setConsent(consented());
      if (consented()) d.track('enquiry_submitted', { eventId: id, formId: formId || 'contact', path: location.pathname, testId: testId || undefined });
    }
    if (window.dapemMeasurement) { send(); return; }
    var script = document.createElement('script');
    script.src = DAPEM_SRC; script.async = true; script.onload = send;
    document.head.appendChild(script);
  }
  window.addEventListener('aikx:analytics-consent', function (event) {
    if (window.dapemMeasurement) window.dapemMeasurement.setConsent(event.detail === true);
  });
  /* Enquiry qualification context. First-party sessionStorage only: a path, no personal data, independent of analytics consent. */
  var BRANCH_LABEL = 'AI Search & SEO';
  /* Edit this list to extend the 'AI Search & SEO' branch. Matched as a prefix of the first page of the session. */
  var BRANCH_PREFIXES = [
    '/services/ai-search-optimization/', '/services/ai-search-optimisation/', '/services/generative-engine-optimisation/',
    '/services/answer-engine-optimisation/', '/services/chatgpt-seo/', '/pricing/seo-packages/', '/ai-visibility-audit/',
    '/services/seo/', '/services/local-seo/',
    '/blog/generative-engine-optimisation/', '/blog/get-cited-in-google-ai-overviews/', '/blog/ai-visibility-reports-explained/',
    '/blog/brand-ai-overviews-right-column/', '/blog/deepseek-search-api-authority-tiers/', '/blog/ai-visibility-audit/'
  ];
  try { if (!sessionStorage.getItem('aikx_landing_page')) sessionStorage.setItem('aikx_landing_page', location.pathname); } catch (e) {}
  function landingPage() { var v = ''; try { v = sessionStorage.getItem('aikx_landing_page') || ''; } catch (e) {} return v || location.pathname; }
  function referrerPage() {
    try { if (!document.referrer) return ''; var u = new URL(document.referrer); return u.origin + u.pathname; } catch (e) { return ''; }
  }
  function branchFor(path) {
    var p = String(path || '').toLowerCase();
    for (var i = 0; i < BRANCH_PREFIXES.length; i++) if (p.indexOf(BRANCH_PREFIXES[i]) === 0) return BRANCH_LABEL;
    return '';
  }
  /* Shared with /audit-popup.js so the homepage popup reuses the same consent, landing-page and tracking helpers. */
  /* Test enquiries: a #dapem-test or test=1 hash marks both GA4 events and prefixes the email subject with TEST. */
  function isTest() { try { return /dapem-test|test=1/.test(location.hash || ''); } catch (e) { return false; } }
  /* Service passed through ?service= (contact page, homepage, popup). Slug characters only. */
  function queryService() {
    try { var v = new URLSearchParams(location.search || '').get('service') || ''; return /^[a-z0-9_-]{1,60}$/i.test(v) ? v : ''; } catch (e) { return ''; }
  }
  /* One place that sends GA4 events: only with analytics consent, always beacon transport, full page URL, test marker. */
  function track(name, params) {
    if (!consented() || typeof window.gtag !== 'function') return false;
    params = params || {};
    params.page_location = location.href;
    params.transport_type = 'beacon';
    if (isTest()) params.test_enquiry = true;
    window.gtag('event', name, params);
    return true;
  }
  /* form_start: once per form instance per page view, on first focusin or input. The flag is only set when the event was actually sent (so accepting analytics mid-session still counts) and is cleared after a successful submit. */
  function watchStart(form, paramsFn) {
    var fired = false;
    function go() { if (!fired && track('form_start', paramsFn())) fired = true; }
    form.addEventListener('focusin', go);
    form.addEventListener('input', go);
    return { reset: function () { fired = false; } };
  }
  window.aikxContactForm = { track: track, watchStart: watchStart, isTest: isTest, queryService: queryService, send: sendToWeb3Forms, formFields: formFields, consented: consented, observe: observe, landingPage: landingPage, referrerPage: referrerPage, branchFor: branchFor };
  function emailBad(el) { return !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(el.value || '').trim()); }
  /* Every .contact-form on the page is initialised (contact page, homepage, service-page inline forms). */
  function d0(f) { return f.dataset || {}; }
  function initForm(form) {
  var note = form.querySelector('.contact-form__note');
  var btn = form.querySelector('button[type="submit"]');
  var label = btn ? btn.querySelector('.btn__label') : null;
  var idle = label ? label.textContent : '';
  var submissionId = null;
  var inFlight = false;
  var qs = queryService();
  /* Hidden service and source_url fields carry the ?service= value and the full page URL. */
  var svcField = form.querySelector('[name="service"]');
  if (qs && svcField && !svcField.value) svcField.value = qs;
  var srcField = form.querySelector('[name="source_url"]');
  if (srcField && location.href) srcField.value = location.href;
  function serviceValue() { return (form.dataset && form.dataset.service) || qs || 'general'; }
  function startParams() {
    var d = form.dataset || {};
    var p = { form_id: d.formId || 'contact_page', form_name: d.formName || 'contact', form_location: d.formLocation || 'contact_page', form_page: location.pathname, page_path: location.pathname };
    if (serviceValue()) p.service = serviceValue();
    return p;
  }
  var starter = watchStart(form, startParams);
  /* GA4 lead parameters: identifiers only, never name, email, domain or message. */
  function leadParams() {
    var d = form.dataset || {};
    var p = { form_id: d.formId || 'contact_page', form_name: d.formName || 'contact', form_location: d.formLocation || 'contact_page', form_page: location.pathname };
    p.page_path = location.pathname;
    if (serviceValue()) p.service = serviceValue();
    var b = form.querySelector('[name="budget_band"]');
    p.budget_band = (b && b.value) || '';
    p.landing_page = landingPage();
    p.branch = branchFor(p.landing_page);
    return p;
  }
  function clearErrors() {
    var errs = form.querySelectorAll ? form.querySelectorAll('.field__error') : [];
    for (var i = 0; i < errs.length; i++) errs[i].hidden = true;
    var sels = form.querySelectorAll ? form.querySelectorAll('[aria-invalid]') : [];
    for (var j = 0; j < sels.length; j++) sels[j].removeAttribute('aria-invalid');
  }
  /* Accessible error: visible message linked by aria-describedby, aria-invalid, and focus moved to the field. */
  function fieldError(el) {
    var id = el.getAttribute('aria-describedby');
    var err = id ? form.querySelector('#' + id) : null;
    clearErrors();
    if (err) err.hidden = false;
    el.setAttribute('aria-invalid', 'true');
    el.focus();
  }
  function say(message, ok) { if (note) { note.textContent = message; note.style.color = ok ? '' : '#e5483a'; note.hidden = false; } }
  form.addEventListener('change', function (event) { var t = event && event.target; if (t && t.tagName === 'SELECT' && t.value) clearErrors(); });
  form.addEventListener('input', function (event) { var t = event && event.target; if (t && t.tagName === 'INPUT' && t.getAttribute && t.getAttribute('aria-invalid') === 'true') clearErrors(); });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (inFlight) return;
    var trap = form.querySelector('[name="bot-field"]');
    if (trap && trap.value) return;
    var emailEl = form.querySelector('[name="email"]');
    var emailInvalid = !!(emailEl && emailEl.getAttribute('aria-describedby') && emailBad(emailEl));
    var valid = form.checkValidity();
    if (!valid || emailInvalid) {
      /* Fields with a linked inline error (Work email, budget) get the accessible error; others use the native prompt. */
      var bad = valid ? emailEl : form.querySelector(':invalid');
      if (bad && bad.getAttribute && bad.getAttribute('aria-describedby')) fieldError(bad); else form.reportValidity();
      return;
    }
    clearErrors();
    inFlight = true;
    submissionId = submissionId || crypto.randomUUID();
    var data = formFields(form);
    var testId = new URLSearchParams(location.hash.slice(1)).get('dapem-test');
    data.landing_page = landingPage();
    data.referrer_page = referrerPage();
    data.branch = branchFor(landingPage());
    if (serviceValue()) data.service = serviceValue();
    if (btn) btn.disabled = true;
    if (label) label.textContent = 'Sending...';
    if (note) note.hidden = true;
    sendToWeb3Forms(data, 'New enquiry from ' + location.pathname + ' – AIkonX website')
      .then(function () {
        track('generate_lead', leadParams());
        observe(submissionId, testId);
        say('Thanks! We will be in touch within two business days.', true);
        form.reset(); submissionId = null; starter.reset();
      }).catch(function () {
        say('Sorry, that did not send. Please email hello@aikonx.com.au or call +61 3 7058 1446.', false);
      }).then(function () { inFlight = false; if (btn) btn.disabled = false; if (label) label.textContent = idle; });
  });
  }
  // Visiting /thank-you/ does not prove a submission was accepted.
  var forms = document.querySelectorAll('.contact-form');
  for (var i = 0; i < forms.length; i++) initForm(forms[i]);
})();
