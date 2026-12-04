/* Amazing Sushi AYCE: takeout page (order.html).
   Builds the menu from menu-data.js and keeps the order ticket up to date.

   DEMO MODE: nothing is sent anywhere. "Place pickup order" only shows a
   confirmation on this screen. The name, phone and notes typed into the form
   never leave the browser and are not saved. */
(function () {
  'use strict';

  /* =====================================================================
     SETTINGS
     ===================================================================== */

  var DEMO = true;              // true = preview only: orders are not sent anywhere
  var TAX_RATE = 0.065;         // estimated sales tax shown on the ticket (0.065 = 6.5%)
  var PREP_MINUTES = 20;        // soonest pickup after ordering
  var SLOT_MINUTES = 15;        // spacing of the pickup times offered
  var LAST_ORDER_MINUTES = 30;  // same-day ordering stops this long before closing
  var MAX_EACH = 20;            // most of one dish in a single order

  /* ===================== end of settings ===================== */

  var menu = window.AMAZING_MENU || [];
  var hours = window.AmazingSushi || null; // opening hours, shared by main.js
  var STORE_KEY = 'amazing-sushi-order';
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var menuRoot = document.getElementById('menu');
  var catList = document.getElementById('cat-list');
  var orderEl = document.getElementById('order');
  if (!menuRoot || !catList || !orderEl || !menu.length) return;

  var demoStrip = document.getElementById('demo-strip');
  var linesEl = document.getElementById('order-lines');
  var emptyEl = document.getElementById('order-empty');
  var countEl = document.getElementById('order-count');
  var totalsEl = document.getElementById('order-totals');
  var tearEl = document.getElementById('order-tear');
  var stubEl = document.getElementById('order-stub');
  var closedEl = document.getElementById('order-closed');
  var form = document.getElementById('order-form');
  var timeSelect = document.getElementById('pickup-time');
  var nameInput = document.getElementById('cust-name');
  var phoneInput = document.getElementById('cust-phone');
  var notesInput = document.getElementById('order-notes');
  var estimateEl = document.getElementById('pickup-estimate');
  var liveEl = document.getElementById('order-live');
  var doneEl = document.getElementById('order-done');
  var sideEl = document.getElementById('order-side');
  var barWrap = document.getElementById('order-bar-wrap');
  var bar = document.getElementById('order-bar');

  var dishes = {};      // id -> dish
  var menuControls = {}; // id -> the quantity control in the menu
  var order = {};       // id -> quantity
  var ticketInView = false;

  /* ---------- Small helpers ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#i-' + name);
    svg.appendChild(use);
    return svg;
  }

  function slug(text) {
    return String(text).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function cents(price) { return Math.round(price * 100); }
  function money(amount) { return '$' + (amount / 100).toFixed(2); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function say(message) { if (liveEl) liveEl.textContent = message; }

  function totals() {
    var count = 0;
    var subtotal = 0;
    Object.keys(order).forEach(function (id) {
      count += order[id];
      subtotal += order[id] * cents(dishes[id].price);
    });
    var tax = Math.round(subtotal * TAX_RATE);
    return { count: count, subtotal: subtotal, tax: tax, total: subtotal + tax };
  }

  /* ---------- Remember the order on this device ---------- */

  function loadOrder() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}');
      Object.keys(saved).forEach(function (id) {
        var qty = parseInt(saved[id], 10);
        if (dishes[id] && !dishes[id].soldOut && qty > 0) order[id] = Math.min(qty, MAX_EACH);
      });
    } catch (err) { /* storage unavailable: start with an empty order */ }
  }

  function saveOrder() {
    try {
      if (Object.keys(order).length) window.localStorage.setItem(STORE_KEY, JSON.stringify(order));
      else window.localStorage.removeItem(STORE_KEY);
    } catch (err) { /* nothing to do */ }
  }

  /* ---------- Quantity control: [-] 2 [+] ---------- */

  function buildStepper(dish) {
    var root = el('div', 'stepper');
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', dish.label + ' quantity');

    var minus = el('button', 'stepper-minus');
    minus.type = 'button';
    minus.setAttribute('data-role', 'minus');
    minus.setAttribute('aria-label', 'Remove one ' + dish.label);
    minus.appendChild(icon('minus'));

    var count = el('span', 'stepper-count', '0');
    count.setAttribute('aria-hidden', 'true');

    var plus = el('button', 'stepper-plus');
    plus.type = 'button';
    plus.setAttribute('data-role', 'plus');
    plus.appendChild(icon('plus'));

    root.appendChild(minus);
    root.appendChild(count);
    root.appendChild(plus);

    minus.addEventListener('click', function () {
      setQuantity(dish.id, (order[dish.id] || 0) - 1);
      // The minus button disappears at zero: keep the keyboard on this dish.
      if (!order[dish.id] && root.isConnected) plus.focus();
    });
    plus.addEventListener('click', function () {
      setQuantity(dish.id, (order[dish.id] || 0) + 1);
    });

    var control = { root: root, count: count, plus: plus };
    paintStepper(control, dish);
    return control;
  }

  function paintStepper(control, dish) {
    var qty = order[dish.id] || 0;
    control.root.classList.toggle('has-qty', qty > 0);
    control.count.textContent = String(qty);
    control.plus.disabled = qty >= MAX_EACH;
    control.plus.setAttribute('aria-label', qty > 0
      ? 'Add one more ' + dish.label + ' (' + qty + ' in your order)'
      : 'Add ' + dish.label + ' to your order');
  }

  /* ---------- Menu ---------- */

  function buildMenu() {
    var lastGroup = null;
    menu.forEach(function (section) {
      // One link per group at the top of the page, pointing at the group's first section.
      var group = section.group || section.title;
      if (group !== lastGroup) {
        var link = el('a', '', group);
        link.href = '#' + section.id;
        link.setAttribute('data-group', group);
        var item = el('li');
        item.appendChild(link);
        catList.appendChild(item);
        lastGroup = group;
      }

      var block = el('section', 'menu-section');
      block.id = section.id;
      block.setAttribute('aria-labelledby', section.id + '-title');

      var head = el('div', 'menu-section-head');
      var title = el('h2', 'display menu-title', section.title);
      title.id = section.id + '-title';
      head.appendChild(title);
      if (section.note) head.appendChild(el('p', 'menu-note', section.note));
      block.appendChild(head);

      var list = el('ul', 'dishes');
      section.items.forEach(function (dish) {
        // Items without an id get one from their section and name.
        var id = dish.id || slug(section.id + ' ' + dish.name);
        while (dishes[id]) id += '-2';
        dish.id = id;
        // The name used on the order ticket, e.g. "Tuna sashimi" rather than just "Tuna".
        dish.label = dish.orderName || (section.orderLabel ? dish.name + ' ' + section.orderLabel : dish.name);
        dishes[id] = dish;

        var row = el('li', 'dish');
        row.setAttribute('data-id', dish.id);

        // A real dish.photo URL can replace its local demo image without touching the cart.
        var thumb = el('img', 'dish-thumb');
        thumb.width = 80;
        thumb.height = 80;
        thumb.alt = ''; // The adjacent heading already identifies the dish.
        thumb.loading = 'lazy';
        thumb.decoding = 'async';
        thumb.addEventListener('error', function () {
          thumb.onerror = null;
          thumb.src = 'assets/img/menu-demo/unavailable.svg';
        }, { once: true });
        thumb.src = dish.photo || ('assets/img/menu-demo/' + id + '.webp');
        row.appendChild(thumb);

        var text = el('div', 'dish-text');
        var name = el('h3', 'dish-name', dish.name);
        if (dish.popular) {
          name.appendChild(document.createTextNode(' '));
          name.appendChild(el('span', 'dish-tag', 'Popular'));
        }
        text.appendChild(name);
        if (dish.desc) {
          text.appendChild(el('p', 'dish-desc', dish.desc));
          row.classList.add('has-desc');
        }
        row.appendChild(text);

        row.appendChild(el('p', 'dish-price', money(cents(dish.price))));

        var action = el('div', 'dish-action');
        if (dish.soldOut) {
          row.classList.add('is-sold-out');
          action.appendChild(el('span', 'dish-soldout', 'Sold out'));
        } else {
          var control = buildStepper(dish);
          menuControls[dish.id] = control;
          action.appendChild(control.root);
        }
        row.appendChild(action);

        list.appendChild(row);
      });
      block.appendChild(list);
      menuRoot.appendChild(block);
    });
  }

  /* ---------- Order ticket ---------- */

  function buildLine(dish, qty) {
    var line = el('li', 'order-line');
    line.setAttribute('data-id', dish.id);
    line.appendChild(el('span', 'order-line-name', dish.label));
    line.appendChild(el('span', 'order-line-total', money(qty * cents(dish.price))));
    line.appendChild(buildStepper(dish).root);
    line.appendChild(el('span', 'order-line-each', money(cents(dish.price)) + ' each'));
    return line;
  }

  function renderOrder() {
    // Rebuilding the lines would drop keyboard focus, so note where it was.
    var active = document.activeElement;
    var activeLine = active && active.closest ? active.closest('.order-line') : null;
    var focusId = activeLine ? activeLine.getAttribute('data-id') : null;
    var focusRole = activeLine ? active.getAttribute('data-role') : null;

    linesEl.textContent = '';
    menu.forEach(function (section) {
      section.items.forEach(function (dish) {
        if (order[dish.id]) linesEl.appendChild(buildLine(dish, order[dish.id]));
      });
    });

    var sum = totals();
    var hasItems = sum.count > 0;
    countEl.textContent = plural(sum.count, 'item');
    emptyEl.hidden = hasItems;
    totalsEl.hidden = !hasItems;
    tearEl.hidden = !hasItems;
    stubEl.hidden = !hasItems;
    document.getElementById('sum-subtotal').textContent = money(sum.subtotal);
    document.getElementById('sum-tax').textContent = money(sum.tax);
    document.getElementById('sum-total').textContent = money(sum.total);

    if (focusId) {
      var again = linesEl.querySelector('.order-line[data-id="' + focusId + '"] [data-role="' + focusRole + '"]:not(:disabled)')
        || linesEl.querySelector('.order-line[data-id="' + focusId + '"] [data-role="plus"]');
      if (again) again.focus();
      else orderEl.focus();
    }

    document.getElementById('bar-count').textContent = String(sum.count);
    document.getElementById('bar-total').textContent = money(sum.total);
    bar.setAttribute('aria-label', 'View order: ' + plural(sum.count, 'item') + ', ' + money(sum.total));
    updateBar();
  }

  function updateBar() {
    if (!barWrap) return;
    barWrap.classList.toggle('is-hidden', totals().count === 0 || ticketInView);
  }

  function setQuantity(id, qty) {
    var dish = dishes[id];
    if (!dish) return;
    var before = order[id] || 0;
    qty = Math.max(0, Math.min(MAX_EACH, qty));
    if (qty === before) return;

    if (qty) order[id] = qty;
    else delete order[id];
    saveOrder();

    if (menuControls[id]) paintStepper(menuControls[id], dish);
    renderOrder();

    var sum = totals();
    var change = qty === 0 ? 'Removed ' + dish.label + '.'
      : qty > before ? 'Added ' + dish.label + ', ' + qty + ' in your order.'
      : dish.label + ', ' + qty + ' in your order.';
    say(change + ' ' + (sum.count ? plural(sum.count, 'item') + ', total ' + money(sum.total) + '.' : 'Your order is empty.'));
  }

  /* ---------- Pickup times ---------- */

  function pickupOptions() {
    var now = hours && hours.now();
    if (!now) return { options: [{ value: 'asap', label: 'As soon as possible' }], estimate: null };

    var options = [];
    var estimate;
    var dayLabel = 'Today';
    var today = hours.hoursFor(now.key, now.day);
    var open = today;
    var first;

    if (today && now.minutes < today.closes - LAST_ORDER_MINUTES) {
      if (now.minutes >= today.opens) {
        options.push({ value: 'asap', label: 'As soon as possible (about ' + PREP_MINUTES + ' min)' });
        first = now.minutes + PREP_MINUTES + SLOT_MINUTES;
        estimate = 'Ready about ' + PREP_MINUTES + ' minutes after you order';
      } else {
        first = today.opens + PREP_MINUTES;
      }
    } else {
      var next = hours.dayAfter(now);
      open = hours.hoursFor(next.key, next.day);
      dayLabel = 'Tomorrow';
      first = open ? open.opens + PREP_MINUTES : null;
    }

    if (open && first !== null) {
      first = Math.ceil(first / SLOT_MINUTES) * SLOT_MINUTES;
      for (var t = first; t <= open.closes - SLOT_MINUTES; t += SLOT_MINUTES) {
        var label = dayLabel + ', ' + hours.formatTime(t);
        options.push({ value: label, label: label });
      }
      if (!estimate && options.length) estimate = 'Order ahead: pickup ' + dayLabel.toLowerCase() + ' from ' + hours.formatTime(first);
    }
    if (!options.length) estimate = 'Online ordering is not available right now';
    return { options: options, estimate: estimate };
  }

  function refreshPickup() {
    var result = pickupOptions();
    var chosen = timeSelect.value;
    timeSelect.textContent = '';
    result.options.forEach(function (option) {
      var node = el('option', '', option.label);
      node.value = option.value;
      timeSelect.appendChild(node);
    });
    if (chosen && result.options.some(function (o) { return o.value === chosen; })) timeSelect.value = chosen;

    var available = result.options.length > 0;
    form.hidden = !available;
    closedEl.hidden = available;
    if (estimateEl && result.estimate) estimateEl.textContent = result.estimate;
  }

  function pickupText() {
    if (timeSelect.value !== 'asap') return timeSelect.value;
    var now = hours && hours.now();
    return now
      ? 'As soon as possible, around ' + hours.formatTime((now.minutes + PREP_MINUTES) % 1440)
      : 'As soon as possible';
  }

  /* ---------- Checking the form ---------- */

  function setError(input, errorId, message) {
    var note = document.getElementById(errorId);
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      note.textContent = message;
      note.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      note.textContent = '';
      note.hidden = true;
    }
    return !message;
  }

  function checkName() {
    return setError(nameInput, 'err-name',
      nameInput.value.trim().length >= 2 ? '' : 'Enter the name we should put on the order.');
  }

  function checkPhone() {
    var digits = phoneInput.value.replace(/\D/g, '');
    return setError(phoneInput, 'err-phone',
      digits.length >= 10 && digits.length <= 15 ? '' : 'Enter a phone number with its area code, like (407) 555-0123.');
  }

  nameInput.addEventListener('input', function () { if (nameInput.getAttribute('aria-invalid')) checkName(); });
  phoneInput.addEventListener('input', function () { if (phoneInput.getAttribute('aria-invalid')) checkPhone(); });

  /* ---------- Placing the order ---------- */

  function showConfirmation() {
    var sum = totals();
    var firstName = nameInput.value.trim().split(/\s+/)[0];
    var notes = notesInput.value.trim();

    document.getElementById('done-lede').textContent = 'Thanks, ' + firstName + '. We will have it ready for you.';
    document.getElementById('done-number').textContent = 'AS-' + String(Math.floor(1000 + Math.random() * 9000));
    document.getElementById('done-time').textContent = pickupText();
    document.getElementById('done-notes').textContent = notes;
    document.getElementById('done-notes-row').hidden = !notes;
    document.getElementById('done-total').textContent = money(sum.total);
    document.getElementById('done-demo').hidden = !DEMO;

    var list = document.getElementById('done-lines');
    list.textContent = '';
    menu.forEach(function (section) {
      section.items.forEach(function (dish) {
        var qty = order[dish.id];
        if (!qty) return;
        var row = el('li');
        row.appendChild(el('span', 'qty', qty + ' ×'));
        row.appendChild(el('span', '', dish.label));
        row.appendChild(el('span', '', money(qty * cents(dish.price))));
        list.appendChild(row);
      });
    });

    // The order is finished: empty the ticket and forget what was typed.
    Object.keys(order).forEach(function (id) {
      delete order[id];
      if (menuControls[id]) paintStepper(menuControls[id], dishes[id]);
    });
    saveOrder();
    form.reset();
    renderOrder();
    refreshPickup();

    orderEl.hidden = true;
    doneEl.hidden = false;
    sideEl.scrollTop = 0;
    // On phones the ticket sits below the menu: bring its top into view.
    if (window.matchMedia('(max-width: 960px)').matches) doneEl.scrollIntoView({ block: 'start' });
    doneEl.focus({ preventScroll: true });
    say(DEMO ? 'Preview only: this order was not sent to the restaurant.' : 'Your order has been placed.');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!totals().count) return;
    var nameOk = checkName();
    var phoneOk = checkPhone();
    if (!nameOk) { nameInput.focus(); return; }
    if (!phoneOk) { phoneInput.focus(); return; }

    // A real version would send the order to the restaurant here and
    // show the confirmation only after the restaurant's system accepts it.
    showConfirmation();
  });

  document.getElementById('new-order').addEventListener('click', function () {
    doneEl.hidden = true;
    orderEl.hidden = false;
    menuRoot.scrollIntoView({ block: 'start' });
    var first = menuRoot.querySelector('.stepper-plus');
    if (first) first.focus({ preventScroll: true });
  });

  /* ---------- Phone bar and section links ---------- */

  bar.addEventListener('click', function () {
    // Follow the link, then hand the keyboard to the ticket.
    window.setTimeout(function () { orderEl.focus({ preventScroll: true }); }, 0);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      ticketInView = entries[0].isIntersecting;
      updateBar();
    }, { rootMargin: '0px 0px -25% 0px' }).observe(sideEl);
  }

  function watchSections() {
    var links = {};   // group name -> its link
    var groupOf = {}; // section id -> group name
    catList.querySelectorAll('a').forEach(function (link) {
      links[link.getAttribute('data-group')] = link;
    });
    menu.forEach(function (section) { groupOf[section.id] = section.group || section.title; });

    function mark(group) {
      var link = links[group];
      if (!link || link.getAttribute('aria-current') === 'true') return;
      Object.keys(links).forEach(function (name) { links[name].removeAttribute('aria-current'); });
      link.setAttribute('aria-current', 'true');
      // On phones the links sit in one swipeable row: keep the current one in view.
      var left = link.offsetLeft - (catList.clientWidth - link.offsetWidth) / 2;
      catList.scrollLeft = Math.max(0, left);
    }

    // Tell the stylesheet how tall the sticky links are, so jumping to a section lands just below them.
    var nav = catList.parentNode;
    function measure() {
      document.documentElement.style.setProperty('--cat-nav-h', nav.offsetHeight + 'px');
    }
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    mark(groupOf[menu[0].id]);
    if (!('IntersectionObserver' in window)) return;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) mark(groupOf[entry.target.id]);
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    menu.forEach(function (section) { spy.observe(document.getElementById(section.id)); });
  }

  /* ---------- Start ---------- */

  if (demoStrip) demoStrip.hidden = !DEMO;
  document.getElementById('sum-tax-label').textContent =
    'Estimated tax (' + (TAX_RATE * 100).toFixed(1).replace('.0', '') + '%)';

  buildMenu();
  loadOrder();
  Object.keys(order).forEach(function (id) { paintStepper(menuControls[id], dishes[id]); });
  renderOrder();
  refreshPickup();
  window.setInterval(refreshPickup, 60 * 1000);
  watchSections();
})();
