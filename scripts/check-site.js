/* Site safety check. Netlify runs this before every update goes live.
   If anything below fails, the update is blocked and the current live site stays as it is.
   To change a tracking ID on purpose, update EXPECTED below in the same update. */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const EXPECTED = {
  'Google Analytics ID': "G-MGDXBCYM90",
  'Google Ads ID': "AW-574204180",
  'Google Ads lead label': "_Y6xCNDQmKIdEJTS5pEC",
  'Meta pixel ID': "1922202691800088"
};
const LEAD_PAGES = ['contact-thank-you.html', 'website-thank-you.html', 'audit-thank-you.html', 'workbook-thank-you.html', 'booking-thank-you.html'];
const FORMS = { 'contact.html': ['contact', '/contact-thank-you'], 'website-offer.html': ['website-enquiry', '/website-thank-you'] };
const HUBSPOT = { 'free-marketing-audit.html': 'audit-thank-you', 'free-marketing-workbook.html': 'workbook-thank-you' };
const BANNED = ['jargon free', 'jargon-free', 'plain english', 'no hard sell'];

const errors = [];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = f => fs.existsSync(path.join(ROOT, f));

// 1. Tracking IDs
const tracking = exists('tracking.js') ? read('tracking.js') : '';
if (!tracking) errors.push('tracking.js is missing');
for (const [name, id] of Object.entries(EXPECTED)) if (!tracking.includes("'" + id + "'")) errors.push(`tracking.js: ${name} should be ${id}`);

// 2. Every page
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === 'scripts') continue;
    const rel = path.join(dir, e.name);
    if (e.isDirectory()) walk(rel); else if (e.name.endsWith('.html')) pages.push(rel);
  }
})('');
const resolve = (from, href) => {
  let h = href.split('#')[0].split('?')[0];
  if (!h) return true;
  let p = h.startsWith('/') ? h.slice(1) : path.normalize(path.join(path.dirname(from), h));
  if (p === '' || p === '.') p = 'index.html';
  if (p.endsWith('/')) p += 'index.html';
  return exists(p) || exists(p + '.html') || (exists(p) && fs.statSync(path.join(ROOT, p)).isDirectory());
};
for (const f of pages) {
  const s = read(f);
  if (!/tracking\.js/.test(s)) errors.push(`${f}: tracking is not loaded`);
  if (!/<title>[^<]+<\/title>/.test(s)) errors.push(`${f}: no page title`);
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errors.push(`${f}: broken structured data`); }
  }
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const h = m[1];
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/.test(h) || h.includes('{{')) { if (h.includes('{{')) errors.push(`${f}: template placeholder in link ${h}`); continue; }
    if (!resolve(f, h)) errors.push(`${f}: broken link ${h}`);
  }
  const text = s.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').toLowerCase();
  for (const b of BANNED) if (text.includes(b)) errors.push(`${f}: contains "${b}"`);
}

// 3. Lead tracking on thank you pages
for (const f of LEAD_PAGES) {
  if (!exists(f)) { errors.push(`${f} is missing`); continue; }
  if (!/data-px-event="Lead"/.test(read(f))) errors.push(`${f}: lead tracking missing`);
}

// 4. Forms send people to their thank you pages
for (const [f, [name, action]] of Object.entries(FORMS)) {
  const s = exists(f) ? read(f) : '';
  const form = (s.match(new RegExp(`<form[^>]*name="${name}"[^>]*>`)) || [''])[0];
  if (!form) errors.push(`${f}: ${name} form missing`);
  else {
    if (!form.includes(`action="${action}"`)) errors.push(`${f}: ${name} form should go to ${action}`);
    if (!form.includes('data-netlify="true"')) errors.push(`${f}: ${name} form is not connected to Netlify`);
  }
}
for (const [f, page] of Object.entries(HUBSPOT)) {
  if (!exists(f) || !read(f).includes(`redirectUrl: "https://louisebowiemarketing.co.uk/${page}"`)) errors.push(`${f}: HubSpot form should go to /${page}`);
}

// 5. Sitemap and launch files
for (const f of ['sitemap.xml', 'robots.txt', 'favicon.ico', 'apple-touch-icon.png']) if (!exists(f)) errors.push(`${f} is missing`);
if (exists('robots.txt') && /Disallow:\s*\/\s*$/m.test(read('robots.txt'))) errors.push('robots.txt is blocking the whole site');
if (exists('sitemap.xml')) for (const m of read('sitemap.xml').matchAll(/<loc>https:\/\/louisebowiemarketing\.co\.uk\/?([^<]*)<\/loc>/g)) {
  const p = (m[1] || 'index') + '.html';
  if (!exists(p)) errors.push(`sitemap.xml lists a missing page: /${m[1]}`);
  else if (/name="robots" content="noindex/.test(read(p))) errors.push(`${p}: in the sitemap but set to noindex`);
}

if (errors.length) {
  console.error('\nSite safety check FAILED. This update has been blocked, and the live site has not changed.\n');
  errors.forEach(e => console.error('  x ' + e));
  console.error('');
  process.exit(1);
}
console.log(`Site safety check passed: ${pages.length} pages, tracking, forms, links and sitemap all OK.`);
