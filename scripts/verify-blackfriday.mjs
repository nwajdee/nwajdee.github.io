import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(ROOT, path), 'utf8');
const run = (command, args = []) => spawnSync(command, args, { cwd: ROOT, encoding: 'utf8' });
const BOOK_IDS = ['attention-hacking', 'your-first-ai-staff', 'japa-free'];
const PROGRAM_IDS = ['ai-for-business', 'attention-hacking'];
const catalogueCss = read('src/site.css');

const build = run(process.execPath, ['build.mjs']);
assert.equal(build.status, 0, `build failed:\n${build.stdout}\n${build.stderr}`);

/* ---------- routes emitted and retired ---------- */
assert.ok(existsSync(join(ROOT, 'blackfriday/index.html')), 'Black Friday route was not emitted');
assert.ok(existsSync(join(ROOT, 'thankyou/index.html')), 'thank-you route was not emitted');
assert.ok(existsSync(join(ROOT, 'aiworkshop/index.html')), 'AI workshop route was not emitted');
assert.ok(existsSync(join(ROOT, 'ahworkshop/index.html')), 'Attention Hacking workshop route was not emitted');
assert.ok(existsSync(join(ROOT, 'resources/books/index.html')), 'Books route was not emitted');
assert.ok(existsSync(join(ROOT, 'resources/academy/index.html')), 'Academy route was not emitted');
for (const id of PROGRAM_IDS) {
  assert.ok(existsSync(join(ROOT, 'resources/academy', id, 'index.html')), `academy programme route /resources/academy/${id}/ was not emitted`);
}
for (const id of BOOK_IDS) {
  assert.ok(existsSync(join(ROOT, 'resources/books', id, 'index.html')), `canonical book route /resources/books/${id}/ was not emitted`);
}
for (const id of ['your-first-ai-staff', 'japa-free']) {
  assert.ok(!existsSync(join(ROOT, 'resources/academy', id, 'index.html')), `retired Academy book route /resources/academy/${id}/ is still on disk`);
}

const home = read('index.html');
const blackFriday = read('blackfriday/index.html');
const aiWorkshop = read('aiworkshop/index.html');
const ahWorkshop = read('ahworkshop/index.html');
const books = read('resources/books/index.html');
const academy = read('resources/academy/index.html');
const thankYou = read('thankyou/index.html');
const sitemap = read('sitemap.xml');
const robots = read('robots.txt');

/* ---------- Black Friday: Shopify only, workshop removed ---------- */
assert.match(blackFriday, /<h1[^>]*>[^<]*Black Friday/i, 'Black Friday page needs a clear h1');
assert.match(blackFriday, /10 Black Friday/i, 'limited Shopify pack offer is missing');
assert.match(blackFriday, /\$1,000/i, 'Shopify pack reference price is missing');
assert.match(blackFriday, /\$200/i, 'Shopify pack offer price is missing');
assert.match(blackFriday, /90% OFF/i, 'Shopify pack discount is missing');
assert.doesNotMatch(blackFriday, /bf-offer--workshop/i, 'workshop offer card must be removed from the Black Friday page');
assert.doesNotMatch(blackFriday, /data-workshop-checkout/i, 'workshop checkout trigger must be removed from the Black Friday page');
assert.match(blackFriday, /data-offer-modal-open/i, 'Shopify offer modal trigger is missing');
assert.match(blackFriday, /role="dialog"/, 'offer modal dialog semantics are missing');
assert.match(blackFriday, /REPLACE_WITH_KIT_BF2026_FORM_ID/, 'Kit form placeholder must be visible in generated configuration');
assert.match(blackFriday, /https:\/\/selar\.com\/189697cp9i/, 'Shopify Selar payment URL is missing');
assert.match(blackFriday, /BF2026_shopify/, 'Kit tag configuration is missing');

/* ---------- AI for Founders workshop ---------- */
assert.match(aiWorkshop, /AI for Founders/i, 'AI workshop page is missing its renamed subject');
assert.match(aiWorkshop, /\$300/i, 'AI workshop reference price is missing');
assert.match(aiWorkshop, /\$100/i, 'AI workshop offer price is missing');
assert.match(aiWorkshop, /REPLACE_WITH_WORKSHOP_SELAR_URL/, 'AI workshop Selar placeholder is missing');
assert.match(aiWorkshop, /href="\/resources\/academy\/"/, 'AI workshop page should link back to the Academy');
assert.match(academy, /AI for Founders/i, 'Academy card still uses the old workshop name');

/* ---------- Attention Hacking workshop ---------- */
assert.match(ahWorkshop, /Attention Hacking/i, 'Attention Hacking workshop page is missing its subject');
assert.match(ahWorkshop, /waitlist/i, 'Attention Hacking workshop waitlist is missing');
assert.match(ahWorkshop, /href="\/resources\/academy\/"/, 'Attention Hacking workshop page should link back to the Academy');

/* ---------- Academy: programmes only + filters + two-column card grid ---------- */
assert.match(academy, /class="chips"/, 'Academy category filter chips are missing');
assert.match(academy, /data-filter="all"/, 'Academy "All" filter is missing');
assert.match(academy, /data-filter="Bootcamps"/, 'Academy Bootcamps filter is missing');
assert.match(academy, /data-filter="Workshops"/, 'Academy Workshops filter is missing');
assert.doesNotMatch(academy, /data-filter="Self-study"/, 'Academy must not advertise a self-study book category');
assert.doesNotMatch(academy, /self-study shelves/i, 'Academy overview still promises book shelves');
assert.match(academy, /class="[^"]*acad-grid/, 'Academy programme grid is missing');
const programmeCards = academy.split(/<article class="(?:catalogue-card )?prog-card"/).slice(1);
assert.equal(programmeCards.length, 2, 'Academy must show exactly the two courses/programmes');
for (const id of PROGRAM_IDS) {
  assert.ok(academy.includes(`href="/resources/academy/${id}/"`), `Academy grid is missing a Learn more link to ${id}`);
}
assert.match(academy, /Learn more/i, 'Academy cards need a Learn more CTA');
assert.doesNotMatch(academy, /class="[^"]*book-card/, 'Book cards must be removed from Academy');
assert.doesNotMatch(academy, /data-book=/, 'Book mockups must be removed from Academy');
assert.doesNotMatch(academy, /href="\/resources\/books\/(?:your-first-ai-staff|japa-free)\//, 'Academy must not link to duplicate book landing pages');

/* ---------- programme detail pages stay under Academy ---------- */
const programmeTitles = { 'ai-for-business': 'AI for Founders', 'attention-hacking': 'Advanced Attention Hacking Bootcamp' };
for (const id of PROGRAM_IDS) {
  const detail = read(`resources/academy/${id}/index.html`);
  assert.match(detail, /href="\/resources\/academy\/"/, `${id} programme detail page must link back to the Academy`);
  const currentCrumb = detail.match(/<span aria-current="page">([^<]+)<\/span>/)?.[1];
  assert.equal(currentCrumb, programmeTitles[id], `${id} breadcrumb must show the programme title, not its slug`);
}

/* ---------- Books: overview + category filters + two-column 3D media cards ---------- */
assert.match(books, /class="chips"/, 'Books category filter chips are missing');
for (const filter of ['all', 'Attention', 'AI', 'Japa']) {
  assert.match(books, new RegExp(`data-filter="${filter}"`), `Books "${filter}" filter is missing`);
}
assert.match(books, /aria-pressed="true"/, 'Books filters need an explicit selected state');
assert.match(books, /class="[^"]*books-grid/, 'Books catalogue grid is missing');
assert.match(catalogueCss, /\.catalogue-grid\{[^}]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/, 'catalogue grid must use two columns on desktop');
assert.match(catalogueCss, /@media\(max-width:760px\)\{\s*\.catalogue-grid\{grid-template-columns:1fr\}/, 'catalogue grid must collapse to one column on mobile');
assert.doesNotMatch(books, /class="shelf-item/, 'the old alternating Books shelf must be retired');
const bookCards = books.split(/<article class="(?:catalogue-card )?book-card"/).slice(1);
assert.equal(bookCards.length, 3, 'Books must show all three titles as media cards');
for (const id of BOOK_IDS) {
  const card = bookCards.find(part => part.includes(`data-book="${id}"`));
  assert.ok(card, `Books grid is missing the ${id} card`);
  assert.match(card, /class="book3d"/, `${id} card must use the floating Three.js mockup`);
  assert.match(card, /book3d__fallback/, `${id} card must retain a no-WebGL image fallback`);
  assert.ok(card.includes(`href="/resources/books/${id}/"`), `${id} card is missing its canonical Learn more link`);
  assert.match(card, /Learn more/i, `${id} card needs a Learn more CTA`);
}
assert.match(books, /href="\/assets\/books\/attention-hacking\.pdf"[^>]* download/, 'Attention Hacking card needs a direct PDF access link');
assert.ok(bookCards.some(card => /href="https:\/\/wa\.me\/2348111417027\?text=/.test(card) && /Buy on WhatsApp/.test(card)), 'paid book cards need direct WhatsApp access links');

/* ---------- Books own their canonical breadcrumbs ---------- */
for (const id of BOOK_IDS) {
  const detail = read(`resources/books/${id}/index.html`);
  const crumbs = detail.match(/<nav class="crumbs"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.match(crumbs, /href="\/resources\/books\/"/, `${id} breadcrumb must link to Books`);
  assert.doesNotMatch(crumbs, /href="\/resources\/academy\/"/, `${id} breadcrumb must not link to Academy`);
}

/* ---------- thank-you page (unchanged guarantees) ---------- */
assert.match(thankYou, /<meta name="robots" content="noindex[^"]*"/, 'thank-you page must be noindex');
assert.doesNotMatch(thankYou, /href="\/thankyou\/"/, 'thank-you page must not link to itself in navigation');
assert.match(thankYou, /https:\/\/wa\.me\/2348111417027/, 'thank-you page must use Jordan’s WhatsApp number');
assert.match(thankYou, /coupon/i, 'thank-you page must explain coupon redemption');

/* ---------- sitemap + robots ---------- */
assert.match(sitemap, /https:\/\/nwajdee\.github\.io\/blackfriday\//, 'Black Friday page must be in sitemap');
assert.match(sitemap, /https:\/\/nwajdee\.github\.io\/aiworkshop\//, 'AI workshop page must be in sitemap');
assert.match(sitemap, /https:\/\/nwajdee\.github\.io\/ahworkshop\//, 'Attention Hacking workshop page must be in sitemap');
assert.match(sitemap, /https:\/\/nwajdee\.github\.io\/resources\/academy\//, 'Academy page must be in sitemap');
assert.match(sitemap, /https:\/\/nwajdee\.github\.io\/resources\/books\//, 'Books page must be in sitemap');
for (const id of BOOK_IDS) {
  assert.match(sitemap, new RegExp(`https:\\/\\/nwajdee\\.github\\.io\\/resources\\/books\\/${id}\\/`), `canonical ${id} book page must be in sitemap`);
}
assert.doesNotMatch(sitemap, /\/resources\/academy\/(?:your-first-ai-staff|japa-free)\//, 'retired Academy book routes must not be in sitemap');
assert.doesNotMatch(sitemap, /\/thankyou\//, 'thank-you page must be excluded from sitemap');
assert.match(robots, /Disallow: \/thankyou\//, 'thank-you page must be disallowed in robots.txt');

/* ---------- navigation: Academy owns both workshop links on desktop + mobile ---------- */
const desktopAcademy = blackFriday.match(/<div class="nav-drop__group">[\s\S]*?href="\/resources\/academy\/"[\s\S]*?<div class="nav-drop__sub"[\s\S]*?<\/div>\s*<\/div>/)?.[0];
assert.ok(desktopAcademy, 'desktop Academy navigation group is missing');
assert.match(desktopAcademy, /href="\/aiworkshop\/"/, 'AI Workshop must be nested under Academy on desktop');
assert.match(desktopAcademy, /href="\/ahworkshop\/"/, 'AH Workshop must be nested under Academy on desktop');
assert.match(desktopAcademy, /AH Workshop/, 'desktop navigation must use the AH Workshop label');
assert.doesNotMatch(desktopAcademy, />Bootcamp</, 'desktop Academy submenu must not use the old Bootcamp label');
const mobileAcademy = blackFriday.match(/<div class="menu__academy">[\s\S]*?href="\/resources\/academy\/"[\s\S]*?<div class="menu__academy__sub"[\s\S]*?<\/div>\s*<\/div>/)?.[0];
assert.ok(mobileAcademy, 'mobile Academy navigation group is missing');
assert.match(mobileAcademy, /href="\/aiworkshop\/"/, 'AI Workshop must be nested under Academy on mobile');
assert.match(mobileAcademy, /href="\/ahworkshop\/"/, 'AH Workshop must be nested under Academy on mobile');
assert.match(mobileAcademy, /AH Workshop/, 'mobile navigation must use the AH Workshop label');
assert.match(catalogueCss, /\.menu__academy__sub a\{[^}]*display:inline-flex;[^}]*align-items:center;[^}]*min-height:44px/, 'mobile Academy workshop links need 44px touch targets');
assert.match(ahWorkshop, /<span aria-current="page">AH Workshop<\/span>/, 'Attention Hacking workshop breadcrumb must use AH Workshop');

/* ---------- homepage annotation + global workshop name ---------- */
assert.doesNotMatch(home, /No handoffs\. One accountable result\./, 'the annotated homepage sentence must be removed');
assert.match(aiWorkshop, /AI for Founders/i, 'the renamed workshop must be visible');
assert.doesNotMatch(read('src/data.mjs'), /AI for Business/i, 'the old workshop name remains in content data');
assert.doesNotMatch(read('build.mjs'), /AI for Business/i, 'the old workshop name remains in build metadata');
assert.doesNotMatch(read('src/site.js'), /AI for Business/i, 'the old workshop name remains in client code');
const htmlFiles = [];
function collectHtml(dir, relative = '') {
  for (const entry of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const path = relative ? relative + '/' + entry.name : entry.name;
    if (entry.isDirectory()) collectHtml(join(dir, entry.name), path);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(path);
  }
}
collectHtml('');
assert.doesNotMatch(htmlFiles.map(read).join('\n'), /AI for Business/i, 'the old workshop name remains in generated or source HTML');

/* ---------- JS syntax + Three.js runtime budget ---------- */
const siteJs = read('src/site.js');
assert.doesNotMatch(siteJs, /fromScene\(es,\.05\)/, 'book environment blur must stay within Three.js PMREM sample budget');
const jsCheck = run(process.execPath, ['--check', 'src/site.js']);
assert.equal(jsCheck.status, 0, `site.js syntax check failed:\n${jsCheck.stderr}`);

console.log('CATALOGUE / BLACK FRIDAY VERIFICATION OK');
