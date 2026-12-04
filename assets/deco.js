// A few risograph figures in the margins: a sleeping moon, an eye, a ringed planet, swirls and sparkles,
// drifting at their own pace as you scroll, and a paper plane that flies through the page with the scroll.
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

  // ---- the plane --------------------------------------------------------------------------------------
  // Scrolling sets where the plane is headed (across the screen and back, lower as you go down the page).
  // The plane follows with some lag, so it glides on when you stop; its nose points where it's actually
  // going, it rocks like paper, and when nothing happens it floats forward and slowly sinks. Behind it, a
  // dashed trail of where it has been: longer and more spaced out the faster it flies.

  var plane, trail, trailPath;
  var pos = null, vel = { x: 0, y: 0 }, angle = 0, facing = 1, drift = 0, lastScroll = 0;
  var points = [];

  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function size() { return window.innerWidth < 700 ? 70 : 110; }

  /// Where scrolling wants the plane: one and a half crossings over the page, a third of the way in at the top.
  function target() {
    var w = window.innerWidth, h = window.innerHeight, s = size();
    var run = progress() * 1.5 + 0.35;
    var t = run % 1;
    var dir = Math.floor(run) % 2 === 0 ? 1 : -1;
    var span = w + s * 2;
    var x = dir > 0 ? -s + t * span : w + s - t * span;
    var y = h * (0.2 + 0.5 * progress()) + Math.sin(t * Math.PI * 2) * h * 0.08;
    return { x: x + drift * dir, y: y };
  }

  function step(now) {
    var s = size();
    var goal = target();
    if (!pos) pos = { x: goal.x, y: goal.y };
    var idle = now - lastScroll > 400;
    if (idle) drift = Math.min(drift + 0.35, 180);    // floats on a little by itself …
    else drift *= 0.96;
    var sink = idle ? Math.min(40, (now - lastScroll - 400) / 60) : 0;   // … and sinks slowly
    var nx = pos.x + (goal.x - pos.x) * 0.07;
    var ny = pos.y + (goal.y + sink - pos.y) * 0.07 + Math.sin(now / 520) * 0.35;
    vel = { x: nx - pos.x, y: ny - pos.y };
    pos = { x: nx, y: ny };

    var speed = Math.hypot(vel.x, vel.y);
    if (Math.abs(vel.x) > 0.4) facing = vel.x > 0 ? 1 : -1;
    // nose along the motion (seen in the direction it faces), eased so it turns like paper, not a needle
    var heading = speed > 0.15 ? Math.atan2(vel.y, Math.abs(vel.x)) * 180 / Math.PI : 6;
    heading = Math.max(-40, Math.min(40, heading));
    angle += (heading - angle) * 0.12;
    var roll = Math.sin(now / 340) * (8 + Math.min(speed, 12) * 1.5);  // rocking, more when it's fast

    plane.style.width = s + 'px';
    plane.style.transform = 'translate(' + (pos.x - s / 2).toFixed(1) + 'px,' + (pos.y - s * 0.4).toFixed(1) +
      'px) perspective(400px) scaleX(' + facing + ') rotate(' + angle.toFixed(1) + 'deg) rotateX(' + roll.toFixed(1) + 'deg)';

    // trail: from the tail, kept longer the faster the plane goes
    var rad = angle * Math.PI / 180;
    var tail = { x: pos.x - facing * Math.cos(rad) * s * 0.42, y: pos.y + 4 - Math.sin(rad) * s * 0.42, t: now };
    points.push(tail);
    var keep = 250 + Math.min(speed, 20) * 70;        // milliseconds of trail
    while (points.length && now - points[0].t > keep) points.shift();
    if (points.length > 1) {
      var d = 'M' + points.map(function (p) { return p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' L');
      trailPath.setAttribute('d', d);
      trailPath.setAttribute('stroke-dasharray', '3 ' + (6 + Math.min(speed, 20) * 1.4).toFixed(1));
      trail.style.opacity = Math.min(0.7, speed / 3).toFixed(2);
    }
    window.requestAnimationFrame(step);
  }

  var queued = false;
  function frame() {
    queued = false;
    var y = window.scrollY;
    drifting.forEach(function (d) {
      d.el.style.translate = '0 ' + (-y * d.speed).toFixed(1) + 'px';
    });
  }

  function onScroll() {
    lastScroll = performance.now();
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(frame);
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
    if (!reduce) {
      trail = document.createElement('div');
      trail.className = 'deco-trail';
      trail.setAttribute('aria-hidden', 'true');
      trail.innerHTML = '<svg width="100%" height="100%"><path fill="none" stroke-linecap="round"/></svg>';
      trailPath = trail.querySelector('path');
      document.body.appendChild(trail);
      plane = make('plane', '64 4 98 70');
      plane.classList.add('deco-plane');
      document.body.appendChild(plane);
      window.addEventListener('scroll', onScroll, { passive: true });
      window.requestAnimationFrame(step);
    }
    frame();
  });
})();
