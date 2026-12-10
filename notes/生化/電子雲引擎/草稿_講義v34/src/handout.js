(function () {
  var root = document.documentElement, key = 'handout-theme', saved = null;
  try { saved = localStorage.getItem(key); } catch (e) {}
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.getElementById('theme').addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, root.dataset.theme); } catch (e) {}
  });
  // the models are drawn one after another, so the page can be read at once; a model already on screen goes first
  var boxes = [].slice.call(document.querySelectorAll('.model')); window.__models = [];
  function draw(box) {
    var form = JSON.parse(document.querySelector('script[data-src="' + box.dataset.form + '"]').textContent);
    var opts = {}; if (box.dataset.tab) opts.state = { tab: Number(box.dataset.tab) }; if (box.dataset.hide) opts.hide = box.dataset.hide.split(' ');
    // the button that shows the resonance forms is only for models that ask about them (data-res); elsewhere it appears when 更多選項 is open
    opts.onChange = function () { noLegend(box); [].forEach.call(box.querySelectorAll('.ec-ctl .ec-row'), function (r) { var b = r.querySelector('button'); r.classList.toggle('res', !!b && b.textContent === '看它由哪些共振畫法組成'); }); };
    var inst = ECloud.create(box, form, opts);
    tidy(box);
    box.classList.add('done'); window.__models.push({ name: box.dataset.form, inst: inst, box: box });
  }
  // the engine's legend lists every layer, also the hidden ones; the table at the start of the page explains the colours, so it is taken off after each drawing
  function noLegend(box) {
    var svg = box.querySelector('svg.ec-svg'), g = svg && svg.lastElementChild, l = g && g.firstElementChild;
    if (!l || l.tagName !== 'line' || l.getAttribute('x1') !== '24' || l.getAttribute('x2') !== '736' || !/π 雲：|橘色：|黑點 =|圈：估計|平面裡的孤電子對|空位＝/.test(g.textContent)) return;
    var y = Number(l.getAttribute('y1')); g.remove(); svg.setAttribute('viewBox', '0 0 760 ' + Math.ceil(y));
  }
  // for a first reader: the slider and the words together at the bottom of the screen; the layer buttons and the small print folded away (the engine is not changed)
  function tidy(box) {
    var root = box.querySelector('.ecloud'), svg = root.querySelector('svg.ec-svg'), kids = [].slice.call(root.children), at = kids.indexOf(svg); if (at < 0) return;
    if (at > 0 && kids[0].classList.contains('ec-row')) kids[0].classList.add('ec-tabs');
    var rows = kids.slice(at + 1).filter(function (k) { return k.classList.contains('ec-row'); }), layers = rows[1];
    var dock = document.createElement('div'); dock.className = 'dock';
    kids.filter(function (k) { return k.classList.contains('ec-slider') || k.classList.contains('ec-ctl') || k.classList.contains('ec-say'); }).forEach(function (k) { dock.appendChild(k); });
    var more = document.createElement('details'); more.className = 'ec-more'; more.innerHTML = '<summary>更多選項和根據（可以不看）</summary>';
    [layers, root.querySelector('.ec-count'), root.querySelector('.ec-note')].forEach(function (k) { if (k) more.appendChild(k); });
    root.appendChild(dock); root.appendChild(more);
    more.addEventListener('toggle', function () { box.classList.toggle('open', more.open); });
  }
  function next() {
    if (!boxes.length) { if (location.hash) { var e = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (e && !moved) e.scrollIntoView(); } root.dataset.ready = '1'; return; }
    var at = boxes.findIndex(function (b) { var r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    draw(boxes.splice(at < 0 ? 0 : at, 1)[0]); setTimeout(next, 0);
  }
  var moved = false; ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, function () { moved = true; }, { passive: true }); });
  setTimeout(next, 0);
  // the side menu marks where you are
  var links = {}, heads = [].slice.call(document.querySelectorAll('h2[id],h3[id]'));
  document.querySelectorAll('nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var cur = null;
  addEventListener('scroll', function () {
    var h = heads.filter(function (x) { return x.getBoundingClientRect().top < 120; }).pop(), a = h && links[h.id];
    if (a === cur) return; if (cur) cur.classList.remove('on'); if (a) { a.classList.add('on'); if (innerWidth > 900) a.scrollIntoView({ block: 'nearest' }); } cur = a;
  }, { passive: true });
})();
