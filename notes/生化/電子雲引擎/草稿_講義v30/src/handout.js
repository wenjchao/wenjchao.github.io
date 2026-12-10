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
    var inst = ECloud.create(box, form, opts);
    box.classList.add('done'); window.__models.push({ name: box.dataset.form, inst: inst, box: box });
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
