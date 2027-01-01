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

  // Compact display for large stats (20,565 -> 20.6K); exact value stays in tooltip/aria-label.
  function compact(n) {
    var abs = Math.abs(n);
    if (abs < 1000) return String(Math.round(n));
    var units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
    for (var i = 0; i < units.length; i++) {
      if (abs >= units[i][0]) {
        var v = n / units[i][0];
        var r = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
        if (Math.abs(r) >= 1000 && i > 0) { r = Math.round(r / 100) / 10; return r.toString().replace(/\.0$/, '') + units[i - 1][1]; }
        return r.toString().replace(/\.0$/, '') + units[i][1];
      }
    }
    return String(n);
  }
  function exact(n) { return Number(n).toLocaleString('en-US'); }

  // True live stats only: bot pushes /stats.json from real guild cache. No hardcoded fallback.
  function loadStats() {
    fetch('/stats.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var fresh = d && typeof d.updated === 'number' && (Date.now() - d.updated) < 86400000;
        document.querySelectorAll('[data-stat]').forEach(function (el) {
          var key = el.dataset.stat;
          var v = fresh ? d[key] : null;
          if (typeof v === 'number' && v > 0) {
            // Ping stays exact; large counts show compact K/M with accurate tooltip.
            el.textContent = key === 'ping' ? exact(v) : compact(v);
            el.title = exact(v) + (key === 'ping' ? ' ms' : ' ' + key);
            el.setAttribute('aria-label', exact(v) + ' ' + key);
          } else {
            el.textContent = '—';
            el.removeAttribute('title');
            el.removeAttribute('aria-label');
          }
        });
        var up=document.querySelector('[data-stat-uptime]');
        if(up){ if(fresh&&d.uptime>0){var h=Math.floor(d.uptime/3600),m=Math.floor(d.uptime%3600/60);up.textContent=h+'h '+m+'m';}else up.textContent='—'; }
        if(fresh&&d.support) showSupport(d.support.name,d.support.members,d.support.online,d.support.icon);
        var upd=document.getElementById('statsUpdated');
        if(upd&&fresh) upd.textContent='Last updated '+new Date(d.updated).toLocaleTimeString()+' · live from the bot';
        function esc(x){return String(x||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
        var gr=document.getElementById('guildRow');
        if(gr&&fresh&&Array.isArray(d.guilds)) gr.innerHTML=d.guilds.slice(0,40).concat(d.guilds.slice(0,40)).map(function(g){var m=Number(g.members||0);return '<div class="guild-chip" title="'+esc(g.name)+' — '+exact(m)+' members">'+(g.icon?'<img loading="lazy" src="'+esc(g.icon)+'" alt="">':'')+'<b>'+esc(g.name)+'</b><small title="'+exact(m)+' members">'+compact(m)+' members</small></div>'}).join('');
        var pr=document.getElementById('peopleRow');
        if(pr&&fresh&&Array.isArray(d.people)) pr.innerHTML=d.people.slice(0,40).concat(d.people.slice(0,40)).map(function(u){return '<div class="person-chip">'+(u.avatar?'<img loading="lazy" src="'+esc(u.avatar)+'" alt="">':'')+'<b>'+esc(u.name)+'</b><small>Level '+Number(u.level||0)+'</small></div>'}).join('');
      }).catch(function () {});
  }
  // Support server: live member/online counts from Discord's public invite API
  // (stats.json "support" field wins when the bot provides it). No fake numbers.
  function showSupport(name, members, online, icon) {
    var n=document.getElementById('supportName'), m=document.getElementById('supportMembers'),
        o=document.getElementById('supportOnline'), i=document.getElementById('supportIcon');
    if(n&&name) n.textContent=name;
    if(m) m.textContent=(typeof members==='number'&&members>0)?compact(members):'—';
    if(m&&members>0) m.title=exact(members)+' members';
    if(o) o.textContent=(typeof online==='number'&&online>=0)?compact(online):'—';
    if(o&&online>=0) o.title=exact(online)+' online now';
    if(i&&icon) i.src=icon;
  }
  function loadSupport() {
    fetch('https://discord.com/api/v10/invites/DDa43X24sY?with_counts=true', {cache:'no-store'})
      .then(function(r){return r.ok?r.json():null;})
      .then(function(d){
        if(!d||!d.guild) return;
        var icon=d.guild.icon?('https://cdn.discordapp.com/icons/'+d.guild.id+'/'+d.guild.icon+'.png?size=128'):null;
        showSupport(d.guild.name, d.approximate_member_count, d.approximate_presence_count, icon);
      }).catch(function(){});
  }
  loadSupport(); setInterval(loadSupport, 120000);
  loadStats(); setInterval(loadStats, 60000);

  // Top servers / top users marquee: pause on hover/touch, drag or scroll to scrub manually.
  document.querySelectorAll('.showcase-row').forEach(function (row) {
    row.setAttribute('tabindex', '0');
    row.title = 'Drag to scroll';
    var anim = null, dragging = false, startX = 0, startTime = 0;
    function getAnim() {
      if (!anim || anim.playState === 'idle') anim = row.getAnimations().filter(function (a) { return a.animationName === 'marquee'; })[0] || row.getAnimations()[0] || null;
      return anim;
    }
    function scrubBy(dx) {
      var a = getAnim(); if (!a || !a.effect) return;
      var dur = a.effect.getTiming().duration || 60000;
      var loop = row.scrollWidth / 2; if (!loop) return;
      var t = (startTime - dx / loop * dur) % dur; if (t < 0) t += dur;
      a.currentTime = t;
    }
    function pause() { row.classList.add('is-paused'); var a = getAnim(); if (a) a.pause(); }
    function resume() { if (dragging) return; row.classList.remove('is-paused'); var a = getAnim(); if (a) a.play(); }
    row.addEventListener('pointerdown', function (e) {
      dragging = true; startX = e.clientX;
      var a = getAnim(); startTime = a ? (a.currentTime || 0) : 0;
      pause();
      try { row.setPointerCapture(e.pointerId); } catch (_) {}
    }, { passive: true });
    row.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      scrubBy(e.clientX - startX);
    }, { passive: true });
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      row.addEventListener(ev, function () { dragging = false; resume(); }, { passive: true });
    });
    row.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        var a = getAnim(); startTime = a ? (a.currentTime || 0) : 0;
        pause(); scrubBy(-e.deltaX);
        clearTimeout(row._wheelT); row._wheelT = setTimeout(resume, 1200);
      }
    }, { passive: false });
    ['mouseenter', 'focusin'].forEach(function (ev) { row.addEventListener(ev, pause, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { row.addEventListener(ev, resume, { passive: true }); });
  });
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

  // Mobile hamburger menu (Docs / Donate / Support / Premium etc.)
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.getElementById('siteLinks');
  if (navToggle && navLinks) {
    function setMenu(open) {
      navLinks.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      setMenu(!navLinks.classList.contains('open'));
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('click', function (e) {
      if (navLinks.classList.contains('open') && !navLinks.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    matchMedia('(min-width: 1021px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }
})();
