/* Meta Pixel for every page of the site.
   Loads only after the visitor accepts cookies (as the privacy policy says),
   and only on the live site, so previews never send data to Meta.
   A page can fire an extra event by setting data-px-event on <body>, e.g. data-px-event="Lead". */
(function () {
  var PIXEL_ID = '2830737367197134';
  var KEY = 'lb-cookie-choice';
  var live = /louisebowiemarketing\.co\.uk$|netlify\.app$/.test(location.hostname);
  var me = document.currentScript && document.currentScript.src;
  var base = me ? me.replace(/[^\/]*$/, '') : '';

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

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
      if (c === 'granted') pixel();
    });
  }

  // Clicks on any "Book a free chat" button count as a Contact in Meta
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-book]');
    if (a && window.__lbPixel && window.fbq) fbq('track', 'Contact', { content_name: 'Book a chat click' });
  });

  function start() {
    var choice = get(KEY);
    if (choice && choice !== 'denied') pixel();
    else if (!choice) banner();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
