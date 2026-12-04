// Theme: automatic by default (follows the system's light or dark setting, and changes with it). The round
// button in the header cycles Automatic → Always light → Always dark → Automatic and remembers the choice.
// Runs in <head>, so a saved choice never flashes the other theme first.
(function () {
  'use strict';
  var root = document.documentElement;
  var MODES = ['auto', 'light', 'dark'];

  function saved() {
    try {
      var value = localStorage.getItem('theme');
      return value === 'light' || value === 'dark' ? value : 'auto';
    } catch (e) {
      return 'auto';
    }
  }

  function apply(mode) {
    if (mode === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);
  }

  apply(saved());

  document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.site-header nav');
    if (!nav) return;
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';

    var LABELS = {
      auto: { icon: '◐', label: 'Theme: automatic. Switch to always light.' },
      light: { icon: '☼', label: 'Theme: always light. Switch to always dark.' },
      dark: { icon: '☾', label: 'Theme: always dark. Switch to automatic.' }
    };

    function render(mode) {
      button.textContent = LABELS[mode].icon;
      button.setAttribute('aria-label', LABELS[mode].label);
      button.title = LABELS[mode].label.split('.')[0];
    }

    button.addEventListener('click', function () {
      var next = MODES[(MODES.indexOf(saved()) + 1) % MODES.length];
      try {
        if (next === 'auto') localStorage.removeItem('theme');
        else localStorage.setItem('theme', next);
      } catch (e) {}
      apply(next);
      render(next);
    });

    render(saved());
    nav.appendChild(button);
  });
})();
