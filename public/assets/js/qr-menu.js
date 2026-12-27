/* Read-only dine-in menu. No takeout catalog, basket or checkout. */
(() => {
  'use strict';
  // Orlando dates (MM-DD) with the dinner menu and pricing all day, whatever the weekday.
  // Keep in step with the rules in qr.html and the holiday notice.
  const DINNER_ALL_DAY = ['12-25', '01-01'];

  const byId = id => document.getElementById(id);
  const tools = byId('tools');
  const filters = byId('filters');
  const query = byId('query');
  const sections = byId('sections');
  const detail = byId('detail');
  const rules = byId('rules');
  // Seasonal and optional: qr.html can drop the holiday card and its sheet when the season is over.
  const holiday = document.querySelector('#holiday');
  const holidayCard = document.querySelector('#holiday-card');
  const meals = document.querySelector('.meals');
  const spanish = window.ayceSpanish;
  const languageBar = document.querySelector('.languages');
  const preference = 'amazing-sushi:menu-language';
  let language = 'en';
  let meal, catalog, selected;

  function local(en, es) {
    return language === 'es' && es ? es : en;
  }

  function heading(english) {
    return local(english, spanish?.headings[english]);
  }

  // The bar menu page reads and writes the same choice.
  function savedLanguage() {
    try {
      const saved = localStorage.getItem(preference);
      if (saved === 'en' || saved === 'es') return saved;
    } catch { /* Storage may be disabled in a QR scanner. */ }
    return null;
  }

  function preferredLanguage() {
    return savedLanguage() || (/^es(-|$)/i.test(navigator.language) ? 'es' : 'en');
  }

  // The card shows from data-from to data-until (Orlando dates, YYYY-MM-DD, both included).
  function holidayNoticeDue() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      const part = type => parts.find(p => p.type === type).value;
      const today = part('year') + '-' + part('month') + '-' + part('day');
      return today >= holidayCard.dataset.from && today <= holidayCard.dataset.until;
    } catch {
      return false; // Without a reliable date, say nothing.
    }
  }

  // Keep a second copy in Sections so guests don't have to scroll back to the top.
  byId('section-list').before(languageBar.cloneNode(true));
  // The numbered rules at the top of the page also show in Prices & rules.
  rules.querySelector('.policy').append(document.querySelector('.rule-list').cloneNode(true));
  const copy = [...document.querySelectorAll('[data-es]')].map(node => [node, node.textContent]);
  const labels = [...document.querySelectorAll('[data-es-label]')].map(node => [node, node.getAttribute('aria-label')]);

  function renderLanguage(next) {
    language = next;
    document.documentElement.lang = next;
    for (const [node, en] of copy) node.textContent = local(en, node.dataset.es);
    for (const [node, en] of labels) node.setAttribute('aria-label', local(en, node.dataset.esLabel));
    for (const node of rules.querySelectorAll('.policy > [lang]')) node.hidden = node.lang !== next;
    query.placeholder = local('Search menu', 'Buscar en el menú');
    for (const button of document.querySelectorAll('.languages button')) {
      button.setAttribute('aria-pressed', String(button.value === next));
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function barLink(className, text) {
    const link = element('a', className, text);
    link.href = 'drinks.html';
    return link;
  }

  function show(dialog) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function openDish(dish, section, url, longPlate) {
    const image = byId('dish-image');
    detail.classList.toggle('long-plate', longPlate);
    image.hidden = !url;
    if (url) image.src = url;
    else image.removeAttribute('src');
    byId('dish-category').textContent = mealName() + ' · ' + section.title;
    byId('dish-name').textContent = dish.name;
    const staffName = byId('english-name');
    staffName.hidden = language !== 'es' || dish.name === dish.englishName;
    staffName.textContent = staffName.hidden ? '' : dish.englishName;
    byId('description').textContent = dish.desc;
    byId('serving').textContent = [dish.portion, dish.flags].filter(Boolean).join(' · ');
    byId('photo-note').textContent = [
      section.id === 'special' ? '' : section.note,
      url ? local('Photos are illustrative. Portions and presentation may vary.',
        'Las fotos son ilustrativas. Las porciones y la presentación pueden variar.') : '',
      local('Order with your server.', 'Haz tu pedido al mesero.')
    ].filter(Boolean).join(' ');
    show(detail);
  }

  function tile(dish, section) {
    const url = dish.photo && 'assets/img/menu-demo/' + dish.photo + '.webp';
    const longPlate = dish.photo?.startsWith('long-plates/');
    const button = element('button', url ? 'tile' : 'tile text-only');
    if (longPlate) button.classList.add('long-plate');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    if (url) {
      const img = element('img');
      img.width = longPlate ? 480 : 240;
      img.height = 240;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = () => { img.hidden = true; };
      img.src = url;
      button.append(img);
    }
    button.append(element('strong', '', dish.name));
    if (dish.portion || dish.flags) {
      const labels = element('span', 'labels');
      if (dish.portion) labels.append(element('span', '', dish.portion));
      if (dish.flags) labels.append(element('span', 'flags', dish.flags));
      button.append(labels);
    }
    if (dish.desc) button.append(element('span', 'caption', dish.desc));
    button.addEventListener('click', () => openDish(dish, section, url, longPlate));
    return button;
  }

  function normalize(text) {
    return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/krab/g, 'crab').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  function addSection(source) {
    // Keep the filter key in English so a switch never loses the selected section.
    const group = source.group || source.title;
    const section = { ...source, title: heading(source.title), note: local(source.note, spanish?.notes[source.id]) };
    const block = element('section');
    block.id = section.id;
    const head = element('div', 'heading');
    const copy = element('div');
    const title = element('h2', '', section.title);
    title.id = section.id + '-heading';
    title.tabIndex = -1;
    block.setAttribute('aria-labelledby', title.id);
    copy.append(title);
    if (section.note) copy.append(element('p', '', section.note));
    const count = element('span', 'count');
    head.append(copy, count);
    const grid = element('div', 'grid');
    const category = section.id === 'rolls'
      ? (meal === 'lunch' ? 'Classic roll rollos clásicos' : 'Regular roll rollos tradicionales')
      : [source.title, spanish?.headings[source.title]].join(' ');
    const items = section.items.map(dish => {
      const es = spanish?.dish(dish, source.id, meal);
      const index = normalize([dish.name, dish.desc, dish.portion, dish.flags, category,
        es?.name, es?.desc, es?.portion, es?.flags, group === 'Kitchen' ? 'kitchen cocina' : ''].join(' '));
      const button = tile({ ...dish, ...(language === 'es' ? es : {}), englishName: dish.name }, section);
      // Keep text-only dishes in their printed positions, even after filtering.
      grid.append(button);
      return { index, button };
    });
    block.append(head, grid);
    byId('dishes').append(block);

    const jump = element('button', '', section.title);
    jump.type = 'button';
    jump.append(element('span', 'count', String(items.length)));
    jump.addEventListener('click', () => {
      sections.close();
      reset();
      title.focus({ preventScroll: true });
      scrollToMenu(block);
    });
    byId('section-list').append(jump);
    if (source.id === 'drinks') {
      // This section lists the soft drinks. Point to the bar menu from here and from Sections.
      block.append(barLink('bar-note', local('Sake, cocktails, wine and beer are on the bar menu',
        'El sake, los cocteles, el vino y la cerveza están en el menú del bar')));
      const row = barLink('', local('Bar menu: sake, cocktails, wine & beer', 'Menú del bar: sake, cocteles, vino y cerveza'));
      const chevron = element('span', '', '›');
      chevron.setAttribute('aria-hidden', 'true');
      row.append(chevron);
      // Close the sheet first, so coming back from the bar menu shows the dishes again.
      row.addEventListener('click', () => sections.close());
      byId('section-list').append(row);
    }
    return { group, items, block, count };
  }

  function scrollToMenu(target) {
    const top = target ? target.getBoundingClientRect().top - tools.offsetHeight - 14
      : tools.parentElement.getBoundingClientRect().top;
    window.scrollBy(0, top);
  }

  function update() {
    const terms = normalize(query.value).split(' ');
    let total = 0;
    for (const filter of filters.children) {
      filter.setAttribute('aria-pressed', String(filter.value === selected));
    }
    for (const { group, items, block, count } of catalog) {
      let visible = 0;
      for (const { index, button } of items) {
        button.hidden = (selected !== '' && selected !== group) || !terms.every(word => index.includes(word));
        if (!button.hidden) visible++;
      }
      block.hidden = !visible;
      count.textContent = visible;
      total += visible;
    }
    byId('empty').hidden = total !== 0;
    const unit = total === 1 ? local(' dish', ' plato') : local(' dishes', ' platos');
    byId('summary').textContent = selected || query.value.trim()
      ? mealName() + ' · ' + total + unit + (selected ? ' · ' + heading(selected) : '') : '';
  }

  function reset() {
    query.value = '';
    selected = '';
    filters.scrollLeft = 0;
    update();
  }

  function mealName() {
    return meal === 'lunch' ? local('Lunch', 'Almuerzo') : local('Dinner', 'Cena');
  }

  function selectMeal(next, keepFilters = false) {
    meal = next;
    const lunch = next === 'lunch';
    const other = lunch ? 'dinner' : 'lunch';
    for (const button of meals.children) {
      button.setAttribute('aria-pressed', String(button.value === meal));
    }
    const hours = lunch
      ? [local('Mon–Fri, noon–3:30\u00a0pm', 'Lun–vie, 12:00–3:30\u00a0p.\u00a0m.'),
        local('On holidays, select Dinner.', 'En días festivos, elige Cena.')]
      : [local('Mon–Fri from 3:30\u00a0pm', 'Lun–vie desde las 3:30\u00a0p.\u00a0m.'),
        local('All day weekends & holidays', 'Todo el día los fines de semana y festivos')];
    byId('hours').replaceChildren(...hours.map(line => element('span', '', line)));
    const otherMenu = lunch ? 'la cena' : 'el almuerzo';
    byId('switch-menu').textContent = local('Switch to ' + other + ' menu', lunch ? 'Cambiar a la cena' : 'Cambiar al almuerzo');
    byId('try-other').textContent = local('Search ' + other + ' instead', 'Buscar en ' + otherMenu);
    byId('sections-title').textContent = local(mealName() + ' sections', 'Secciones: ' + mealName());
    byId('dishes').replaceChildren();
    byId('section-list').replaceChildren();
    filters.replaceChildren();
    catalog = window.getDineInMenu(meal).map(addSection);
    for (const group of new Set(['', ...catalog.map(entry => entry.group)])) {
      const button = element('button', '', group ? heading(group) : local('All ' + meal, 'Todo · ' + mealName()));
      button.type = 'button';
      button.value = group;
      button.addEventListener('click', () => {
        selected = group;
        update();
        filters.scrollLeft += button.getBoundingClientRect().left - filters.getBoundingClientRect().left
          - (filters.clientWidth - button.offsetWidth) / 2;
        scrollToMenu();
      });
      filters.append(button);
    }
    if (keepFilters) {
      update();
      const active = filters.querySelector('[aria-pressed="true"]');
      filters.scrollLeft = active.offsetLeft - filters.offsetLeft - (filters.clientWidth - active.offsetWidth) / 2;
    } else {
      reset();
    }
  }

  function changeLanguage(next) {
    if (next === language) return;
    // Translated headings and dish names can wrap at different points. Follow
    // the first visible dish instead of reusing a pixel offset down the page.
    const edge = tools.getBoundingClientRect().bottom;
    const tiles = [...byId('dishes').querySelectorAll('.tile')];
    const anchor = tools.getBoundingClientRect().top <= 0
      ? tiles.findIndex(tile => tile.getBoundingClientRect().bottom > edge) : -1;
    const top = tiles[anchor]?.getBoundingClientRect().top;
    renderLanguage(next);
    selectMeal(meal, true);
    if (anchor >= 0) {
      const current = byId('dishes').querySelectorAll('.tile')[anchor];
      window.scrollBy(0, current.getBoundingClientRect().top - top);
    }
    try { localStorage.setItem(preference, next); } catch { /* Keep this session usable. */ }
  }

  // Suggest a tab by Orlando time, never lock the guest into it.
  function suggestedMeal() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', month: '2-digit', day: '2-digit',
      hourCycle: 'h23', hour: 'numeric', minute: 'numeric'
    }).formatToParts(new Date());
    const part = type => parts.find(p => p.type === type).value;
    const minutes = Number(part('hour')) * 60 + Number(part('minute'));
    const lunchDay = !['Sat', 'Sun'].includes(part('weekday')) &&
      !DINNER_ALL_DAY.includes(part('month') + '-' + part('day'));
    return lunchDay && minutes >= 720 && minutes < 930 ? 'lunch' : 'dinner';
  }

  for (const button of meals.children) {
    button.addEventListener('click', () => {
      if (meal !== button.value) selectMeal(button.value);
    });
  }
  query.addEventListener('input', () => {
    update();
    scrollToMenu();
  });
  query.addEventListener('keydown', event => {
    if (event.key === 'Enter') query.blur();
  });
  byId('reset').addEventListener('click', () => {
    reset();
    scrollToMenu();
    filters.firstElementChild.focus({ preventScroll: true });
  });
  byId('try-other').addEventListener('click', () => {
    const text = query.value;
    selectMeal(meal === 'lunch' ? 'dinner' : 'lunch');
    query.value = text;
    update();
    scrollToMenu();
  });
  byId('switch-menu').addEventListener('click', () => {
    sections.close();
    selectMeal(meal === 'lunch' ? 'dinner' : 'lunch');
    document.querySelector('.lead').scrollIntoView();
  });
  byId('prices').addEventListener('click', () => show(rules));
  byId('browse').addEventListener('click', () => show(sections));
  byId('dish-image').onerror = event => { event.target.hidden = true; };
  if (holiday && holidayCard) {
    holidayCard.hidden = !holidayNoticeDue();
    holidayCard.addEventListener('click', () => show(holiday));
  }
  for (const dialog of [sections, detail, rules, holiday]) {
    if (!dialog) continue;
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  if (!window.getDineInMenu) return;
  if (spanish) {
    renderLanguage(preferredLanguage());
    for (const bar of document.querySelectorAll('.languages')) {
      for (const button of bar.children) {
        button.addEventListener('click', () => changeLanguage(button.value));
      }
      bar.hidden = false;
    }
    // Back from the bar menu, the browser can restore this page as it was left, with the old language.
    window.addEventListener('pageshow', event => {
      const saved = savedLanguage();
      if (event.persisted && saved && saved !== language) changeLanguage(saved);
    });
  }
  selectMeal(suggestedMeal());
  byId('fallback').hidden = true;
  meals.hidden = false;
  tools.hidden = false;
})();
