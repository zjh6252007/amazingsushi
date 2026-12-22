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

for (const page of ['index.html', 'menu.html', 'order.html', 'qr.html']) {
  checkFile(page, 'Site');
  const html = read(page);
  for (const [, url] of html.matchAll(/\b(?:src|href|poster)=["']([^"']+)["']/gi)) checkLink(url, page);
  for (const [, set] of html.matchAll(/\bsrcset=["']([^"']+)["']/gi)) {
    for (const entry of set.split(',')) checkLink(entry.trim().split(/\s+/)[0], page);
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
