// A few risograph figures in the margins: a sleeping moon, an eye, a ringed planet, swirls and sparkles,
// drifting at their own pace as you scroll. Clicks spray a little riso burst and throw a paper plane.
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

  // ---- clicks -------------------------------------------------------------------------------------
  // The pointer is a little riso paper plane (site.css). Each click sprays a small burst of stars and dots
  // in the inks and throws a tiny plane off from the pointer.

  var INKS = ['var(--pink)', 'var(--yellow)', 'var(--outline)'];

  function burst(x, y) {
    var box = document.createElement('div');
    box.className = 'click-burst';
    box.setAttribute('aria-hidden', 'true');
    box.style.left = x + 'px';
    box.style.top = y + 'px';
    var html = '<span class="ring"></span>';
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
      var dist = 26 + Math.random() * 22;
      var kind = i % 3 === 0 ? 'star' : 'dot';
      html += '<span class="' + kind + '" style="--dx:' + (Math.cos(a) * dist).toFixed(0) + 'px;--dy:' +
        (Math.sin(a) * dist).toFixed(0) + 'px;--ink:' + INKS[i % 3] + ';--spin:' + (Math.random() * 180 - 90).toFixed(0) + 'deg"></span>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);

    // a tiny plane thrown up and to the right, gliding down as it goes
    var p = make('plane', '64 4 98 70');
    p.classList.add('thrown-plane');
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    document.body.appendChild(p);

    setTimeout(function () { box.remove(); }, 700);
    setTimeout(function () { p.remove(); }, 1300);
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
        if (e.button === 0) burst(e.clientX, e.clientY);
      });
    }
    frame();
  });
})();
