// Theme: the system setting picks dark (ink navy) or light (beige paper); the round button in the header
// overrides it and remembers the choice. Runs in <head> so a saved choice never flashes the other theme.
(function () {
  'use strict';
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {}

  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  function current() { return root.getAttribute('data-theme') || (systemDark.matches ? 'dark' : 'light'); }

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.site-header nav');
    if (!nav) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    function label() {
      var dark = current() === 'dark';
      button.textContent = dark ? '☼' : '☾';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    }
    button.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      label();
    });
    systemDark.addEventListener('change', label);
    label();
    nav.appendChild(button);
  });
})();
