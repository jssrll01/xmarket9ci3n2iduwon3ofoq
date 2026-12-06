import { useRef as moUseRef, useLayoutEffect as moUseLayoutEffect } from "react";
import { useLocation as moUseLocation } from "react-router-dom";
// Shared motion helpers for XMARKET. No dependencies. Never changes app logic.
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const EASE = 'cubic-bezier(.22,.61,.36,1)';
export const reduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const dist = () => Math.round(Math.min(16, Math.max(8, window.innerWidth * 0.016 + 4)));

// ---- tap ripple: one small fading dot at the finger, appended to <body>, never inside the button
function installTap() {
  const SEL = 'button, a[href], [role="button"], summary, .anim-tap';
  let live = 0;
  document.addEventListener('pointerdown', (e) => {
    if (reduced() || e.button > 0 || live >= 3) return;
    const t = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true' || t.type === 'submit' || t.closest('[data-no-anim]')) return;
    if (!document.body.animate) return;
    const d = document.createElement('span');
    d.className = 'mo-ripple';
    d.style.left = e.clientX + 'px';
    d.style.top = e.clientY + 'px';
    document.body.appendChild(d);
    live++;
    let done = false;
    const end = () => { if (done) return; done = true; live--; d.remove(); };
    const a = d.animate(
      [{ transform: 'scale(.3)', opacity: 0.9 }, { transform: 'scale(1.6)', opacity: 0 }],
      { duration: 380, easing: 'ease-out' }
    );
    a.onfinish = end;
    a.oncancel = end;
    const stop = () => a.cancel();
    document.addEventListener('pointercancel', stop, { once: true });
    setTimeout(end, 600);
  }, { passive: true, capture: true });
}

export function initMotion() {
  if (typeof window === 'undefined' || window.__moInit) return;
  window.__moInit = true;
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const sync = () => root.classList.toggle('mo-on', !(mq && mq.matches));
  sync();
  if (mq && mq.addEventListener) mq.addEventListener('change', sync);
  installTap();
}

// ---- scroll reveal, once. Use <Reveal> or put the ref from useReveal() on an element with className="reveal"
let io = null;
const getIo = () => {
  if (io || typeof IntersectionObserver === 'undefined') return io;
  io = new IntersectionObserver((list) => {
    list.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
  return io;
};
export function useReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const o = getIo();
    if (!o || reduced()) { el.classList.add('is-in'); return undefined; }
    o.observe(el);
    return () => o.unobserve(el);
  }, []);
  return ref;
}
export function Reveal({ as: Tag = 'div', className = '', children, ...rest }) {
  const ref = useReveal();
  return <Tag ref={ref} className={('reveal ' + className).trim()} {...rest}>{children}</Tag>;
}

// ---- count-up for balances and prices. Shows the value at once; animates later changes (or from `from`).
export function CountUp({ value, from, duration = 600, decimals = 0, prefix = '', suffix = '', format, className }) {
  const target = Number(value);
  const ok = Number.isFinite(target);
  const fmt = format || ((v) => v.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  const [first] = useState(() => (ok ? prefix + fmt(from != null && !reduced() ? Number(from) : target) + suffix : String(value == null ? '' : value)));
  const ref = useRef(null);
  const cur = useRef(from != null ? Number(from) : target);
  const raf = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || !ok) return undefined;
    const start = cur.current;
    if (start === target || reduced() || duration <= 0) {
      cur.current = target;
      el.textContent = prefix + fmt(target) + suffix;
      return undefined;
    }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const v = p === 1 ? target : start + (target - start) * (1 - Math.pow(1 - p, 3));
      cur.current = v;
      el.textContent = prefix + fmt(v) + suffix;
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);
  return <span ref={ref} className={className}>{first}</span>;
}

// ---- route change: soft fade and slide up on the page area. No remount, no extra state.
export function PageTransition({ children }) {
  const { pathname } = moUseLocation();
  const ref = moUseRef(null);
  const first = moUseRef(true);
  moUseLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
  }, [pathname]);
  return <div ref={ref}>{children}</div>;
}


// long press (0.3 s) on a button acts as one tap
(function () {
  if (typeof document === 'undefined' || window.__moLP) return;
  window.__moLP = true;
  var HOLD = 300;
  var MOVE = 10;
  var SEL = 'button,[role="button"],input[type="button"]';
  var SKIP = /place order|pay|confirm|send|withdraw|transfer|top.?up|buy|purchase|submit|checkout|gift|delete|remove|clear|sign out|log ?out/i;
  var timer = null;
  var btn = null;
  var sx = 0;
  var sy = 0;
  var block = null;
  var blockT = null;
  function ok(b) {
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return false;
    if (b.hasAttribute('data-no-anim') || b.hasAttribute('data-no-longpress')) return false;
    if (b.getAttribute('type') === 'submit') return false;
    if (b.tagName === 'A' && (b.target === '_blank' || b.hasAttribute('download'))) return false;
    var t = (b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '');
    return !SKIP.test(t);
  }
  function clear() { if (timer) { clearTimeout(timer); timer = null; } }
  function __moPick(n) {
    if (!n || !n.closest) return null;
    var c = n.closest(SEL + ',a[href]');
    if (c) return c;
    var i = 0;
    while (n && n.nodeType === 1 && n !== document.body && i < 6) {
      if (n.matches('input,textarea,select,label,video,audio')) return null;
      try { if (getComputedStyle(n).cursor === 'pointer') return n; } catch (err) { /* ignore */ }
      n = n.parentNode; i++;
    }
    return null;
  }
  document.addEventListener('pointerdown', function (e) {
    clear();
    block = null;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var b = __moPick(e.target);
    if (!ok(b)) { btn = null; return; }
    btn = b; sx = e.clientX; sy = e.clientY;
    timer = setTimeout(function () {
      timer = null;
      if (!btn || !document.contains(btn) || !ok(btn)) return;
      btn.click();
      block = btn;
      clearTimeout(blockT);
      blockT = setTimeout(function () { block = null; }, 1200);
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (err) { /* ignore */ }
    }, HOLD);
  }, { passive: true });
  document.addEventListener('pointermove', function (e) {
    if (timer && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > MOVE) clear();
  }, { passive: true });
  document.addEventListener('pointerup', clear, { passive: true });
  document.addEventListener('pointercancel', clear, { passive: true });
  window.addEventListener('scroll', clear, { passive: true, capture: true });
  document.addEventListener('click', function (e) {
    if (block && e.isTrusted && block.contains(e.target)) {
      block = null;
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);
  document.addEventListener('contextmenu', function (e) {
    if (__moPick(e.target)) e.preventDefault();
  });
})();
