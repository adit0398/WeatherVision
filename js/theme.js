/* ============================================================
   AGENT 2 — FRONTEND CORE DEVELOPER
   theme.js — Dark / Light Theme Management
   ============================================================ */

'use strict';

const Theme = (() => {
  let _current = 'dark';
  const ROOT   = document.documentElement;

  function init() {
    _current = Storage.getTheme();
    _apply(_current);
    _setupToggle();
  }

  function _apply(theme) {
    ROOT.setAttribute('data-theme', theme);
    const thumb  = Utils.qs('#themeThumb');
    if (thumb) thumb.textContent = theme === 'dark' ? '🌙' : '☀️';

    // Update meta theme-color
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0a0f1e' : '#e8f4fd';
  }

  function _setupToggle() {
    const btn = Utils.qs('#themeToggle');
    if (!btn) return;
    btn.addEventListener('click', toggle);
    btn.setAttribute('aria-label', `Switch to ${_current === 'dark' ? 'light' : 'dark'} theme`);
  }

  function toggle() {
    _current = _current === 'dark' ? 'light' : 'dark';
    _apply(_current);
    Storage.setTheme(_current);

    const btn = Utils.qs('#themeToggle');
    if (btn) btn.setAttribute('aria-label', `Switch to ${_current === 'dark' ? 'light' : 'dark'} theme`);
  }

  function get() { return _current; }

  return { init, toggle, get };
})();
