import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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
const work = read('work/index.html');
const jmks = read('work/jmks/index.html');
const sitemap = read('sitemap.xml');
const robots = read('robots.txt');

/* ---------- work case pages omit outcome blocks ---------- */
const workCasePages = readdirSync(join(ROOT, 'work'), { withFileTypes: true })
  .filter(entry => entry.isDirectory() && existsSync(join(ROOT, 'work', entry.name, 'index.html')))
  .map(entry => entry.name + '/index.html');
assert.ok(workCasePages.length > 0, 'work case pages must exist');
for (const path of workCasePages) {
  const html = read('work/' + path);
  assert.doesNotMatch(html, /class="case-outcome"/, `${path} must not render an outcome block`);
  assert.doesNotMatch(html, /id="caseOutcome"/, `${path} must not populate an outcome block`);
}

/* ---------- JMK's Hair: first showcase + accurate scope + captured media ---------- */
const recentBlock = home.match(/<div id="recentRows">([\s\S]*?)<\/div>\s*<div class="work-rows__foot"/)?.[1] || '';
const recentIds = Array.from(recentBlock.matchAll(/<a class="work-row" data-id="([^"]+)"/g), match => match[1]);
assert.equal(recentIds[0], 'jmks', 'JMK\'s Hair must be the first recent-work row on the homepage');
assert.equal(recentIds.filter(id => id === 'jmks').length, 1, 'JMK\'s Hair must appear exactly once in recent work');
assert.ok(recentBlock.includes('src="/assets/work/jmks-cover.jpg"'), 'the homepage recent-work row must use the captured JMK\'s Hair cover');
const cardsBlock = work.match(/<section class="cards wrap" id="cards">([\s\S]*?)<\/section>/)?.[1] || '';
const cardIds = Array.from(cardsBlock.matchAll(/<article class="card" data-id="([^"]+)"/g), match => match[1]);
assert.equal(cardIds[0], 'jmks', 'JMK\'s Hair must be the first showcase card on the Work page');
assert.equal(cardIds.filter(id => id === 'jmks').length, 1, 'JMK\'s Hair must appear exactly once on the Work page');
assert.ok(cardsBlock.includes('src="/assets/work/jmks-cover.jpg"'), 'the Work showcase card must use the captured JMK\'s Hair cover');
assert.match(jmks, /id="caseRole">Storefront Design · Social Creative · Media Buying<\/p>/, 'JMK\'s role must name only storefront design, social creative and media buying');
assert.match(jmks, /id="caseCredit">Storefront design, social creative &amp; media buying: Jordan Nwachukwu<\/p>/, 'JMK\'s credit line must match the confirmed scope');
assert.match(jmks, /id="caseLocation">Indianapolis, United States<\/p>/, 'JMK\'s case page must show Indianapolis, United States');
assert.match(jmks, /id="caseYear">2018<\/p>/, 'JMK\'s case page must show 2018');
assert.doesNotMatch(jmks, /Design &amp; code: Jordan Nwachukwu/, 'JMK\'s case page must not claim design and code');
assert.doesNotMatch(jmks, /Design · Build · Content/, 'the old unsupported JMK\'s role must be removed');
assert.match(jmks, /A hair and beauty storefront shaped around product discovery and campaign-led merchandising\./, 'JMK\'s description must reflect storefront and campaign work');
assert.match(jmks, /href="https:\/\/jmkshair\.com"/, 'JMK\'s case page must link to the live storefront');
for (const tag of ['Ecommerce', 'Beauty', 'Storefront', 'Social Creative', 'Media Buying']) {
  assert.ok(jmks.includes('>' + tag + '</span>'), `JMK\'s case page is missing the ${tag} tag`);
}
const jmksMedia = [
  'cover.jpg', 'detail.jpg', 'full.jpg', 'm1.jpg', 'm2.jpg', 'm3.jpg',
  'tour.mp4', 'flow.mp4', 'poster.jpg', 'loop.gif'
];
for (const file of jmksMedia) {
  const path = join(ROOT, 'assets/work', 'jmks-' + file);
  assert.ok(existsSync(path), `JMK\'s media asset ${file} is missing`);
  assert.ok(statSync(path).size > 1024, `JMK\'s media asset ${file} is empty or truncated`);
}
for (const file of ['tour.mp4', 'flow.mp4']) {
  assert.ok(jmks.includes('/assets/work/jmks-' + file), `JMK\'s case page must use the captured ${file}`);
}
assert.ok(jmks.includes('class="screen screen--portrait"'), 'the mobile recording needs a portrait presentation instead of a cropped desktop frame');

/* ---------- Black Friday: Shopify only, workshop removed ---------- */
assert.match(blackFriday, /<h1[^>]*>[^<]*Black Friday/i, 'Black Friday page needs a clear h1');
const heroTitle = blackFriday.match(/<h1 class="bf-hero__title"[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '';
assert.equal(heroTitle, 'Own a $1000 shopify store for just $200 this black friday', 'Black Friday hero must use the requested headline');
assert.doesNotMatch(heroTitle, /Built to move/i, 'Black Friday hero must not include the Built to move subtitle');
const heroTitleRules = [...catalogueCss.matchAll(/\.bf-hero__title\{([^}]*)\}/g)].map(match => match[1]);
assert.equal(heroTitleRules.length, 1, 'Black Friday hero headline must inherit one responsive type scale across breakpoints');
assert.match(heroTitleRules[0], /font-size:clamp\(2\.6rem,6\.2vw,6rem\)/, 'Black Friday hero headline must use the approved responsive type scale');
const heroGridRule = catalogueCss.match(/\.bf-hero__grid\{([^}]*)\}/)?.[1] || '';
assert.match(heroGridRule, /grid-template-columns:minmax\(0,1fr\)/, 'Black Friday hero must use a centered single-column layout');
assert.match(heroGridRule, /justify-items:center/, 'Black Friday hero items must be centered horizontally');
assert.match(heroGridRule, /text-align:center/, 'Black Friday hero copy must be centered');
assert.doesNotMatch(blackFriday, /class="[^"]*\bbf-hero__facts\b[^"]*"/, 'Black Friday hero facts row must be removed');
const heroSectionEnd = blackFriday.indexOf('</section>', blackFriday.indexOf('class="bf-hero'));
const countdownIndex = blackFriday.indexOf('data-bf-countdown');
const posterIndex = blackFriday.indexOf('class="bf-offer__poster"');
assert.ok(heroSectionEnd !== -1 && countdownIndex > heroSectionEnd && posterIndex > countdownIndex, 'the countdown must sit between the hero copy and the offer poster');
assert.match(blackFriday, /role="timer"/, 'Black Friday countdown must expose timer semantics');
for (const unit of ['days', 'hours', 'minutes', 'seconds']) {
  assert.ok(blackFriday.includes('data-countdown-' + unit), `Black Friday countdown is missing the ${unit} field`);
}
assert.match(blackFriday, /offerDeadline:'2026-11-30T23:59:59-05:00'/, 'Black Friday countdown must target November 30, 2026 at 11:59:59 PM EST');
assert.match(blackFriday, /November 30, 2026/i, 'Black Friday countdown must show the expiry date');
assert.match(blackFriday, /11:59 PM EST/i, 'Black Friday countdown must show the expiry time in EST');
assert.match(blackFriday, /limited to 10 customers/i, 'limited Shopify offer availability must remain visible');
assert.match(blackFriday, /\$1,000/i, 'Shopify pack reference price is missing');
assert.match(blackFriday, /\$200/i, 'Shopify pack offer price is missing');
assert.match(blackFriday, /80% OFF/i, 'Shopify pack discount must use the requested 80% OFF badge');
const offerPosterPath = join(ROOT, 'assets/blackfriday-offer-poster.png');
assert.ok(existsSync(offerPosterPath), 'the supplied Black Friday offer poster asset is missing');
assert.ok(statSync(offerPosterPath).size > 1024, 'the Black Friday offer poster must not be empty or truncated');
assert.ok(blackFriday.includes('class="bf-offer__poster"'), 'the Shopify offer card must contain the supplied poster');
assert.ok(blackFriday.includes('src="/assets/blackfriday-offer-poster.png"'), 'the Shopify offer card must load the supplied poster asset');
assert.ok(blackFriday.includes('alt="Black Friday Shopify web design offer: save 80% on a $1,000 website for $200, limited to 10 customers."'), 'the Shopify offer poster must have descriptive alternative text');
assert.match(catalogueCss, /\.bf-offers\{[^}]*grid-template-columns:minmax\(0,1fr\)/, 'Black Friday offer section must use a single full-width column');
const offerLede = blackFriday.match(/<p class="bf-offer__lede">([\s\S]*?)<\/p>/)?.[1] || '';
assert.equal(offerLede, 'A special offer for ecommerce founders who are finally ready to launch a live storefront for their business', 'Shopify offer introduction must use the requested copy');
const offerBodyRule = catalogueCss.match(/\.bf-offer__body\{([^}]*)\}/)?.[1] || '';
const offerPriceRule = catalogueCss.match(/\.bf-price\{([^}]*)\}/)?.[1] || '';
assert.match(offerBodyRule, /align-items:center/, 'Black Friday offer body content must be centered horizontally');
assert.match(offerBodyRule, /text-align:center/, 'Black Friday offer body copy must be centered');
assert.match(offerPriceRule, /justify-content:center/, 'Black Friday offer price row must be centered');
assert.doesNotMatch(blackFriday, /bf-offer--workshop/i, 'workshop offer card must be removed from the Black Friday page');
assert.doesNotMatch(blackFriday, /data-workshop-checkout/i, 'workshop checkout trigger must be removed from the Black Friday page');
assert.match(blackFriday, /data-offer-modal-open/i, 'Shopify offer modal trigger is missing');
assert.match(blackFriday, /role="dialog"/, 'offer modal dialog semantics are missing');
const modalTitle = blackFriday.match(/<h2 class="bf-modal__title"[^>]*>([\s\S]*?)<\/h2>/)?.[1] || '';
const modalDesc = blackFriday.match(/<p class="bf-modal__desc"[^>]*>([\s\S]*?)<\/p>/)?.[1] || '';
const modalTitleRule = catalogueCss.match(/\.bf-modal__title\{([^}]*)\}/)?.[1] || '';
const modalDescRule = catalogueCss.match(/\.bf-modal__desc\{([^}]*)\}/)?.[1] || '';
assert.doesNotMatch(modalTitle, /<br\s*\/?>/i, 'offer modal heading must not contain a line break');
assert.match(modalTitleRule, /text-align:center/, 'offer modal heading must be centered');
assert.match(modalTitleRule, /text-wrap:nowrap/, 'offer modal heading must remain on one line');
assert.equal(modalDesc, 'Fill in your details below to access the offer', 'offer modal subheading must use the requested copy');
assert.match(modalDescRule, /text-align:center/, 'offer modal subheading must be centered');
assert.doesNotMatch(blackFriday, /By continuing, you agree to receive emails/i, 'offer modal must not include the email consent text');
assert.doesNotMatch(blackFriday, /class="bf-modal__fine"/, 'offer modal consent block must be removed');
assert.match(blackFriday, /kitFormId:'10256435'/, 'Shopify offer modal must use the underlying form ID from the supplied Kit embed');
assert.doesNotMatch(blackFriday, /kitFormId:'089c94f8ad'/, 'Shopify offer modal must not use the Kit embed UID as the form ID');
assert.doesNotMatch(blackFriday, /REPLACE_WITH_KIT_BF2026_FORM_ID/, 'Shopify offer modal must not retain the Kit form placeholder');
assert.match(blackFriday, /https:\/\/selar\.com\/189697cp9i/, 'Shopify Selar payment URL is missing');
assert.match(blackFriday, /kitTag:'BF2026_shopify'/, 'Kit tag configuration must use the exact BF2026_shopify name');

const processBlock = blackFriday.match(/<section class="bf-process wrap"[\s\S]*?<\/section>/)?.[0] || '';
const processIntro = processBlock.match(/<div class="bf-process__head"[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/)?.[1] || '';
const stepCopy = Array.from(processBlock.matchAll(/<div class="bf-step"[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/g), match => match[1]);
assert.equal(processIntro, 'Three simple steps from Offer application to finally getting the Shopify website your brand deserves', 'Black Friday process intro must use the requested copy');
assert.deepEqual(stepCopy, [
  'Fill the short offer application form.',
  'Checkout and purchase the $200 offer if still available.',
  'Send your payment confirmation to receive your website project kickoff details.'
], 'Black Friday process steps must use the requested copy');
const offerTerms = blackFriday.match(/<section class="bf-terms wrap"[\s\S]*?<\/section>/)?.[0] || '';
assert.ok(offerTerms.includes('Only 10 Shopify offer slots are available and will be offer strictly on first come first served basis. Terms and conditions apply. Final scope, store requirements and timeline are confirmed before kickoff.'), 'Black Friday offer notes must use the requested availability terms');
const homeRecentSection = home.match(/<section class="work-rows wrap"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
const blackFridayRecentSection = blackFriday.match(/<section class="work-rows wrap"[^>]*>[\s\S]*?<\/section>/)?.[0] || '';
assert.ok(blackFridayRecentSection, 'Black Friday page must include the Recent Works section from the homepage');
const normalizeMarkup = html => html.replace(/\s+/g, ' ').trim();
assert.equal(normalizeMarkup(blackFridayRecentSection), normalizeMarkup(homeRecentSection), 'Black Friday Recent Works must reuse the same section markup as the homepage');
const blackFridayRecentIds = Array.from(blackFridayRecentSection.matchAll(/<a class="work-row" data-id="([^"]+)" href="\/work\/([^"]+)\/"/g), match => match[1]);
assert.deepEqual(blackFridayRecentIds, recentIds, 'Black Friday Recent Works must show the same projects in the same order as the homepage');
for (const match of blackFridayRecentSection.matchAll(/<a class="work-row" data-id="([^"]+)" href="\/work\/([^"]+)\/"/g)) {
  assert.equal(match[1], match[2], `Black Friday Recent Works link for ${match[1]} must open its matching case page`);
}
const offerTermsEnd = blackFriday.indexOf('</section>', blackFriday.indexOf('<section class="bf-terms'));
const recentSectionIndex = blackFriday.indexOf('<section class="work-rows wrap"');
assert.ok(offerTermsEnd !== -1 && recentSectionIndex > offerTermsEnd, 'Recent Works must follow the Black Friday Offer notes section');
assert.equal(blackFriday.slice(offerTermsEnd + '</section>'.length, recentSectionIndex).trim(), '', 'Recent Works must sit immediately after Offer notes with no intervening content');
assert.doesNotMatch(blackFriday, /bf-offer__foot/, 'the offer card process footer must be removed');
assert.doesNotMatch(blackFriday, /bf-offer__note/, 'the offer card Selar and WhatsApp note must be removed');
assert.doesNotMatch(blackFriday, /bfSetupNote/, 'the Black Friday setup warning must be removed');
assert.ok(blackFriday.includes('<span>Unlock black Friday offer</span>'), 'the offer modal submit button must use the requested label');
assert.doesNotMatch(blackFriday, /bf-modal__safe/, 'the offer modal Selar checkout caption must be removed');

/* ---------- AI for Founders workshop ---------- */
const aiWorkshopHeading = aiWorkshop.match(/<h1 class="ws-hero__title"[^>]*>([\s\S]*?)<\/h1>/)?.[1] || '';
assert.equal(aiWorkshopHeading, 'AI for Founders', 'AI workshop hero heading must use the requested name only');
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
const paidBookCheckoutUrls = {
  'your-first-ai-staff': 'https://selar.com/23x8m2q258',
  'japa-free': 'https://selar.com/j9o17e34e7'
};
const buyLinks = html => html.split('</a>')
  .filter(part => part.includes('<span>Buy Now · $11 or N15,000</span>'))
  .map(part => part.slice(part.lastIndexOf('<a ')))
  .map(part => part.match(/href="([^"]+)"/)?.[1])
  .filter(Boolean);
for (const id of ['your-first-ai-staff', 'japa-free']) {
  const checkoutUrl = paidBookCheckoutUrls[id];
  const card = bookCards.find(part => part.includes(`data-book="${id}"`));
  assert.ok(card, `paid book card ${id} is missing`);
  assert.match(card, /<span>Buy Now · \$11 or N15,000<\/span>/, `${id} card must show Buy Now before the updated price`);
  assert.doesNotMatch(card, /Buy on WhatsApp/, `${id} card must not mention WhatsApp in its buy button`);
  assert.deepEqual(buyLinks(card), [checkoutUrl], `${id} catalogue Buy Now must use its Selar checkout`);
  const detail = read(`resources/books/${id}/index.html`);
  assert.match(detail, /<span>Buy Now · \$11 or N15,000<\/span>/, `${id} detail page must use the updated buy button`);
  assert.doesNotMatch(detail, /Buy on WhatsApp/, `${id} detail page must not mention WhatsApp in its buy button`);
  assert.deepEqual(buyLinks(detail), [checkoutUrl, checkoutUrl, checkoutUrl], `${id} hero, sticky bar and offer Buy Now buttons must all use its Selar checkout`);
  const offerSafe = detail.match(/<p class="offer__safe mono">([\s\S]*?)<\/p>/)?.[1] || '';
  assert.match(offerSafe, /Purchase on Selar/, `${id} offer note must match its Selar checkout`);
  assert.ok(detail.includes('$11 or N15,000'), `${id} detail page must show the updated price`);
  if (id === 'your-first-ai-staff') {
    assert.ok(detail.includes('<title>Your First AI Employee - $11 or N15,000 - Jordan Nwachukwu</title>'), 'the renamed book must use Your First AI Employee in its page title');
  }
  if (id === 'japa-free') {
    assert.ok(detail.includes('<title>Japa for free - $11 or N15,000 - Jordan Nwachukwu</title>'), 'the renamed book must use Japa for free in its page title');
  }
}
assert.doesNotMatch(read('src/data.mjs'), /Your First AI Staff|JAPA FREE/, 'old paid-book titles remain in the content data');
assert.doesNotMatch(read('src/data.mjs'), /₦9,900|₦15,000/, 'stale paid-book prices remain in the content data');
assert.doesNotMatch(read('build.mjs'), /Your First AI Staff|JAPA FREE/, 'old paid-book titles remain in generated metadata');
assert.doesNotMatch(read('build.mjs'), /₦9,900|₦15,000/, 'stale paid-book prices remain in generated metadata');

/* ---------- Books own their canonical breadcrumbs ---------- */
for (const id of BOOK_IDS) {
  const detail = read(`resources/books/${id}/index.html`);
  const crumbs = detail.match(/<nav class="crumbs"[\s\S]*?<\/nav>/)?.[0] || '';
  assert.match(crumbs, /href="\/resources\/books\/"/, `${id} breadcrumb must link to Books`);
  assert.doesNotMatch(crumbs, /href="\/resources\/academy\/"/, `${id} breadcrumb must not link to Academy`);
}

/* ---------- thank-you page ---------- */
assert.match(thankYou, /<meta name="robots" content="noindex[^"]*"/, 'thank-you page must be noindex');
assert.doesNotMatch(thankYou, /href="\/thankyou\/"/, 'thank-you page must not link to itself in navigation');
assert.match(thankYou, /https:\/\/wa\.me\/2348111417027/, 'thank-you page must use Jordan’s WhatsApp number');
assert.ok(thankYou.includes('Congratulations! You now have access to my Black Friday Shopify website offer. Click the button below to complete your purchase by sending me your payment confirmation on WhatsApp, activate your coupon and get your website project kickoff details.'), 'thank-you page must use the requested purchase copy');
assert.ok(thankYou.includes('Send me your Selar receipt and I will confirm your coupon and next steps on WhatsApp.'), 'thank-you page must use the requested receipt note');
assert.doesNotMatch(thankYou, /View both offers/, 'the secondary View both offers link must be removed');
const whatsappButton = thankYou.match(/<a class="btn btn--solid"[^>]*href="https:\/\/wa\.me\/2348111417027[^"]*"[^>]*>([\s\S]*?)<\/a>/)?.[1] || '';
assert.match(whatsappButton, /<svg[^>]*class="wa-icon"[^>]*>[\s\S]*?<\/svg>\s*<span>complete your purchase<\/span>/, 'the WhatsApp icon must precede the complete your purchase label');
const arrowIconSize = catalogueCss.match(/\.arr\{width:([^;]+);height:([^;]+)/)?.slice(1);
const whatsappIconSize = catalogueCss.match(/\.btn \.wa-icon\{width:([^;]+);height:([^;]+)/)?.slice(1);
assert.deepEqual(whatsappIconSize, arrowIconSize, 'thank-you WhatsApp icon must match the standard button arrow size');
assert.doesNotMatch(catalogueCss, /\.bf-thanks__note\{[^}]*text-transform:uppercase/, 'thank-you receipt note must preserve sentence case');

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
