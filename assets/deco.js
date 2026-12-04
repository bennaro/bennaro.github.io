// A few risograph figures in the margins: a sleeping moon, an eye, a ringed planet, swirls and sparkles,
// drifting at their own pace as you scroll. Clicks spray a little riso burst (from the edges of a card or
// button, which also presses in), and the pointer leaves a few small figures behind as it moves.
// Flat inks with an off-register outline and slightly rough edges. Purely decorative: hidden from screen
// readers, never in the way of a click, and still when reduced motion is asked for.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- the figures (viewBox 0 0 120 120 unless noted) --------------------------------------------------

  function spiral(cx, cy, turns, step) {
    var d = '';
    for (var a = 0; a <= turns * Math.PI * 2; a += 0.2) {
      var r = step * a;
      d += (d ? ' L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1);
    }
    return d;
  }

  var ART = {
    moon: function (id) {
      return '<defs><mask id="m' + id + '"><rect width="120" height="120" fill="#fff"/>' +
        '<circle cx="82" cy="44" r="40" fill="#000"/></mask></defs>' +
        '<circle class="ink-pink" cx="64" cy="64" r="46" mask="url(#m' + id + ')" transform="translate(5 5)"/>' +
        '<circle class="ink-yellow" cx="60" cy="60" r="46" mask="url(#m' + id + ')"/>' +
        '<path class="line" d="M30 70 q8 7 16 0"/><path class="line" d="M38 92 l-4 6 M46 94 l-2 7 M54 94 l0 7"/>';
    },
    eye: function () {
      return '<path class="ink-pink" d="M12 64 Q60 14 108 64 Q60 114 12 64Z" transform="translate(5 5)"/>' +
        '<path class="paper line" d="M12 64 Q60 14 108 64 Q60 114 12 64Z"/>' +
        '<circle class="ink-blue" cx="60" cy="64" r="20"/><circle class="ink-dark" cx="60" cy="64" r="9"/>' +
        '<circle class="paper" cx="65" cy="58" r="4"/>' +
        '<path class="line" d="M30 44 l-8 -12 M46 34 l-4 -14 M60 31 l0 -14 M74 34 l4 -14 M90 44 l8 -12"/>';
    },
    planet: function () {
      return '<circle class="ink-pink" cx="60" cy="60" r="28"/>' +
        '<ellipse class="line" cx="60" cy="60" rx="54" ry="14" transform="rotate(-18 60 60) translate(-3 3)"/>' +
        '<path class="ink-yellow" d="M44 46 a24 24 0 0 1 22 -10 a30 30 0 0 0 -22 10Z"/>' +
        '<circle class="ink-yellow" cx="100" cy="24" r="4"/><circle class="ink-blue" cx="18" cy="98" r="3"/>';
    },
    swirl: function () {
      var d = spiral(60, 60, 3.2, 2.7);
      return '<path class="stroke-pink" d="' + d + '" transform="translate(4 4)"/>' +
        '<path class="stroke-yellow" d="' + d + '"/>';
    },
    sparkle: function () {
      var star = 'M60 8 Q64 56 112 60 Q64 64 60 112 Q56 64 8 60 Q56 56 60 8Z';
      return '<path class="ink-pink" d="' + star + '" transform="translate(6 6)"/>' +
        '<path class="ink-yellow line" d="' + star + '"/>';
    },
    // a paper plane pointing right (drawn in 0 0 160 80, shown cropped to the plane)
    plane: function () {
      return '<path class="ink-pink" d="M70 46 L154 14 L104 66Z" transform="translate(4 5)"/>' +
        '<path class="paper line" d="M70 46 L154 14 L104 66Z"/>' +
        '<path class="ink-yellow line" d="M154 14 L98 52 L104 72Z"/>' +
        '<path class="line" d="M154 14 L98 52"/>';
    }
  };

  // ---- where they go: [figure, container, css position, size px, drift speed, wide screens only] --------

  var PLACES = [
    ['moon', '.hero', 'right:7%;top:14%', 120, 0.12, false],
    ['swirl', '.hero', 'left:-1%;bottom:6%', 96, 0.2, true],
    ['sparkle', '.hero', 'right:30%;top:62%', 34, 0.3, true],
    ['eye', '#apps', 'right:-150px;top:20px', 100, -0.08, true],
    ['planet', '#apps', 'left:-170px;bottom:140px', 110, 0.1, true],
    ['sparkle', '#apps', 'left:-60px;top:38%', 26, 0.25, true],
    ['swirl', '.app-hero', 'left:8%;top:26%', 84, 0.18, true],
    ['moon', '.app-hero', 'right:9%;top:14%', 84, 0.1, false],
    ['sparkle', '.app-hero', 'right:22%;bottom:16%', 30, 0.3, true],
    ['eye', '.content', 'right:-160px;top:420px', 100, -0.06, true],
    ['planet', '.content', 'left:-170px;top:1100px', 110, 0.08, true]
  ];

  var drifting = [];
  var n = 0;

  function make(name, viewBox) {
    var el = document.createElement('div');
    el.className = 'deco deco-' + name;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="' + (viewBox || '0 0 120 120') + '" focusable="false">' + ART[name](++n) + '</svg>';
    return el;
  }

  function place() {
    PLACES.forEach(function (p) {
      var host = document.querySelector(p[1]);
      if (!host) return;
      var el = make(p[0]);
      el.style.cssText = p[2] + ';width:' + p[3] + 'px';
      if (p[5]) el.classList.add('deco-wide');
      host.classList.add('has-deco');
      host.appendChild(el);
      drifting.push({ el: el, speed: p[4] });
    });
  }

  // ---- clicks and the pointer trail -------------------------------------------------------------------
  // The pointer is a little riso paper plane (site.css). A click on empty space sprays stars and dots
  // around the pointer and throws a tiny plane; a click on a card or button presses it into its shadow and
  // sprays from its edges. Moving the pointer leaves a few small figures behind that sink and fade.

  var INKS = ['var(--pink)', 'var(--yellow)', 'var(--outline)'];
  var PRESSABLE = '.app-card, .button, .jump a, .theme-toggle, .contact';

  function particle(kind, x, y, dx, dy, ink) {
    return '<span class="' + kind + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--dx:' +
      dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--ink:' + ink + ';--spin:' +
      (Math.random() * 180 - 90).toFixed(0) + 'deg"></span>';
  }

  function layer(html, life) {
    var box = document.createElement('div');
    box.className = 'click-burst';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = html;
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, life);
  }

  /// Around the pointer: a ring, nine bits flying out, and a thrown plane.
  function burstAt(x, y) {
    var html = '<span class="ring" style="left:' + x + 'px;top:' + y + 'px"></span>';
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 26 + Math.random() * 22;
      html += particle(i % 3 === 0 ? 'star' : 'dot', x, y, Math.cos(a) * dist, Math.sin(a) * dist, INKS[i % 3]);
    }
    layer(html, 700);
    var p = make('plane', '64 4 98 70');
    p.classList.add('thrown-plane');
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    document.body.appendChild(p);
    setTimeout(function () { p.remove(); }, 1300);
  }

  /// From the edges of a card or button: bits start on its outline and fly outwards.
  function burstFrom(el) {
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var count = Math.min(22, 10 + Math.round((r.width + r.height) / 60));
    var html = '';
    for (var i = 0; i < count; i++) {
      var a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      // the point where a ray from the middle leaves the rectangle
      var k = Math.min(Math.abs(r.width / 2 / (Math.cos(a) || 1e-6)), Math.abs(r.height / 2 / (Math.sin(a) || 1e-6)));
      var x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k;
      var dist = 18 + Math.random() * 26;
      html += particle(i % 3 === 0 ? 'star' : 'dot', x, y, Math.cos(a) * dist, Math.sin(a) * dist, INKS[i % 3]);
    }
    layer(html, 700);
    el.classList.remove('pressed');
    void el.offsetWidth;                               // restart the press animation
    el.classList.add('pressed');
    setTimeout(function () { el.classList.remove('pressed'); }, 500);
  }

  var last = null;
  var trailCount = 0;

  /// A small figure behind the pointer every ~36px of movement, at most a dozen at once.
  function trailAt(x, y) {
    if (last && Math.hypot(x - last.x, y - last.y) < 36) return;
    last = { x: x, y: y };
    if (trailCount > 12) return;
    var kinds = ['dot', 'dot', 'star', 'swirl'];
    var kind = kinds[Math.floor(Math.random() * kinds.length)];
    var el = document.createElement('span');
    el.className = 'trail-bit ' + kind;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = (x - 6 + Math.random() * 12).toFixed(0) + 'px';
    el.style.top = (y + 6 + Math.random() * 10).toFixed(0) + 'px';
    el.style.setProperty('--ink', INKS[Math.floor(Math.random() * 3)]);
    el.style.setProperty('--spin', (Math.random() * 240 - 120).toFixed(0) + 'deg');
    document.body.appendChild(el);
    trailCount++;
    setTimeout(function () { el.remove(); trailCount--; }, 900);
  }

  function frame() {
    var y = window.scrollY;
    drifting.forEach(function (d) {
      d.el.style.translate = '0 ' + (-y * d.speed).toFixed(1) + 'px';
    });
  }

  var queued = false;
  function onScroll() {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(function () { queued = false; frame(); });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    // rough, printed edges for every figure
    var defs = document.createElement('div');
    defs.setAttribute('aria-hidden', 'true');
    defs.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="riso-rough">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7"/>' +
      '<feDisplacementMap in="SourceGraphic" scale="2.5"/></filter></svg>';
    document.body.appendChild(defs);

    place();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      document.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var target = e.target.closest && e.target.closest(PRESSABLE);
        if (target) burstFrom(target);
        else burstAt(e.clientX, e.clientY);
      });
      // Let a card's press play before its link opens (plain clicks only; ⌘-click etc. work as usual).
      document.addEventListener('click', function (e) {
        var card = e.target.closest && e.target.closest('a.app-card');
        if (!card || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (card.target && card.target !== '_self') return;
        e.preventDefault();
        setTimeout(function () { window.location.href = card.href; }, 260);
      });
      document.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse') trailAt(e.clientX, e.clientY);
      }, { passive: true });
    }
    frame();
  });
})();
