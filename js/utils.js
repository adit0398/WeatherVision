/* ============================================================
   AGENT 3 — API & DATA ENGINEER + AGENT 4 — QA/PERF
   utils.js — Shared Utility Functions
   ============================================================ */

'use strict';

const Utils = (() => {

  // ── Debounce ──────────────────────────────────────────────
  /**
   * Returns a debounced version of fn that delays invocation
   * by `wait` ms after the last call. (Agent 4: Performance)
   */
  function debounce(fn, wait = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  // ── Throttle ─────────────────────────────────────────────
  function throttle(fn, limit = 200) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= limit) { last = now; fn.apply(this, args); }
    };
  }

  // ── Date & Time ───────────────────────────────────────────
  function formatDate(date = new Date()) {
    return date.toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  function formatTime(unixTs, offsetSeconds = 0) {
    const ms  = (unixTs + offsetSeconds) * 1000;
    const d   = new Date(ms);
    const utc = d.getTime() + d.getTimezoneOffset() * 60000;
    const loc = new Date(utc);
    return loc.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    if (h < 21) return 'Good evening';
    return 'Good night';
  }

  function getLocalTime(timezone) {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(utcMs + timezone * 1000);
    return local.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  // ── Wind Direction ────────────────────────────────────────
  function getWindDirection(deg) {
    const dirs = ['N','NE','E','SE','S','SW','W','NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  // ── Pressure Trend ────────────────────────────────────────
  function getPressureLabel(hPa) {
    if (hPa > 1022) return 'High ↑';
    if (hPa < 1009) return 'Low ↓';
    return 'Normal →';
  }

  // ── UV Index ─────────────────────────────────────────────
  function getUVLabel(idx) {
    if (idx <= 2)  return { label: 'Low', color: '#56efb2' };
    if (idx <= 5)  return { label: 'Moderate', color: '#ffb347' };
    if (idx <= 7)  return { label: 'High', color: '#ff8c69' };
    if (idx <= 10) return { label: 'Very High', color: '#ff6b6b' };
    return { label: 'Extreme', color: '#c44' };
  }

  // ── DOM Helpers ───────────────────────────────────────────
  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return [...root.querySelectorAll(selector)];
  }

  function createElement(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    });
    children.forEach(child => {
      if (typeof child === 'string') el.insertAdjacentHTML('beforeend', child);
      else if (child) el.appendChild(child);
    });
    return el;
  }

  function setHtml(el, html) {
    if (el) el.innerHTML = html;
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function show(el) { el?.classList.remove('hidden'); }
  function hide(el) { el?.classList.add('hidden'); }

  function animateIn(el, animClass = 'anim--fadeUp') {
    if (!el) return;
    el.classList.remove(animClass);
    void el.offsetWidth; // reflow
    el.classList.add(animClass);
  }

  // ── String Helpers ────────────────────────────────────────
  function capitalize(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
  }

  function truncate(str, n = 24) {
    return str && str.length > n ? str.slice(0, n - 1) + '…' : str;
  }

  function slugify(str) {
    return str.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
  }

  // ── Number Helpers ────────────────────────────────────────
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // ── Validation ────────────────────────────────────────────
  function isValidCity(str) {
    return typeof str === 'string' && str.trim().length >= 2;
  }

  // ── Lazy Image Loading ────────────────────────────────────
  function lazyLoadImages() {
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const img = e.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }
            observer.unobserve(img);
          }
        });
      }, { rootMargin: '200px' });
      document.querySelectorAll('img[data-src]').forEach(img => obs.observe(img));
    }
  }

  return {
    debounce,
    throttle,
    formatDate,
    formatTime,
    getGreeting,
    getLocalTime,
    getWindDirection,
    getPressureLabel,
    getUVLabel,
    qs,
    qsa,
    createElement,
    setHtml,
    setText,
    show,
    hide,
    animateIn,
    capitalize,
    truncate,
    slugify,
    clamp,
    lerp,
    isValidCity,
    lazyLoadImages,
  };
})();
