/* Adams Restaurant (concept): menu, tabs, reveal and demo booking form. */
(function () {
  'use strict';

  /* Mobile menu */
  var btn = document.querySelector('[data-menu-btn]');
  var nav = document.querySelector('[data-nav]');
  function setNav(open) { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); }
  if (btn && nav) {
    btn.addEventListener('click', function () { setNav(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
  }

  /* Header border on scroll */
  var header = document.querySelector('[data-header]');
  window.addEventListener('scroll', function () { header.classList.toggle('is-scrolled', window.scrollY > 8); }, { passive: true });

  /* Menu tabs (accessible: arrow keys move between tabs) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tabs] [role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!n) return;
      var next = tabs[(i + n + tabs.length) % tabs.length];
      select(next); next.focus();
    });
  });
  if (tabs.length) select(tabs[0]);

  /* Demo booking form: validates, then explains it's a concept (nothing is sent) */
  var form = document.querySelector('[data-book]');
  if (form) {
    var status = form.querySelector('[data-status]');
    var date = form.elements.date;
    date.min = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      ['name', 'phone', 'date', 'time', 'guests'].forEach(function (k) {
        var f = form.elements[k];
        var ok = f.value.trim() !== '' && (k !== 'phone' || f.value.replace(/\D/g, '').length >= 9);
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = f;
      });
      if (bad) {
        status.className = 'form-status err';
        status.textContent = 'Please fill in your name, a valid phone number, the date, time and number of guests.';
        bad.focus();
        return;
      }
      status.className = 'form-status ok';
      status.textContent = 'Thank you, ' + form.elements.name.value.trim().split(' ')[0] + '! This is a design sample, so no booking was sent. On a live site, your request would arrive instantly by email or WhatsApp.';
      form.reset();
    });
  }

  /* "Open now" status (Nairobi time). Mon–Thu 11am–10pm, Fri–Sun 11am–11pm */
  var openEl = document.querySelector('[data-open-status]');
  if (openEl) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Nairobi', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var get = function (t) { return (parts.find(function (x) { return x.type === t; }) || {}).value; };
      var day = get('weekday'), mins = Number(get('hour')) * 60 + Number(get('minute'));
      var close = ['Fri', 'Sat', 'Sun'].indexOf(day) > -1 ? 23 : 22;
      var isOpen = mins >= 11 * 60 && mins < close * 60;
      openEl.querySelector('span').textContent = isOpen ? 'Open now · until ' + (close - 12) + 'pm' : 'Closed now · opens 11am';
      if (isOpen) { openEl.classList.add('is-open'); openEl.querySelector('svg').outerHTML = '<span class="live-dot" aria-hidden="true"></span>'; }
    } catch (err) { /* keep default text */ }
  }

  /* ---------------- Basket & checkout (demo: nothing is sent) ---------------- */
  var KEY = 'adams-basket-v1';
  var catalog = {};
  document.querySelectorAll('[data-item]').forEach(function (el) {
    catalog[el.dataset.item] = { name: el.dataset.name, price: Number(el.dataset.price), img: el.dataset.img };
  });
  var basket = {};
  try { basket = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (err) { basket = {}; }
  Object.keys(basket).forEach(function (id) { if (!catalog[id] || !(basket[id] > 0)) delete basket[id]; });

  var $ = function (sel) { return document.querySelector(sel); };
  var ksh = function (n) { return 'KSh ' + n.toLocaleString('en-US'); };
  var list = $('[data-basket]'), empty = $('[data-empty]'), totals = $('[data-totals]'), clearBtn = $('[data-clear]');
  var checkout = $('[data-checkout]'), confirmBox = $('[data-confirm]'), announce = $('[data-announce]');
  var bar = $('[data-cart-bar]'), cartBtn = $('[data-cart-btn]'), cartCount = $('[data-cart-count]');
  var orderSection = document.getElementById('order');
  var orderVisible = false;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch (err) { /* private mode */ } }
  function count() { return Object.keys(basket).reduce(function (n, id) { return n + basket[id]; }, 0); }
  function subtotal() { return Object.keys(basket).reduce(function (n, id) { return n + basket[id] * catalog[id].price; }, 0); }
  function isPickup() { return checkout && checkout.elements.type.value === 'pickup'; }
  function fee() {
    if (!checkout || isPickup() || !count()) return 0;
    var opt = checkout.elements.area.selectedOptions[0];
    return opt && opt.dataset.fee ? Number(opt.dataset.fee) : 0;
  }

  function render() {
    var n = count(), sub = subtotal(), f = fee(), total = sub + f;
    if (list) {
      list.innerHTML = '';
      Object.keys(basket).forEach(function (id) {
        var it = catalog[id], q = basket[id];
        var li = document.createElement('li');
        li.className = 'line';
        li.innerHTML = '<img src="' + it.img + '" width="96" height="96" alt="">' +
          '<div class="line__info"><p class="line__name"></p><p class="line__each">' + ksh(it.price) + ' each</p></div>' +
          '<div class="stepper"><button type="button" data-dec="' + id + '"><span aria-hidden="true">−</span><span class="sr">Remove one</span></button>' +
          '<output aria-live="polite">' + q + '</output>' +
          '<button type="button" data-inc="' + id + '"><span aria-hidden="true">+</span><span class="sr">Add one</span></button></div>' +
          '<span class="line__total">' + ksh(q * it.price) + '</span>';
        li.querySelector('.line__name').textContent = it.name;
        li.querySelectorAll('.sr').forEach(function (s) { s.textContent += ' ' + it.name; });
        list.appendChild(li);
      });
      empty.hidden = n > 0;
      totals.hidden = n === 0;
      clearBtn.hidden = n === 0;
      $('[data-subtotal]').textContent = ksh(sub);
      $('[data-fee]').textContent = isPickup() ? 'Free (pick-up)' : (f ? ksh(f) : 'Choose your area');
      $('[data-total]').textContent = ksh(total);
      $('[data-place]').textContent = n ? 'Place order · ' + ksh(total) : 'Place order';
    }
    cartCount.textContent = n;
    cartCount.hidden = n === 0;
    cartBtn.setAttribute('aria-label', 'Your order: ' + n + (n === 1 ? ' item' : ' items'));
    $('[data-bar-count]').textContent = n;
    $('[data-bar-total]').textContent = ksh(sub);
    bar.hidden = n === 0 || orderVisible;
    document.querySelectorAll('[data-item]').forEach(function (el) {
      var badge = el.querySelector('[data-qty]'), q = basket[el.dataset.item] || 0;
      badge.textContent = q; badge.hidden = q === 0;
    });
  }

  function change(id, d) {
    basket[id] = (basket[id] || 0) + d;
    if (basket[id] <= 0) delete basket[id];
    save(); render();
  }

  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      var id = add.dataset.add;
      if (!catalog[id]) return;
      change(id, 1);
      if (confirmBox && !confirmBox.hidden) resetOrder();
      announce.textContent = catalog[id].name + ' added. ' + count() + ' in your order.';
      add.classList.add('is-added');
      clearTimeout(add._t); add._t = setTimeout(function () { add.classList.remove('is-added'); }, 1200);
      cartBtn.classList.remove('bump'); void cartBtn.offsetWidth; cartBtn.classList.add('bump');
      return;
    }
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
    if (inc) change(inc.dataset.inc, 1);
    if (dec) {
      var did = dec.dataset.dec;
      change(did, -1);
      if (!basket[did]) announce.textContent = catalog[did].name + ' removed.';
    }
  });

  if (clearBtn) clearBtn.addEventListener('click', function () { basket = {}; save(); render(); announce.textContent = 'Basket cleared.'; });

  if (orderSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { orderVisible = en[0].isIntersecting; render(); }, { threshold: 0.05 }).observe(orderSection);
  }

  function resetOrder() {
    confirmBox.hidden = true;
    checkout.hidden = false;
    (confirmBox._timers || []).forEach(clearTimeout);
  }

  if (checkout) {
    var status = checkout.querySelector('[data-checkout-status]');
    function syncType() {
      var pick = isPickup();
      checkout.querySelectorAll('[data-delivery-only]').forEach(function (el) { el.hidden = pick; });
      checkout.querySelector('[data-pickup-only]').hidden = !pick;
      render();
    }
    checkout.addEventListener('change', function (e) { if (e.target.name === 'type' || e.target.name === 'area') syncType(); });
    /* Clear the warning as soon as the customer fixes a field */
    function fixed(e) {
      var f = e.target;
      if (f.getAttribute('aria-invalid') === 'true' && f.value.trim()) f.setAttribute('aria-invalid', 'false');
      if (status.classList.contains('err') && !checkout.querySelector('[aria-invalid="true"]')) { status.className = 'form-status'; status.textContent = ''; }
    }
    checkout.addEventListener('input', fixed);
    checkout.addEventListener('change', fixed);
    syncType();

    checkout.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!count()) {
        status.className = 'form-status err';
        status.textContent = 'Your basket is empty. Add something from the menu first.';
        return;
      }
      var need = ['name', 'phone'].concat(isPickup() ? [] : ['area', 'address']);
      var bad = null;
      need.forEach(function (k) {
        var f = checkout.elements[k];
        var ok = f.value.trim() !== '' && (k !== 'phone' || f.value.replace(/\D/g, '').length >= 9);
        f.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok && !bad) bad = f;
      });
      if (bad) {
        status.className = 'form-status err';
        status.textContent = isPickup()
          ? 'Please add your name and a valid phone number.'
          : 'Please add your name, a valid phone number, your area and a building or landmark.';
        bad.focus();
        return;
      }
      status.className = 'form-status'; status.textContent = '';

      var pick = isPickup(), first = checkout.elements.name.value.trim().split(' ')[0];
      var no = 'AR-' + String(Math.floor(1000 + Math.random() * 9000));
      confirmBox.querySelector('[data-order-no]').textContent = no;
      confirmBox.querySelector('[data-confirm-title]').textContent = 'Asante, ' + first + '! Your order is in.';
      confirmBox.querySelector('[data-confirm-text]').textContent = pick
        ? 'It will be ready for pick-up at Adams, Parklands in about 20 minutes. Pay by ' + checkout.elements.pay.value + ' at the counter.'
        : 'Estimated delivery to ' + checkout.elements.area.value + ': 35–45 minutes. Pay by ' + checkout.elements.pay.value + ' when it arrives.';
      confirmBox.querySelector('[data-track-last]').lastChild.textContent = pick ? 'Ready for pick-up' : 'On the way';
      var items = confirmBox.querySelector('[data-confirm-items]');
      items.innerHTML = '';
      Object.keys(basket).forEach(function (id) {
        var li = document.createElement('li');
        li.textContent = basket[id] + ' × ' + catalog[id].name;
        items.appendChild(li);
      });
      confirmBox.querySelector('[data-confirm-total]').textContent = 'Total: ' + ksh(subtotal() + fee());

      var steps = confirmBox.querySelectorAll('[data-track] li');
      steps.forEach(function (li, i) { li.className = i === 0 ? 'is-done' : i === 1 ? 'is-now' : ''; });
      confirmBox._timers = [
        setTimeout(function () { steps[1].className = 'is-done'; steps[2].className = 'is-now'; }, 5000)
      ];

      basket = {}; save();
      checkout.reset(); syncType();
      checkout.hidden = true;
      confirmBox.hidden = false;
      confirmBox.focus();
      render();
    });

    confirmBox.querySelector('[data-new-order]').addEventListener('click', function () {
      resetOrder();
      document.getElementById('menu').scrollIntoView();
    });
  }
  render();

  /* Floating photos: move gently at their own speed while scrolling */
  var floaters = document.querySelectorAll('[data-parallax]');
  if (floaters.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      floaters.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        el.style.translate = '0 ' + ((r.top + r.height / 2 - vh / 2) * -speed).toFixed(1) + 'px';
      });
      ticking = false;
    };
    var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
  }

  /* Scroll reveal */
  var items = document.querySelectorAll('.reveal');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  items.forEach(function (el) { io.observe(el); });
})();
