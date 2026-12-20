(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Menu mobile */
  var burger = $('#burger'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open && window.innerWidth <= 860 ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 860) setMenu(false); });

  /* Seção ativa */
  var links = $$('.nav ul a');
  var secs = links.map(function (a) { return $(a.getAttribute('href')); });
  if ('IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + e.target.id;
          a.classList.toggle('is-active', on);
          on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { s && so.observe(s); });

    /* Reveal */
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: .12 });
    $$('.reveal').forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; ro.observe(el); });
  } else { $$('.reveal').forEach(function (el) { el.classList.add('in'); }); }

  /* Contadores */
  $$('[data-count]').forEach(function (el) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var end = +el.dataset.count, suf = el.dataset.suffix || '';
    var co = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; co.disconnect();
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min((t - t0) / 1400, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + suf; if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: .6 });
    co.observe(el);
  });

  /* Produtos */
  var grid = $('#grid'), empty = $('#empty'), status = $('#shop-status');
  var labels = { mesa: 'Mesa', piso: 'Piso', pendente: 'Pendente', parede: 'Parede' };
  function card(p, i) {
    return '<article class="card ' + p.size + '" style="animation-delay:' + i * 70 + 'ms">' +
      '<div class="card__img"><img src="' + p.img + '" width="928" height="1152" alt="' + p.alt + '" loading="lazy">' +
      '<span class="tag">' + labels[p.cat] + ' · fictício</span>' +
      '<button class="btn btn--accent card__buy" data-demo="' + p.name + '">Simular compra</button></div>' +
      '<div class="card__body"><h3>' + p.name + '</h3><div class="price">' + p.price + '<small>preço ilustrativo</small></div>' +
      '<p>' + p.desc + '</p><span class="card__feat">' + p.feat + '</span></div></article>';
  }
  function render(f) {
    var list = PRODUCTS.filter(function (p) { return f === 'todos' || p.cat === f; });
    grid.innerHTML = list.map(card).join('');
    empty.hidden = list.length > 0;
    status.textContent = list.length + (list.length === 1 ? ' peça exibida' : ' peças exibidas');
  }
  render('todos');
  $$('.filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.filters button').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); render(b.dataset.filter);
    });
  });

  /* Depoimentos */
  var tabs = $('#tabs'), quote = $('#quote');
  function showT(i) {
    var t = TESTIMONIALS[i];
    quote.innerHTML = '<blockquote>' + t.text + '</blockquote><figcaption>' + t.who + '<span>' + t.role + '</span></figcaption>';
    quote.setAttribute('aria-labelledby', 'tab' + i);
    $$('button', tabs).forEach(function (b, j) { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  }
  tabs.innerHTML = TESTIMONIALS.map(function (t, i) {
    return '<button role="tab" id="tab' + i + '" aria-selected="false">' + t.who + '</button>';
  }).join('');
  $$('button', tabs).forEach(function (b, i) {
    b.addEventListener('click', function () { showT(i); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return;
      var k = (i + n + TESTIMONIALS.length) % TESTIMONIALS.length; showT(k); $$('button', tabs)[k].focus();
    });
  });
  showT(0);

  /* FAQ */
  $$('.acc button').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      $('#' + b.getAttribute('aria-controls')).classList.toggle('open', !open);
    });
  });

  /* Simulação demonstrativa (sem envio) */
  var dlg = $('#demo'), form = $('#demo-form'), ok = $('#demo-ok'), err = $('#d-err'), last;
  function openDemo(name, trigger) {
    last = trigger; form.hidden = false; ok.hidden = true; err.hidden = true; form.reset();
    $('#demo-title').textContent = name;
    $('#demo-sub').textContent = 'Este fluxo é uma simulação. Nenhum pagamento, pedido ou agendamento será realizado.';
    dlg.showModal(); $('#d-name').focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-demo]'); if (t) openDemo(t.dataset.demo, t);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var valid = $('#d-name').value.trim() && /^\S+@\S+\.\S+$/.test($('#d-mail').value);
    err.hidden = !!valid; if (!valid) return;
    form.hidden = true; ok.hidden = false; $('#d-close').focus();
  });
  function close() { dlg.close(); last && last.focus(); }
  $('#d-cancel').addEventListener('click', close);
  $('#d-close').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
})();
