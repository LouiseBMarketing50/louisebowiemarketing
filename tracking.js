/* Google Analytics 4 and Meta Pixel for every page of the site.
   Loads only after the visitor accepts cookies (as the privacy policy says),
   and only on the live site, so previews never send data to Meta.
   A page can fire an extra event by setting data-px-event on <body>, e.g. data-px-event="Lead". */
(function () {
  var PIXEL_ID = '1922202691800088';   // "Correct Louise Bowie Marketing's pixel" in Meta Events Manager
  var GA_ID = 'G-MGDXBCYM90';          // Google Analytics
  var ADS_ID = 'AW-574204180';         // Google Ads
  var ADS_LEAD_LABEL = '_Y6xCNDQmKIdEJTS5pEC'; // Google Ads lead conversion
  var KEY = 'lb-cookie-choice';
  var live = /louisebowiemarketing\.co\.uk$|netlify\.app$/.test(location.hostname);
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/[^\/]*$/, '') : '';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function ga() {
    if (!live || window.__lbGa) return;
    window.__lbGa = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    // only runs after the visitor accepts cookies, so consent is granted
    gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
    var t = document.createElement('script'); t.async = true;
    t.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(t);
    gtag('js', new Date());
    gtag('config', GA_ID);
    gtag('config', ADS_ID);
    // Conversion pages: fire once per visit to the thank you page
    var ev = document.body.getAttribute('data-px-event');
    if (ev) {
      var once = 'lb-ga-' + ev + '-' + location.pathname;
      if (!sget(once)) {
        gtag('event', 'generate_lead', { lead_source: document.body.getAttribute('data-px-name') || location.pathname });
        gtag('event', 'conversion', { send_to: ADS_ID + '/' + ADS_LEAD_LABEL });
        sset(once, '1');
      }
    }
  }

  function tags() { ga(); pixel(); }

  function pixel() {
    if (!live || window.__lbPixel) return;
    window.__lbPixel = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
    var ev = document.body.getAttribute('data-px-event');
    if (ev) {
      var once = 'lb-px-' + ev + '-' + location.pathname;
      if (!sget(once)) {
        fbq('track', ev, { content_name: document.body.getAttribute('data-px-name') || '' });
        sset(once, '1');
      }
    }
  }

  function banner() {
    if (document.querySelector('.cookie')) return;
    var box = document.createElement('div');
    box.className = 'cookie';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML =
      '<p>I use cookies to understand how people use my website and to measure my advertising. Is that OK? <a href="' + base + 'privacy-policy.html">Privacy policy</a></p>' +
      '<div class="row"><button class="btn ck-yes" type="button" data-c="granted">Accept</button>' +
      '<button class="btn ck-no" type="button" data-c="denied">No thanks</button></div>';
    if (!document.getElementById('lb-ck-css')) {
      var st = document.createElement('style'); st.id = 'lb-ck-css';
      st.textContent = '.cookie .ck-yes{background:var(--pink);color:var(--navy)}.cookie .ck-no{background:transparent;color:var(--paper);border-color:var(--paper)}';
      document.head.appendChild(st);
    }
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!c) return;
      set(KEY, c);
      box.remove();
      if (c === 'granted') tags();
    });
  }

  // Clicks on any "Book a free chat" button count as a Contact in Meta
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-book]');
    if (!a) return;
    if (window.__lbPixel && window.fbq) fbq('track', 'Contact', { content_name: 'Book a chat click' });
    if (window.__lbGa && window.gtag) gtag('event', 'book_chat_click', { link_text: (a.textContent || '').trim().slice(0, 60), page: location.pathname });
  });

  // Newsletter sign ups
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || f.getAttribute('name') !== 'newsletter') return;
    if (window.__lbPixel && window.fbq) fbq('track', 'CompleteRegistration', { content_name: 'Newsletter' });
    if (window.__lbGa && window.gtag) gtag('event', 'sign_up', { method: 'newsletter' });
  }, true);

  function start() {
    var choice = get(KEY);
    if (choice && choice !== 'denied') tags();
    else if (!choice) banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
