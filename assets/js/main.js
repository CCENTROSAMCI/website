/* CCENTROSAMCI · interacciones del sitio (sin dependencias) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cabecera con sombra al hacer scroll ---------- */
  var header = $('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 10); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Menú móvil ---------- */
  var burger = $('[data-burger]');
  var nav = $('[data-nav]');
  if (burger && nav) {
    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    };
    burger.addEventListener('click', function () { setOpen(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- Aparición al hacer scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (en.isIntersecting) {
          var el = en.target;
          setTimeout(function () { el.classList.add('is-visible'); }, Math.min(i, 4) * 80);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Contadores animados ---------- */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduced) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = parseInt(el.getAttribute('data-count'), 10), suffix = el.getAttribute('data-suffix') || '';
        var prefix = el.getAttribute('data-prefix') || '';
        var start = 0, t0 = null, dur = 1400;
        var step = function (ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = prefix + Math.round(start + (end - start) * eased).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: .6 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Filtros del catálogo ---------- */
  var filters = $('[data-filters]');
  if (filters) {
    var groups = $$('[data-group]');
    var apply = function (cat) {
      $$('.chip', filters).forEach(function (b) {
        var on = b.getAttribute('data-filter') === cat;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      groups.forEach(function (g) { g.hidden = !(cat === 'all' || g.getAttribute('data-group') === cat); });
    };
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      var cat = b.getAttribute('data-filter');
      apply(cat);
      history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
    });
    var hash = location.hash.replace('#', '');
    if (hash && $('[data-filter="' + hash + '"]', filters)) apply(hash);
  }

  /* ---------- Formularios ---------- */
  $$('[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      var ok = form.checkValidity();
      var needs = $('[data-needs]', form);
      if (needs) {
        var anyNeed = $$('input:checked', needs).length > 0;
        $('[data-needs-error]', form).hidden = anyNeed;
        ok = ok && anyNeed;
      }
      if (!ok) {
        e.preventDefault();
        form.classList.add('was-validated');
        var first = $(':invalid', form) || needs;
        if (first) { first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); if (first.focus) first.focus({ preventScroll: true }); }
        return;
      }
      if (form.hasAttribute('data-quote')) finalizeQuote(form);
      var btn = $('button[type="submit"]', form);
      if (btn) { btn.disabled = true; btn.textContent = btn.getAttribute('data-sending') || '…'; }
    });
  });

  /* ---------- Formulario de cotización ---------- */
  var quote = $('[data-quote]');
  if (quote) {
    var itemsWrap = $('[data-items]', quote);
    var template = $('[data-item]', itemsWrap).cloneNode(true);

    var renumber = function () {
      var items = $$('[data-item]', itemsWrap);
      items.forEach(function (it, i) {
        var n = i + 1;
        $$('[data-k]', it).forEach(function (f) {
          f.name = f.getAttribute('data-k') + ' ' + n;
          var id = f.id.replace(/\d+$/, '') + n;
          var lab = f.parentNode.querySelector('label');
          f.id = id; if (lab) lab.setAttribute('for', id);
        });
        $('[data-remove]', it).hidden = items.length === 1;
      });
    };
    $('[data-add-item]', quote).addEventListener('click', function () {
      if ($$('[data-item]', itemsWrap).length >= 15) return;
      var clone = template.cloneNode(true);
      $('[data-k="Cantidad"]', clone).value = 1;
      itemsWrap.appendChild(clone);
      renumber();
      $('select', clone).focus();
    });
    itemsWrap.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-remove]');
      if (!rm) return;
      rm.closest('[data-item]').remove();
      renumber();
    });

    // Prellenado desde la URL: ?producto=ref  o  ?servicio=recarga
    var params = new URLSearchParams(location.search);
    var map = {};
    try { map = JSON.parse(($('#product-map') || {}).textContent || '{}'); } catch (err) { map = {}; }
    var prod = params.get('producto');
    if (prod && map[prod]) {
      var sel = $('[data-k="Producto"]', itemsWrap);
      $$('option', sel).forEach(function (o) { if (o.textContent.trim() === map[prod]) sel.value = o.value || o.textContent; });
      var buy = $('[data-need="compra"]', quote); if (buy) buy.checked = true;
    }
    var srv = params.get('servicio');
    if (srv) { var need = $('[data-need="' + srv + '"]', quote); if (need) need.checked = true; }
  }

  // Calcula la prioridad del prospecto y arma el asunto del correo
  function finalizeQuote(form) {
    var score = 0, total = 0;
    $$('[data-k="Cantidad"]', form).forEach(function (q) { total += Math.max(0, parseInt(q.value, 10) || 0); });
    var existing = parseInt(($('[data-existing]', form) || {}).value, 10) || 0;
    var units = Math.max(total, existing);

    var tl = $('[data-timeline]', form);
    var tlv = tl && tl.selectedOptions[0] ? tl.selectedOptions[0].getAttribute('data-v') : '';
    score += { inmediato: 3, mes: 2, trimestre: 1 }[tlv] || 0;

    var ct = $('input[name="Tipo de cliente"]:checked', form);
    if (ct) score += parseInt(ct.getAttribute('data-score'), 10) || 0;

    $$('[data-score-filled]', form).forEach(function (f) { if (f.value.trim()) score += 1; });
    if (units >= 10) score += 2; else if (units >= 3) score += 1;
    var insp = $('[data-inspection]', form); if (insp && insp.checked) score += 2;
    var sys = $('[data-need="sistema"]', form); if (sys && sys.checked) score += 2;

    var label = score >= 7 ? form.getAttribute('data-p-high') : score >= 4 ? form.getAttribute('data-p-mid') : form.getAttribute('data-p-low');
    $('[data-priority]', form).value = label + ' (' + score + ' pts)';
    $('[data-total]', form).value = String(total);

    var company = ($('#q-company', form).value || $('#q-name', form).value || '').trim();
    var subject = '[' + label + '] ' + form.getAttribute('data-subject-base') + ' · ' + company + (total ? ' · ' + total + ' u.' : '');
    $('[data-subject]', form).value = subject.slice(0, 150);
  }

  // Galería de fotos en la ficha de producto
  var galMain = document.querySelector('[data-gallery-main]');
  if (galMain) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.gallery__thumb'));
    thumbs.forEach(function (b) {
      b.addEventListener('click', function () {
        galMain.src = b.querySelector('img').src;
        thumbs.forEach(function (x) { x.classList.toggle('is-active', x === b); });
      });
    });
  }
})();

// Hero: rota las fotos de productos dentro del recuadro rojo
(function () {
  var stage = document.querySelector('[data-hero-slider]');
  if (!stage) return;
  var slides = stage.querySelectorAll('.hero__slide');
  var dots = stage.querySelectorAll('.hero__dot');
  if (slides.length < 2) return;
  var current = 0, timer = null, DELAY = 4200;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(n) {
    n = (n + slides.length) % slides.length;
    if (n === current) return;
    var prev = slides[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    prev.setAttribute('aria-hidden', 'true');
    setTimeout(function () { prev.classList.remove('is-leaving'); }, 900);
    slides[n].classList.add('is-active');
    slides[n].removeAttribute('aria-hidden');
    dots.forEach(function (d, i) { d.classList.toggle('is-active', i === n); });
    current = n;
    // Precarga la siguiente para que no aparezca vacía
    var next = slides[(n + 1) % slides.length];
    if (next.loading === 'lazy') next.loading = 'eager';
  }
  function start() { if (!reduce && !timer) timer = setInterval(function () { show(current + 1); }, DELAY); }
  function stop() { clearInterval(timer); timer = null; }

  dots.forEach(function (d, i) { d.addEventListener('click', function () { stop(); show(i); start(); }); });
  stage.addEventListener('mouseenter', stop);
  stage.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  slides[1].loading = 'eager';
  start();
})();

// Nosotros: barra para comparar el primer logo (periódico vs restaurado)
(function () {
  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var range = box.querySelector('.compare__range');
    if (!range) return;
    var set = function (v) { box.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', function () { set(range.value); });
    set(range.value);
  });
})();

// Cabeceras con fotos: cambian con un fundido lento
(function () {
  document.querySelectorAll('[data-fade]').forEach(function (box) {
    var imgs = box.querySelectorAll('img');
    if (imgs.length < 2) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    imgs.forEach(function (i) { i.loading = 'eager'; });
    var cur = 0;
    setInterval(function () {
      if (document.hidden) return;
      imgs[cur].classList.remove('is-active');
      cur = (cur + 1) % imgs.length;
      imgs[cur].classList.add('is-active');
    }, 5500);
  });
})();

// Visor de fotos: al hacer clic en una foto de la galería se abre en grande
(function () {
  var groups = document.querySelectorAll('[data-lightbox]');
  if (!groups.length) return;
  var arrow = function (d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>'; };

  groups.forEach(function (group) {
    var items = Array.prototype.slice.call(group.querySelectorAll('[data-lightbox-item]'));
    var box, img, cap, count, idx = 0, opener = null, touchX = null;

    function build() {
      box = document.createElement('div');
      box.className = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.innerHTML =
        '<div class="lightbox__top"><span class="lightbox__count"></span>' +
        '<button type="button" class="lightbox__btn lightbox__close" aria-label="' + group.getAttribute('data-lb-close') + '">' + arrow('M6 6l12 12M18 6L6 18') + '</button></div>' +
        '<div class="lightbox__stage">' +
        '<button type="button" class="lightbox__btn lightbox__prev" aria-label="' + group.getAttribute('data-lb-prev') + '">' + arrow('M15 6l-6 6 6 6') + '</button>' +
        '<img class="lightbox__img" alt="">' +
        '<button type="button" class="lightbox__btn lightbox__next" aria-label="' + group.getAttribute('data-lb-next') + '">' + arrow('M9 6l6 6-6 6') + '</button>' +
        '</div><p class="lightbox__cap"></p>';
      img = box.querySelector('.lightbox__img');
      cap = box.querySelector('.lightbox__cap');
      count = box.querySelector('.lightbox__count');
      box.querySelector('.lightbox__close').addEventListener('click', close);
      box.querySelector('.lightbox__prev').addEventListener('click', function () { show(idx - 1); });
      box.querySelector('.lightbox__next').addEventListener('click', function () { show(idx + 1); });
      box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lightbox__stage')) close(); });
      box.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
      box.addEventListener('touchend', function (e) {
        if (touchX === null) return;
        var dx = e.changedTouches[0].clientX - touchX; touchX = null;
        if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      });
      document.body.appendChild(box);
    }
    function show(n) {
      idx = (n + items.length) % items.length;
      var src = items[idx].querySelector('img');
      img.src = src.currentSrc || src.src;
      img.alt = src.alt;
      cap.textContent = src.alt;
      count.textContent = (idx + 1) + ' / ' + items.length;
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'Tab') { // mantiene el foco dentro del visor
        var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    function open(n) {
      if (!box) build();
      opener = document.activeElement;
      show(n);
      box.hidden = false;
      document.body.classList.add('lb-open');
      requestAnimationFrame(function () { box.classList.add('is-open'); });
      box.querySelector('.lightbox__close').focus();
      document.addEventListener('keydown', onKey);
    }
    function close() {
      box.classList.remove('is-open');
      document.body.classList.remove('lb-open');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { box.hidden = true; }, 250);
      if (opener) opener.focus();
    }
    items.forEach(function (it, i) { it.addEventListener('click', function () { open(i); }); });
  });
})();
