/* Launch offer pop up: shows once (then rests for 7 days), after the cookie choice, 6s in or halfway down the page.
   The offer, its banners and this pop up all switch off automatically after 31 December 2026. */
(function () {
  var END = new Date('2026-12-31T23:59:59');
  var now = new Date();
  document.querySelectorAll('[data-offer-ends]').forEach(function (el) {
    if (now > new Date(el.getAttribute('data-offer-ends') + 'T23:59:59')) el.classList.add('is-over');
  });
  if (now > END) return;
  var daysLeft = Math.max(1, Math.ceil((END - now) / 864e5));
  var KEY = 'lb-offer-seen', DAYS = 7;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var seen = parseInt(get(KEY) || '0', 10);
  if (seen && Date.now() - seen < DAYS * 864e5) return;
  var shown = false, timer;
  var tick = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#f472b6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function show() {
    if (shown) return;
    if (!get('lb-cookie-choice') || document.querySelector('.cookie')) { return; }
    shown = true; clearTimeout(timer); window.removeEventListener('scroll', onScroll);
    set(KEY, String(Date.now()));
    var last = document.activeElement;
    var wrap = document.createElement('div');
    wrap.className = 'offer-pop';
    wrap.innerHTML =
      '<div class="offer-card" role="dialog" aria-modal="true" aria-labelledby="offer-h">' +
      '<button class="offer-x" type="button" aria-label="Close">&times;</button>' +
      '<p class="offer-badge">Offer ends 31 December</p>' +
      '<h2 id="offer-h">A Starter website for <span>£399</span></h2>' +
      '<p class="offer-sub">For my first 5 websites booked by 31 December 2026, saving you £200. After that, Starter websites are £599.' + (daysLeft <= 31 ? ' <b>Only ' + daysLeft + (daysLeft === 1 ? ' day' : ' days') + ' left.</b>' : '') + '</p>' +
      '<ul><li>' + tick + 'Up to 5 pages, with the copy written for you</li><li>' + tick + 'Local SEO and Google Business Profile setup</li><li>' + tick + 'Fast, mobile friendly design</li></ul>' +
      '<div class="offer-btns"><a class="btn offer-go" href="' + (location.pathname.indexOf('/insights/') > -1 ? '../' : '') + 'websites.html#packages">See the packages</a>' +
      '<a class="btn offer-book" href="https://meetings-eu1.hubspot.com/lbowie" target="_blank" rel="noopener" data-book="1">Book a call</a></div>' +
      '<button class="offer-no" type="button">No thanks</button></div>';
    document.body.appendChild(wrap);
    requestAnimationFrame(function () { wrap.classList.add('in'); });
    var card = wrap.querySelector('.offer-card');
    function close() {
      wrap.classList.remove('in');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { wrap.remove(); if (last && last.focus) last.focus(); }, 250);
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = card.querySelectorAll('a,button'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    wrap.querySelector('.offer-x').addEventListener('click', close);
    wrap.querySelector('.offer-no').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    wrap.querySelector('.offer-x').focus({ preventScroll: true });
    if (window.gtag) gtag('event', 'offer_popup_view');
    wrap.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { if (window.gtag) gtag('event', 'offer_popup_click', { link_text: a.textContent }); }); });
  }
  function onScroll() {
    var h = document.documentElement;
    if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.5) show();
  }
  function arm() {
    if (!get('lb-cookie-choice')) { setTimeout(arm, 1500); return; }
    timer = setTimeout(show, 6000);
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm); else arm();
})();
