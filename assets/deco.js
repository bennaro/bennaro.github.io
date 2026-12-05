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

  /// Text in the poster face, for stamps, tags and keys.
  function label(x, y, size, text, cls) {
    return '<text class="t ' + (cls || '') + '" x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle">' + text + '</text>';
  }

  var SUITS = {
    heart: 'M60 100 C20 70 14 48 26 34 C38 20 56 26 60 40 C64 26 82 20 94 34 C106 48 100 70 60 100Z',
    diamond: 'M60 14 L96 60 L60 106 L24 60Z',
    spade: 'M60 16 C100 50 106 70 92 82 C82 90 68 86 64 76 L72 104 L48 104 L56 76 C52 86 38 90 28 82 C14 70 20 50 60 16Z',
    club: 'M60 18 a18 18 0 1 1 -0.1 0Z M34 50 a18 18 0 1 1 -0.1 0Z M86 50 a18 18 0 1 1 -0.1 0Z M54 64 L66 64 L74 104 L46 104Z'
  };

  var ART = {
    shuriken: function () {
      var s4 = 'M60 4 L70 50 L116 60 L70 70 L60 116 L50 70 L4 60 L50 50Z';
      return '<path class="ink-pink" d="' + s4 + '" transform="translate(5 5)"/>' +
        '<path class="ink-dark line" d="' + s4 + '"/><circle class="paper line" cx="60" cy="60" r="11"/>';
    },
    clock: function () {
      return '<circle class="ink-pink" cx="62" cy="68" r="40" transform="translate(4 4)"/>' +
        '<path class="ink-yellow line" d="M24 30 a16 16 0 0 1 26 -10Z M96 30 a16 16 0 0 0 -26 -10Z"/>' +
        '<circle class="ink-yellow line" cx="60" cy="66" r="40"/><circle class="paper" cx="60" cy="66" r="29"/>' +
        '<path class="line" d="M60 66 L60 46 M60 66 L74 74 M44 108 l-6 8 M76 108 l6 8"/>' +
        '<path class="line" d="M6 50 q-6 12 0 24 M114 50 q6 12 0 24 M16 56 q-3 6 0 12 M104 56 q3 6 0 12"/>';
    },
    roof: function () {
      return '<path class="ink-pink" d="M10 70 Q60 64 110 70 L96 52 Q60 38 24 52Z" transform="translate(4 5)"/>' +
        '<path class="ink-red line" d="M10 70 Q60 64 110 70 L96 52 Q60 38 24 52Z"/>' +
        '<path class="ink-red line" d="M34 44 Q60 34 86 44 L76 30 Q60 22 44 30Z"/>' +
        '<path class="line" d="M60 22 L60 8 M30 70 L30 100 M90 70 L90 100 M30 84 L90 84"/>';
    },
    zz: function () {
      return label(48, 92, 76, 'Z', 'shadow-pink') + label(44, 88, 76, 'Z', 'fill-yellow') +
        label(92, 52, 46, 'Z', 'shadow-pink') + label(89, 49, 46, 'Z', 'fill-yellow');
    },
    suit: function (id, kind) {
      var d = SUITS[kind || 'heart'];
      var red = kind === 'heart' || kind === 'diamond';
      return '<path class="ink-' + (red ? 'yellow' : 'pink') + '" d="' + d + '" transform="translate(5 5)"/>' +
        '<path class="' + (red ? 'ink-red' : 'ink-dark') + ' line" d="' + d + '"/>';
    },
    card: function () {
      return '<rect class="ink-pink" x="26" y="12" width="70" height="98" rx="10" transform="translate(6 6) rotate(8 60 60)"/>' +
        '<g transform="rotate(8 60 60)"><rect class="paper line" x="26" y="12" width="70" height="98" rx="10"/>' +
        label(42, 40, 22, 'A', 'fill-red') +
        '<path class="ink-red" d="' + SUITS.heart + '" transform="translate(42 44) scale(0.32)"/></g>';
    },
    chip: function () {
      return '<circle class="ink-pink" cx="64" cy="64" r="40"/><circle class="ink-yellow line" cx="60" cy="60" r="40"/>' +
        '<circle class="line dashed" cx="60" cy="60" r="30"/><circle class="paper line" cx="60" cy="60" r="16"/>';
    },
    stamp: function (id, text) {
      text = text || 'HIT!';
      var bad = text === 'BUST!';
      return '<g transform="rotate(-12 60 60)"><rect class="' + (bad ? 'ink-red' : 'ink-yellow') + ' line" x="8" y="34" width="104" height="52" rx="10"/>' +
        label(60, 76, 40, text, bad ? 'fill-paper' : 'fill-navy') + '</g>';
    },
    tag: function (id, text) {
      text = text || '.MD';
      return '<path class="ink-pink" d="M14 34 L92 34 L112 60 L92 86 L14 86Z" transform="translate(5 5)"/>' +
        '<path class="paper line" d="M14 34 L92 34 L112 60 L92 86 L14 86Z"/><circle class="line" cx="92" cy="60" r="6"/>' +
        label(50, 72, 30, text, 'fill-navy');
    },
    keycap: function () {
      return '<rect class="ink-pink" x="14" y="18" width="92" height="86" rx="18" transform="translate(5 6)"/>' +
        '<rect class="ink-yellow line" x="14" y="18" width="92" height="86" rx="18"/>' +
        '<rect class="paper" x="24" y="26" width="72" height="62" rx="12"/>' + label(60, 72, 34, '⌘V', 'fill-navy');
    },
    coin: function () {
      return '<circle class="ink-pink" cx="64" cy="64" r="38"/><circle class="ink-yellow line" cx="60" cy="60" r="38"/>' +
        '<circle class="line" cx="60" cy="60" r="28"/>' + label(60, 72, 30, 'kr', 'fill-navy');
    },
    note: function () {
      return '<rect class="ink-pink" x="8" y="30" width="104" height="60" rx="6" transform="translate(5 6) rotate(-8 60 60)"/>' +
        '<g transform="rotate(-8 60 60)"><rect class="ink-green line" x="8" y="30" width="104" height="60" rx="6"/>' +
        '<circle class="paper line" cx="60" cy="60" r="18"/>' + label(60, 69, 22, '100', 'fill-navy') + '</g>';
    },
    register: function () {
      return '<path class="ink-pink" d="M16 58 L104 58 L112 108 L8 108Z" transform="translate(5 5)"/>' +
        '<rect class="ink-dark line" x="40" y="18" width="40" height="24" rx="4"/><rect class="ink-yellow" x="45" y="23" width="30" height="14"/>' +
        '<path class="line" d="M60 42 L60 58"/>' +
        '<path class="ink-red line" d="M16 58 L104 58 L112 108 L8 108Z"/>' +
        '<path class="paper line" d="M28 68 h12 M52 68 h12 M76 68 h12 M28 80 h12 M52 80 h12 M76 80 h12"/>' +
        '<rect class="paper line" x="20" y="92" width="80" height="10" rx="3"/>';
    },
    question: function () {
      return label(64, 104, 110, '?', 'shadow-pink') + label(60, 100, 110, '?', 'fill-yellow');
    },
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
    // a big smiling sun with wavy rays, for the front page
    sun: function () {
      var rays = '';
      for (var k = 0; k < 12; k++) {
        var a = k / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
        var x1 = 60 + c * 40, y1 = 60 + s * 40, x2 = 60 + c * 58, y2 = 60 + s * 58;
        var mx = 60 + c * 49 - s * 6, my = 60 + s * 49 + c * 6;
        rays += 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' ';
      }
      return '<path class="stroke-pink" d="' + rays + '" transform="translate(4 4)"/><path class="stroke-yellow" d="' + rays + '"/>' +
        '<circle class="ink-pink" cx="64" cy="64" r="32"/><circle class="ink-yellow line" cx="60" cy="60" r="32"/>' +
        '<path class="line" d="M46 56 q5 -6 10 0 M64 56 q5 -6 10 0"/><path class="line" d="M48 68 q12 12 24 0"/>' +
        '<circle class="ink-pink" cx="44" cy="66" r="4"/><circle class="ink-pink" cx="76" cy="66" r="4"/>';
    },
    // a paper plane pointing right (drawn in 0 0 160 80, shown cropped to the plane)
    plane: function () {
      return '<path class="ink-pink" d="M70 46 L154 14 L104 66Z" transform="translate(4 5)"/>' +
        '<path class="paper line" d="M70 46 L154 14 L104 66Z"/>' +
        '<path class="ink-yellow line" d="M154 14 L98 52 L104 72Z"/>' +
        '<path class="line" d="M154 14 L98 52"/>';
    }
  };

  // ---- where they go -----------------------------------------------------------------------------------
  // [figure, container, css position, size px, drift speed, wide screens only, variant, spin per px scrolled]
  // Each app page gets figures from its own world; the front page keeps the moon, the eye and the planet.

  var PAGES = {
    home: [
      ['moon', '.hero', 'right:7%;top:14%', 120, 0.12, false],
      ['swirl', '.hero', 'left:-1%;bottom:6%', 96, 0.2, true],
      ['sparkle', '.hero', 'right:30%;top:62%', 34, 0.3, true],
      ['eye', '#apps', 'right:-150px;top:20px', 100, -0.08, true],
      ['planet', '#apps', 'left:-170px;bottom:140px', 110, 0.1, true],
      ['sparkle', '#apps', 'left:-60px;top:38%', 26, 0.25, true],
      ['sun', '#apps', 'right:-330px;top:40%', 280, 0.06, true, null, 0.04],
      ['sparkle', '#apps', 'right:-70px;bottom:30px', 30, 0.3, true]
    ],
    ninjaalarm: [
      ['shuriken', '.app-hero', 'left:9%;top:20%', 70, 0.25, false, null, 0.6],
      ['shuriken', '.app-hero', 'right:14%;bottom:10%', 46, 0.35, true, null, -0.9],
      ['zz', '.app-hero', 'right:9%;top:12%', 90, 0.12, false],
      ['roof', '.content', 'left:-190px;top:120px', 150, 0.06, true],
      ['clock', '.content', 'right:-170px;top:520px', 110, -0.05, true],
      ['shuriken', '.content', 'left:-120px;top:1050px', 60, 0.1, true, null, 0.5],
      ['clock', '.content', 'right:-150px;top:1500px', 80, 0.08, true]
    ],
    pocketpoker: [
      ['card', '.app-hero', 'left:8%;top:16%', 110, 0.15, false],
      ['suit', '.app-hero', 'right:12%;top:18%', 64, 0.25, false, 'spade'],
      ['chip', '.app-hero', 'right:20%;bottom:8%', 54, 0.35, true],
      ['stamp', '.content', 'left:-200px;top:80px', 150, 0.06, true, 'HIT!'],
      ['suit', '.content', 'right:-140px;top:380px', 60, -0.05, true, 'heart'],
      ['stamp', '.content', 'right:-200px;top:760px', 150, 0.08, true, 'BUST!'],
      ['suit', '.content', 'left:-130px;top:1100px', 56, 0.1, true, 'club'],
      ['suit', '.content', 'right:-120px;top:1400px', 50, -0.04, true, 'diamond']
    ],
    txtmaker: [
      ['keycap', '.app-hero', 'left:9%;top:18%', 100, 0.15, false],
      ['tag', '.app-hero', 'right:9%;top:16%', 110, 0.22, false, '.MD'],
      ['tag', '.app-hero', 'right:17%;bottom:6%', 90, 0.32, true, '.PDF'],
      ['tag', '.content', 'left:-190px;top:140px', 120, 0.07, true, '.TXT'],
      ['tag', '.content', 'right:-190px;top:560px', 120, -0.05, true, '.HTML'],
      ['sparkle', '.content', 'left:-90px;top:900px', 34, 0.2, true]
    ],
    leftoff: [
      ['moon', '.app-hero', 'left:9%;top:18%', 90, 0.15, false],
      ['sparkle', '.app-hero', 'right:14%;top:22%', 36, 0.3, true],
      ['clock', '.app-hero', 'right:10%;bottom:10%', 80, 0.2, true],
      ['tag', '.content', 'left:-190px;top:140px', 120, 0.07, true, '.MD'],
      ['clock', '.content', 'right:-170px;top:620px', 100, -0.05, true],
      ['sparkle', '.content', 'left:-90px;top:1100px', 30, 0.2, true]
    ],
    phonemouse: [
      ['sparkle', '.app-hero', 'left:12%;top:24%', 40, 0.25, true],
      ['sparkle', '.app-hero', 'right:14%;bottom:20%', 30, 0.3, true]
    ],
    telleskjema: [
      ['register', '.app-hero', 'left:7%;top:20%', 120, 0.14, false],
      ['coin', '.app-hero', 'right:11%;top:16%', 70, 0.25, false],
      ['note', '.app-hero', 'right:18%;bottom:8%', 100, 0.3, true],
      ['coin', '.content', 'left:-140px;top:200px', 60, 0.08, true],
      ['note', '.content', 'right:-190px;top:600px', 130, -0.05, true],
      ['coin', '.content', 'right:-120px;top:1100px', 50, 0.12, true]
    ],
    whosthatpokemon: [
      ['question', '.app-hero', 'left:10%;top:16%', 100, 0.18, false],
      ['question', '.app-hero', 'right:12%;bottom:10%', 70, 0.28, true],
      ['sparkle', '.app-hero', 'right:22%;top:20%', 34, 0.3, true],
      ['question', '.content', 'left:-150px;top:500px', 80, 0.08, true]
    ]
  };

  var page = (window.location.pathname.split('/').filter(Boolean)[0] || 'home').toLowerCase();
  var PLACES = PAGES[page] || PAGES.home;

  // ---- PhoneMouse: mice on very long cables winding down the margins, drawn in as you scroll ---------

  var cables = [];

  function cable(side) {
    var host = document.querySelector('.content');
    if (!host) return;
    var height = Math.max(900, host.offsetHeight - 200);
    var w = 220;
    // a wandering line: big lazy waves with a couple of loops, down the margin
    var d = 'M110 0', x = 110;
    for (var y = 60; y < height - 120; y += 60) {
      var nx = 110 + Math.sin(y / 170 + (side === 'left' ? 0 : 2)) * 70;
      if (Math.round(y / 60) % 7 === 3) {         // a loop now and then
        d += ' C' + (nx + 70) + ' ' + (y - 40) + ' ' + (nx + 70) + ' ' + (y + 40) + ' ' + nx + ' ' + (y + 20) +
          ' C' + (nx - 60) + ' ' + y + ' ' + (nx - 20) + ' ' + (y - 50) + ' ' + nx + ' ' + (y + 10);
      } else {
        d += ' S' + ((x + nx) / 2 + (side === 'left' ? 30 : -30)) + ' ' + (y - 20) + ' ' + nx.toFixed(1) + ' ' + y;
      }
      x = nx;
    }
    var end = height - 120;
    d += ' L' + x.toFixed(1) + ' ' + end;
    var el = document.createElement('div');
    el.className = 'deco deco-cable deco-wide';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = (side === 'left' ? 'left:-250px' : 'right:-250px') + ';top:40px;width:' + w + 'px';
    el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + height + '" style="height:' + height + 'px">' +
      '<path class="cable-shadow" d="' + d + '" transform="translate(4 4)"/><path class="cable" d="' + d + '"/>' +
      // the phone-shaped mouse from the app icon: a cream phone with two buttons, a 3D wheel, speakers and port
      '<g class="cable-mouse" transform="translate(' + (x - 34).toFixed(1) + ' ' + (end - 6) + ')">' +
      '<rect class="ink-dark" x="6" y="7" width="68" height="124" rx="18"/>' +
      '<rect class="ink-cream mouse-edge" x="0" y="0" width="68" height="124" rx="18"/>' +
      '<path class="mouse-ink" d="M34 0 L34 46 M0 48 L68 48"/>' +
      '<rect class="ink-pink-dark" x="27.5" y="13" width="13" height="23" rx="6.5"/>' +
      '<rect class="ink-pink" x="27.5" y="11" width="13" height="20" rx="6.5"/>' +
      '<rect class="ink-cream" x="30.5" y="14" width="3" height="7" rx="1.5" opacity=".7"/>' +
      '<g class="ink-dark"><circle cx="14" cy="114" r="1.8"/><circle cx="19.5" cy="114" r="1.8"/><circle cx="25" cy="114" r="1.8"/>' +
      '<rect x="29" y="112" width="10" height="4" rx="2"/>' +
      '<circle cx="43" cy="114" r="1.8"/><circle cx="48.5" cy="114" r="1.8"/><circle cx="54" cy="114" r="1.8"/></g>' +
      '</g></svg>';
    host.classList.add('has-deco');
    host.appendChild(el);
    var path = el.querySelector('.cable'), shadow = el.querySelector('.cable-shadow');
    var length = path.getTotalLength();
    [path, shadow].forEach(function (p) { p.style.strokeDasharray = length; });
    cables.push({ el: el, paths: [path, shadow], mouse: el.querySelector('.cable-mouse'), length: length });
  }

  /// The cable draws itself as its stretch of the page scrolls into view; the mouse shows at the end.
  function drawCable(c) {
    var r = c.el.getBoundingClientRect();
    var seen = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / r.height));
    if (reduce) seen = 1;
    c.paths.forEach(function (p) { p.style.strokeDashoffset = (c.length * (1 - seen)).toFixed(0); });
    c.mouse.style.opacity = seen > 0.97 ? 1 : 0;
  }

  var drifting = [];
  var n = 0;

  function make(name, viewBox, variant) {
    var el = document.createElement('div');
    el.className = 'deco deco-' + name;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="' + (viewBox || '0 0 120 120') + '" focusable="false">' + ART[name](++n, variant) + '</svg>';
    return el;
  }

  function place() {
    PLACES.forEach(function (p) {
      var host = document.querySelector(p[1]);
      if (!host) return;
      var el = make(p[0], null, p[6]);
      el.style.cssText = p[2] + ';width:' + p[3] + 'px';
      if (p[5]) el.classList.add('deco-wide');
      host.classList.add('has-deco');
      host.appendChild(el);
      // a figure that would hang below the end of its section (a short page) would make the page longer
      if (el.offsetTop + el.offsetHeight > host.offsetHeight - 20) { el.remove(); return; }
      drifting.push({ el: el, speed: p[4], spin: p[7] || 0 });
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
      if (d.spin) d.el.style.rotate = (y * d.spin).toFixed(1) + 'deg';
    });
    cables.forEach(drawCable);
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
    if (page === 'phonemouse') { cable('left'); cable('right'); }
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
