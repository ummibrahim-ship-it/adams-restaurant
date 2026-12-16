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
      status.textContent = 'Thank you, ' + form.elements.name.value.trim().split(' ')[0] + '! This is a concept website, so no booking was sent. On a real restaurant site, your request would arrive instantly by email or WhatsApp.';
      form.reset();
    });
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
