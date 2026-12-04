/* Amazing Sushi AYCE: small progressive enhancements.
   The page reads fine without this file; it adds the open-now status,
   the mobile menu, the photo viewer and a copy-address button. */
(function () {
  'use strict';

  /* =====================================================================
     SETTINGS: the things you are most likely to change.
     Times are 24-hour, in Orlando time. Dates are written YYYY-MM-DD.
     ===================================================================== */

  // Regular hours. CLOSES runs Sunday to Saturday.
  var OPENS = '12:00';
  var CLOSES = ['22:00', '22:00', '22:00', '22:00', '22:00', '23:00', '23:00'];

  // Days when the hours are different, such as holidays. Examples:
  //   '2026-12-25': { closed: true },
  //   '2026-12-24': { opens: '12:00', closes: '20:00' }
  var SPECIAL_DAYS = {
  };

  // A one-line notice in a yellow bar at the top of the page.
  // Leave message empty for no bar. "from" and "until" are optional:
  // with them, the bar shows only on those dates and then goes away by itself.
  // Example:
  //   message: 'Thanksgiving Day: dinner menu and pricing all day.',
  //   from: '2026-11-23', until: '2026-11-26'
  var NOTICE = {
    message: "Christmas Day and New Year's Day: open regular hours, dinner menu and pricing all day.",
    from: '2026-12-14',
    until: '2027-01-01'
  };

  /* ===================== end of settings ===================== */

  var TIME_ZONE = 'America/New_York';
  var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function toMinutes(hhmm) {
    var parts = String(hhmm).split(':');
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1] || '0', 10);
  }

  function nowInOrlando() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: TIME_ZONE,
        weekday: 'short',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: 'numeric',
        minute: 'numeric',
        hourCycle: 'h23'
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      var day = DAY_NAMES.indexOf(map.weekday);
      var hour = parseInt(map.hour, 10) % 24;
      var minute = parseInt(map.minute, 10);
      var y = parseInt(map.year, 10);
      var m = parseInt(map.month, 10);
      var d = parseInt(map.day, 10);
      if (day < 0 || isNaN(hour) || isNaN(minute) || isNaN(y) || isNaN(m) || isNaN(d)) return null;
      return { day: day, minutes: hour * 60 + minute, y: y, m: m, d: d, key: y + '-' + pad(m) + '-' + pad(d) };
    } catch (err) {
      return null;
    }
  }

  function dayAfter(now) {
    var t = new Date(Date.UTC(now.y, now.m - 1, now.d + 1));
    return {
      day: t.getUTCDay(),
      key: t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate())
    };
  }

  // Hours for one date, or null when closed that day.
  function hoursFor(key, day) {
    var special = SPECIAL_DAYS[key];
    if (special && special.closed) return null;
    return {
      opens: toMinutes((special && special.opens) || OPENS),
      closes: toMinutes((special && special.closes) || CLOSES[day])
    };
  }

  function formatTime(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    var suffix = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 || 12;
    return h12 + ':' + pad(m) + ' ' + suffix;
  }

  // The takeout page (assets/js/order.js) uses the same hours to offer pickup times.
  window.AmazingSushi = {
    now: nowInOrlando,
    dayAfter: dayAfter,
    hoursFor: hoursFor,
    formatTime: formatTime
  };

  function updateNotice(now) {
    var bar = document.getElementById('notice');
    var text = document.getElementById('notice-text');
    if (!bar || !text) return;
    var show = !!NOTICE.message;
    if (show && now) {
      if (NOTICE.from && now.key < NOTICE.from) show = false;
      if (NOTICE.until && now.key > NOTICE.until) show = false;
    }
    if (show) text.textContent = NOTICE.message;
    bar.hidden = !show;
  }

  function updateHours() {
    var now = nowInOrlando();
    updateNotice(now);
    if (!now) return;

    var isSpecial = Object.prototype.hasOwnProperty.call(SPECIAL_DAYS, now.key);
    var today = hoursFor(now.key, now.day);
    var isOpen = !!today && now.minutes >= today.opens && now.minutes < today.closes;
    var range = today ? formatTime(today.opens) + ' – ' + formatTime(today.closes) : '';

    var status = document.getElementById('open-status');
    if (status) {
      var text = status.querySelector('.status-text');
      status.classList.toggle('is-open', isOpen);
      status.classList.toggle('is-closed', !isOpen);
      if (!today) {
        text.textContent = 'Closed today';
      } else if (isOpen) {
        text.textContent = 'Open now until ' + formatTime(today.closes);
      } else if (now.minutes < today.opens) {
        text.textContent = 'Closed now, opens today at ' + formatTime(today.opens);
      } else {
        var next = dayAfter(now);
        var tomorrow = hoursFor(next.key, next.day);
        text.textContent = tomorrow
          ? 'Closed now, opens tomorrow at ' + formatTime(tomorrow.opens)
          : 'Closed now';
      }
    }

    var label = document.getElementById('facts-hours-label');
    var value = document.getElementById('facts-hours-value');
    if (label && value) {
      label.textContent = today ? 'Open today' : 'Today';
      value.textContent = today ? range : 'Closed';
    }

    // On a special day the regular table does not apply, so say so above it.
    var specialNote = document.getElementById('hours-special');
    if (specialNote) {
      specialNote.hidden = !isSpecial;
      if (isSpecial) specialNote.textContent = today ? 'Today: ' + range : 'Closed today';
    }

    document.querySelectorAll('.hours tr[data-days]').forEach(function (row) {
      var days = row.getAttribute('data-days').split(' ');
      row.classList.toggle('is-today', !isSpecial && days.indexOf(String(now.day)) !== -1);
    });
  }

  updateHours();
  setInterval(updateHours, 60 * 1000);

  /* ---------- Header ---------- */
  var header = document.querySelector('.site-header');
  var nav = document.getElementById('site-nav');
  var toggle = document.querySelector('.menu-toggle');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (nav && toggle) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* Highlight the nav link for the section in view */
  if (nav && 'IntersectionObserver' in window) {
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
      links[link.getAttribute('href').slice(1)] = link;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = links[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        } else if (link.getAttribute('aria-current') === 'true') {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* Show mobile shortcuts only after the homepage cover is out of sight. */
  var cover = document.querySelector('.hero');
  var actionBar = document.querySelector('.action-bar');
  if (cover && actionBar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var hide = entries[0].isIntersecting;
      actionBar.classList.toggle('is-hidden', hide);
      actionBar.inert = hide;
    }).observe(cover);
  }

  /* ---------- Cover playback ---------- */
  const heroVideo = document.getElementById('hero-video');
  const coverStart = document.getElementById('cover-start');
  if (heroVideo && coverStart) {
    const hero = coverStart.closest('.dining-hero');
    let inView = true, seq = 0, timer = 0;
    const active = () => inView && !document.hidden;
    const offerTap = () => { if (active()) coverStart.hidden = false; };
    const onPlaying = () => {
      clearTimeout(timer);
      heroVideo.classList.remove('cover-media-error');
      coverStart.hidden = true;
    };
    heroVideo.addEventListener('playing', onPlaying);
    heroVideo.addEventListener('pause', () => { if (active() && heroVideo.paused) offerTap(); });
    heroVideo.addEventListener('error', () => {
      clearTimeout(timer); heroVideo.classList.add('cover-media-error'); offerTap();
    });

    function start(byTap) {
      if (!active()) return;
      const ticket = ++seq;
      clearTimeout(timer);
      if (!heroVideo.hasAttribute('src')) {
        if (!byTap) { offerTap(); return; } // No media download in data-saving mode without consent.
        heroVideo.src = heroVideo.dataset.file;
      } else if (heroVideo.error) {
        if (!byTap) { offerTap(); return; }
        heroVideo.classList.remove('cover-media-error');
        heroVideo.load();
      }
      if (!byTap && !heroVideo.paused && heroVideo.readyState >= 3 && heroVideo.currentTime > 0) {
        onPlaying(); return;
      }
      // Some webviews leave the play promise pending instead of rejecting it.
      timer = setTimeout(() => { if (ticket === seq && (heroVideo.paused || !heroVideo.currentTime)) offerTap(); }, 2500);
      try {
        heroVideo.muted = true;
        const attempt = heroVideo.play(); // Synchronous when invoked by a real click or keyboard activation.
        if (attempt && attempt.catch) attempt.catch(() => { if (ticket === seq) offerTap(); });
      } catch (_) { if (ticket === seq) offerTap(); }
    }
    function sync() {
      if (active()) start(false);
      else { ++seq; clearTimeout(timer); heroVideo.pause(); }
    }
    hero.addEventListener('click', e => {
      if (e.target.closest('a,button') && !coverStart.contains(e.target)) return;
      if (!coverStart.hidden || heroVideo.paused || !heroVideo.currentTime) start(true);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (inView !== entry.isIntersecting) { inView = entry.isIntersecting; sync(); }
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    document.addEventListener('WeixinJSBridgeReady', sync, {once:true});
    sync();
  }

  /* ---------- Photo viewer ---------- */
  var lightbox = document.getElementById('lightbox');
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot'));

  if (lightbox && shots.length && typeof lightbox.showModal === 'function') {
    var lbImg = document.getElementById('lightbox-img');
    var lbCaption = document.getElementById('lightbox-caption');
    var current = 0;
    var opener = null;

    var show = function (index) {
      current = (index + shots.length) % shots.length;
      var img = shots[current].querySelector('img');
      var caption = shots[current].querySelector('figcaption');
      lbImg.src = img.src; // always the full-size file, not the small one a phone may have loaded
      lbImg.alt = img.alt;
      lbCaption.textContent = caption ? caption.textContent : '';
    };

    shots.forEach(function (shot, index) {
      var button = shot.querySelector('.shot-btn');
      if (!button) return;
      button.addEventListener('click', function () {
        opener = button;
        show(index);
        lightbox.showModal();
      });
    });

    lightbox.querySelector('.lb-close').addEventListener('click', function () { lightbox.close(); });
    lightbox.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    lightbox.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
    lightbox.addEventListener('close', function () {
      if (opener) opener.focus();
    });
  }

  /* ---------- Copy address ---------- */
  var copyBtn = document.getElementById('copy-address');
  if (copyBtn) {
    var copyLabel = copyBtn.querySelector('.copy-label');
    var resetTimer;
    var flash = function (message) {
      copyLabel.textContent = message;
      copyBtn.classList.add('is-copied');
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        copyLabel.textContent = 'Copy address';
        copyBtn.classList.remove('is-copied');
      }, 2200);
    };
    var selectAddress = function () {
      var address = document.getElementById('address-text');
      if (!address || !window.getSelection) return;
      var range = document.createRange();
      range.selectNodeContents(address);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      flash('Address selected');
    };
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { flash('Copied'); }, selectAddress);
      } else {
        selectAddress();
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
