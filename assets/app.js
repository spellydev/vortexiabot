/* Vortexia site interactions — reveal, counters, command explorer, copy chips. */
(function () {
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal (once)
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Animated counters
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, end = +el.dataset.count;
      cio.unobserve(el);
      if (reduced) { el.textContent = end; return; }
      var st = performance.now();
      (function tick(n) {
        var p = Math.min(1, (n - st) / 1300);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(st);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });

  // True live stats only: bot pushes /stats.json from real guild cache. No hardcoded fallback.
  function loadStats() {
    fetch('/stats.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var fresh = d && typeof d.updated === 'number' && (Date.now() - d.updated) < 3600000;
        document.querySelectorAll('[data-stat]').forEach(function (el) {
          var v = fresh ? d[el.dataset.stat] : null;
          el.textContent = (typeof v === 'number' && v > 0) ? v.toLocaleString('en-US') : '—';
        });
      }).catch(function () {});
  }
  loadStats(); setInterval(loadStats, 60000);

  // Copy helper with feedback
  function copyText(text, el, doneLabel) {
    function done() {
      if (!el) return;
      var old = el.textContent;
      el.textContent = doneLabel || 'Copied ✓';
      el.classList.add('copied');
      setTimeout(function () { el.textContent = old; el.classList.remove('copied'); }, 1300);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else { done(); }
  }

  // Setup-page chips: click to copy
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.title = 'Click to copy';
    chip.addEventListener('click', function () { copyText(chip.textContent.trim(), chip); });
  });

  // Homepage command explorer
  var box = document.getElementById('cmdChips');
  var search = document.getElementById('cmdSearch');
  if (box && search) {
    var CMDS = [
      ['/setup', 'setup checklist start'], ['/help', 'commands menu'],
      ['/automod panel', 'automod spam filter'], ['/automod antinuke enable', 'anti-nuke security protect'],
      ['/ban', 'moderation ban member'], ['/timeout', 'moderation mute timeout'],
      ['/play', 'music song voice'], ['/ticket setup', 'tickets support'],
      ['/giveaway create', 'giveaway prize'], ['/daily', 'economy coins reward'],
      ['/rank', 'levels xp'], ['/welcome', 'welcome autorole greetings'],
      ['/voicemaster setup', 'voice join to create'], ['/mcstatus', 'minecraft server status'],
      ['/premium', 'premium no-prefix'], ['/balance', 'economy cash wallet']
    ];
    function render(q) {
      q = (q || '').trim().toLowerCase();
      var list = CMDS.filter(function (c) {
        return !q || c[0].toLowerCase().includes(q) || c[1].includes(q);
      });
      box.innerHTML = list.length
        ? list.map(function (c) {
            return '<button type="button" class="chip" data-cmd="' + c[0] + '" title="Click to copy">' + c[0] + '</button>';
          }).join('')
        : '<span style="color:var(--faint)">No match here — try the full command list.</span>';
      box.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () { copyText(chip.dataset.cmd, chip); });
      });
    }
    search.addEventListener('input', function () { render(search.value); });
    render('');
  }
})();
