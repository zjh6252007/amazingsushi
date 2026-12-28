// Shared by GitHub Actions and the Vercel build. No packages or credentials required.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { posix, sep } from 'node:path';
import { Script } from 'node:vm';

const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
assert.equal(config.outputDirectory, 'public');
const redirects = config.redirects.filter(rule => rule.source === '/order.html');
assert.equal(redirects.length, 1, 'Keep normal takeout separate from the QR redirect');
assert.deepEqual(redirects[0].has, [{ type: 'query', key: 'qr', value: '1' }]);
assert.equal(redirects[0].destination, '/qr.html');

const files = new Set(readdirSync('public', { recursive: true }).map(f => f.split(sep).join('/')));
const read = file => readFileSync('public/' + file, 'utf8');
function checkFile(file, source) {
  assert(files.has(file), source + ': missing or incorrectly capitalized path ' + file);
  const info = statSync('public/' + file);
  assert(info.isFile() && info.size > 0, source + ': invalid file ' + file);
}

function checkLink(link, from) {
  if (/^(?:[a-z]+:|\/\/|#|\?)/i.test(link)) return;
  const path = link.split(/[?#]/)[0];
  const file = posix.join(path.startsWith('/') ? '.' : posix.dirname(from), path);
  checkFile(file, from);
}

for (const page of ['index.html', 'menu.html', 'order.html', 'qr.html', 'drinks.html', 'privacy.html', 'terms.html']) {
  checkFile(page, 'Site');
  const html = read(page);
  for (const [, url] of html.matchAll(/\b(?:src|href|poster)=["']([^"']+)["']/gi)) checkLink(url, page);
  for (const [, set] of html.matchAll(/\bsrcset=["']([^"']+)["']/gi)) {
    for (const entry of set.split(',')) checkLink(entry.trim().split(/\s+/)[0], page);
  }
}

// The waitlist may only send texts while these two pages say this, word for word.
const required = {
  'privacy.html': ['All the above categories exclude text messaging originator opt-in data and consent; '
    + 'this information won\u2019t be shared with any third parties.'],
  'terms.html': ['Message frequency varies.', 'Message and data rates may apply.', 'Reply STOP', 'Reply HELP',
    'Wireless carriers are not liable for delayed or undelivered messages.']
};
for (const [page, sentences] of Object.entries(required)) {
  for (const words of sentences) assert(read(page).includes(words), page + ': keep the sentence "' + words + '"');
}
for (const page of ['index.html', 'menu.html', 'order.html', 'privacy.html', 'terms.html']) {
  for (const link of ['privacy.html', 'terms.html']) {
    assert(read(page).includes('href="' + link + '"'), page + ': keep the link to ' + link + ' in the footer');
  }
}

const window = {};
for (const file of files) {
  if (file.endsWith('.css')) {
    for (const [, url] of read(file).matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) checkLink(url, file);
  }
  if (file.endsWith('.js')) new Script(read(file), { filename: file });
}
for (const name of ['ayce-menu.js', 'ayce-es.js', 'menu-data.js']) {
  const script = new Script(read('assets/js/' + name), { filename: name });
  script.runInNewContext({ window }, { timeout: 2000 });
}
assert(window.AMAZING_MENU.some(section => section.id === 'apps-kitchen' && section.items.length));
const takeout = read('order.html');
const dineIn = read('qr.html');
assert(takeout.includes('menu-data.js') && !takeout.includes('ayce-menu.js'), 'Check takeout catalog');
assert(!dineIn.includes('menu-data.js') && /ayce-menu\.js[\s\S]*ayce-es\.js[\s\S]*qr-menu\.js/.test(dineIn),
  'Check QR catalog and language script order');

// Bar menu: reached from the QR menu, separate from both food catalogs, and bilingual like the QR menu.
const bar = read('drinks.html');
assert(dineIn.includes('<a class="promo" href="drinks.html">') && bar.includes('href="qr.html"'),
  'Keep the bar menu card on the QR menu and the way back from the bar menu');
assert(!bar.includes('menu-data.js') && !bar.includes('ayce-menu.js'), 'Keep the food catalogs off the bar menu');
for (const [page, html] of [['qr.html', dineIn], ['drinks.html', bar]]) {
  for (const [, name, es] of html.matchAll(/\bdata-(es(?:-label|-alt)?)="([^"]*)"/g)) {
    assert(es.trim(), page + ': empty Spanish text in data-' + name);
  }
}
// "50 %" and "50%", or "750 ml" and "750&nbsp;ml", are the same amount.
const amounts = text => (text.replace(/&nbsp;|\u00a0/g, ' ').match(/\$\d+(?:\.\d+)?|\d+ ?(?:%|ml)/g) || [])
  .map(amount => amount.replace(' ', ''));
for (const [, es, en] of bar.matchAll(/\bdata-es="([^"]*)"[^>]*>([^<]*)</g)) {
  assert.deepEqual(amounts(es), amounts(en), 'drinks.html: prices or sizes differ between "' + en + '" and "' + es + '"');
}
for (const [, id] of bar.matchAll(/\bhref="#([^"]+)"/g)) {
  assert(bar.includes(' id="' + id + '"'), 'drinks.html: the jump link #' + id + ' has no section');
}
// Its soft drinks are the Drinks section of the QR menu: the same names in both languages. Change both together.
const [, softDrinks = ''] = bar.match(/ id="soft-drinks"[\s\S]*?<ul[^>]*>([\s\S]*?)<\/ul>/) || [];
assert.equal(
  [...softDrinks.matchAll(/<strong class="drink-name"(?: data-es="([^"]*)")?>([^<]*)</g)]
    .map(([, es, en]) => en + ' = ' + (es || en)).join(', '),
  window.getDineInMenu('dinner').find(section => section.id === 'drinks').items
    .map(dish => dish.name + ' = ' + window.ayceSpanish.dish(dish, 'drinks', 'dinner').name).join(', '),
  'drinks.html: Soft drinks must list the Drinks section of the QR menu (ayce-menu.js, Spanish in ayce-es.js)');

// QR menu script: every element it looks up by id must be on the page, or the menu stops loading.
// The holiday card is optional. While it is on the page it starts hidden, carries its dates and has its sheet.
const qrScript = read('assets/js/qr-menu.js');
for (const [, id] of qrScript.matchAll(/\bbyId\('([^']+)'\)/g)) {
  assert(dineIn.includes(' id="' + id + '"'), 'qr.html: qr-menu.js needs the element #' + id);
}
const [card] = dineIn.match(/<button\b[^>]*\bid="holiday-card"[^>]*>/) || [];
if (card) {
  const [, from] = card.match(/\bdata-from="(\d{4}-\d\d-\d\d)"/) || [];
  const [, until] = card.match(/\bdata-until="(\d{4}-\d\d-\d\d)"/) || [];
  assert(from && until && from <= until, 'qr.html: check data-from and data-until (YYYY-MM-DD) on #holiday-card');
  assert(/\shidden[\s>]/.test(card) && dineIn.includes('<dialog id="holiday"'),
    'qr.html: #holiday-card must start hidden and keep its #holiday sheet');
}
const [, dinnerDays] = qrScript.match(/DINNER_ALL_DAY\s*=\s*\[([^\]]*)\]/) || [];
assert(dinnerDays !== undefined && /^\s*('\d\d-\d\d'\s*(,\s*|$))*$/.test(dinnerDays),
  'qr-menu.js: DINNER_ALL_DAY lists Orlando dates as MM-DD');

const sectionOrder = {
  lunch: 'soups starters sushi rolls kids dessert drinks special hibachi tempura fried-rice udon soba',
  dinner: 'soups starters sushi sashimi rolls kids drinks special hibachi tempura fried-rice udon soba dessert'
};
for (const [meal, order] of Object.entries(sectionOrder)) {
  const sections = window.getDineInMenu(meal);
  assert.equal(sections.map(section => section.id).join(' '), order, meal + ': check AS v12 section order');
  let total = 0;
  for (const { id, items } of sections) {
    assert(items.length && new Set(items.map(d => d.name)).size === items.length, id + ': empty or duplicate items');
    for (const dish of items) {
      const label = meal + '/' + id + ': ' + dish.name;
      const es = window.ayceSpanish.dish(dish, id, meal);
      assert(dish.name && es.name, label);
      assert.deepEqual(dish.portion.match(/\d+/g), es.portion.match(/\d+/g), label);
      if (dish.photo) checkFile('assets/img/menu-demo/' + dish.photo + '.webp', label);
      const pieces = dish.photo.match(/-(\d+)-pcs$/);
      if (pieces) assert(dish.portion.startsWith(pieces[1] + ' pcs'), label + ': portion/photo mismatch');
      if (id === 'sushi' || id === 'sashimi') assert.equal(dish.portion, '1 pc', label);
      total++;
    }
  }
  assert.equal(total, meal === 'lunch' ? 102 : 164, meal + ': check menu size against AS v12');
  console.log(meal + ': ' + total + ' dishes checked (EN/ES)');
}
console.log('Static site and printed QR entry checks passed.');
