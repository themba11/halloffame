/* ═══════════════════════════════════════════════════════════
   THE LEGENDS MUSEUM — viewer.js
   The close-up viewing room. When a visitor clicks a portrait it
   "travels" from its place on the wall to the middle of the screen,
   as if they had stepped up to examine it. Beside it appear the
   biography, achievements and facts, a timeline showing where that
   person sits in history, and a magnifier lens that follows the
   pointer so details can be examined up close.

   Public API (used by museum.js):
     MuseumViewer.init({ legends, onOpen, onClose, onStep })
     MuseumViewer.open(index, fromElement)
     MuseumViewer.close()
     MuseumViewer.isOpen()
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var Art = window.MuseumArt;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var TL_START = 1400;   // timeline runs from here …
  var TL_END = 2030;     // … to here
  var LENS_ZOOM = 2.4;

  var $ = function (id) { return document.getElementById(id); };
  var cfg = { legends: [], onOpen: noop, onClose: noop, onStep: noop };
  var root, art, frame, portrait, mat, lens, credit, info;
  var current = -1;
  var opener = null;
  var open = false;
  var closeTimer = null;
  var lensImage = '';   // CSS url(...) the lens magnifies
  var photo = null;     // natural size of the loaded photo, if any

  function noop() {}

  function init(options) {
    cfg = Object.assign(cfg, options || {});
    root = $('viewer');
    art = $('vArt');
    frame = root.querySelector('.v-frame');
    portrait = $('vPortrait');
    mat = root.querySelector('.v-mat');
    lens = $('vLens');
    credit = $('vCredit');
    info = $('vInfo');

    $('vClose').addEventListener('click', closeViewer);
    root.querySelector('[data-close]').addEventListener('click', closeViewer);
    $('vPrev').addEventListener('click', function () { step(-1); });
    $('vNext').addEventListener('click', function () { step(1); });
    document.addEventListener('keydown', onKey);

    buildTimeline();

    if (finePointer && !reduce) {
      // Gentle 3D tilt of the whole portrait that follows the pointer
      art.addEventListener('pointermove', function (e) {
        var r = art.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        frame.style.setProperty('--vry', (x * 7).toFixed(2) + 'deg');
        frame.style.setProperty('--vrx', (-y * 5).toFixed(2) + 'deg');
      });
      art.addEventListener('pointerleave', function () {
        frame.style.setProperty('--vry', '0deg');
        frame.style.setProperty('--vrx', '0deg');
      });
    }
    if (finePointer) { bindLens(); }
  }

  /* ── the magnifier: look closely at the brushwork ── */
  function lensGeometry(r) {
    if (!photo) { return { iw: r.width, ih: r.height, ox: 0, oy: 0 }; }
    // the photo is shown with object-fit: cover and object-position: 50% 18%
    var s = Math.max(r.width / photo.w, r.height / photo.h);
    var iw = photo.w * s;
    var ih = photo.h * s;
    return { iw: iw, ih: ih, ox: (r.width - iw) * 0.5, oy: (r.height - ih) * 0.18 };
  }

  function bindLens() {
    portrait.addEventListener('pointermove', function (e) {
      var r = portrait.getBoundingClientRect();
      var m = mat.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      var half = lens.offsetWidth / 2 || 75;
      var g = lensGeometry(r);
      lens.style.left = (e.clientX - m.left) + 'px';
      lens.style.top = (e.clientY - m.top) + 'px';
      lens.style.backgroundImage = lensImage;
      lens.style.backgroundSize = (g.iw * LENS_ZOOM) + 'px ' + (g.ih * LENS_ZOOM) + 'px';
      lens.style.backgroundPosition = (half - (x - g.ox) * LENS_ZOOM) + 'px ' + (half - (y - g.oy) * LENS_ZOOM) + 'px';
      lens.classList.add('on');
    });
    portrait.addEventListener('pointerleave', function () { lens.classList.remove('on'); });
  }

  /* ── timeline: where each legend sits in history ── */
  function span(years) {
    var found = String(years).match(/\d{4}/g) || [];
    var born = parseInt(found[0], 10);
    var died = found[1] ? parseInt(found[1], 10) : new Date().getFullYear();
    return [born, died];
  }

  function buildTimeline() {
    var track = root.querySelector('.tl-track');
    var rows = 6;
    var html = '';
    cfg.legends.forEach(function (l, i) {
      var s = span(l.years);
      var left = ((s[0] - TL_START) / (TL_END - TL_START)) * 100;
      var width = Math.max(0.9, ((s[1] - s[0]) / (TL_END - TL_START)) * 100);
      html += '<i class="tl-bar" data-i="' + i + '" title="' + Art.esc(l.name) + '" style="left:' + left.toFixed(2) + '%;width:' + width.toFixed(2) + '%;top:' + ((i % rows) * 8 + 2) + 'px"></i>';
    });
    track.innerHTML = html;
  }

  function markTimeline(i) {
    var bars = root.querySelectorAll('.tl-bar');
    for (var b = 0; b < bars.length; b++) {
      bars[b].classList.toggle('is-current', parseInt(bars[b].getAttribute('data-i'), 10) === i);
    }
  }

  /* ── fill the room with one legend's content ── */
  function fill(i) {
    var l = cfg.legends[i];
    current = i;

    $('vField').textContent = l.field;
    $('vName').textContent = l.name;
    $('vYears').textContent = l.years;
    $('vLegacy').textContent = l.legacy;

    var bio = $('vBio');
    bio.textContent = '';
    l.bio.forEach(function (text) {
      var p = document.createElement('p');
      p.textContent = text;
      bio.appendChild(p);
    });

    list($('vAch'), l.achievements);
    list($('vFacts'), l.facts);
    markTimeline(i);

    // Portrait: illustrated placeholder first, the real photo fades in over it
    portrait.className = 'v-portrait';
    portrait.textContent = '';
    portrait.style.backgroundImage = Art.portraitArt(l);
    lensImage = Art.portraitArt(l);
    photo = null;
    lens.classList.remove('on');
    if (l.image) {
      var img = new Image();
      img.alt = 'Portrait of ' + l.name;
      img.decoding = 'async';
      img.onload = function () {
        if (current !== i) { return; }
        photo = { w: img.naturalWidth, h: img.naturalHeight };
        lensImage = 'url("' + l.image + '")';
        portrait.appendChild(img);
        requestAnimationFrame(function () { portrait.classList.add('has-photo'); });
      };
      img.src = l.image;
    }
    credit.textContent = l.credit ? 'Photo: ' + l.credit : '';

    var n = cfg.legends.length;
    $('vPrevName').textContent = cfg.legends[(i - 1 + n) % n].name;
    $('vNextName').textContent = cfg.legends[(i + 1) % n].name;
    info.scrollTop = 0;
    replayReveal();
  }

  function replayReveal() {
    info.classList.remove('rise');
    void info.offsetWidth;
    if (!reduce) { info.classList.add('rise'); }
  }

  function list(ul, items) {
    ul.textContent = '';
    items.forEach(function (text) {
      var li = document.createElement('li');
      li.textContent = text;
      ul.appendChild(li);
    });
  }

  /* ── the "stepping up to the painting" animation ── */
  function approach(fromEl, closing) {
    if (reduce || !fromEl || !frame.animate) { return null; }
    var from = fromEl.getBoundingClientRect();
    var to = frame.getBoundingClientRect();
    if (!to.width || !from.width) { return null; }
    if (closing && (from.bottom < 0 || from.top > innerHeight || from.right < 0 || from.left > innerWidth)) { return null; }

    var dx = (from.left + from.width / 2) - (to.left + to.width / 2);
    var dy = (from.top + from.height / 2) - (to.top + to.height / 2);
    var sx = Math.max(0.05, from.width / to.width);
    var sy = Math.max(0.05, from.height / to.height);
    var side = from.left + from.width / 2 < innerWidth / 2 ? -1 : 1;

    var small = 'translate(' + dx + 'px,' + dy + 'px) perspective(1100px) rotateY(' + (side * 62) + 'deg) scale(' + sx + ',' + sy + ')';
    var big = 'translate(0,0) perspective(1100px) rotateY(0deg) scale(1,1)';
    var frames = closing ? [{ transform: big, opacity: 1 }, { transform: small, opacity: 0.2 }] : [{ transform: small, opacity: 0.25 }, { transform: big, opacity: 1 }];

    return frame.animate(frames, { duration: closing ? 520 : 1000, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
  }

  function openViewer(i, fromEl) {
    if (open) { return; }
    clearTimeout(closeTimer);
    open = true;
    opener = fromEl || null;
    fill(i);

    root.hidden = false;
    void root.offsetWidth; // let the browser apply `hidden = false` before animating
    root.classList.add('is-open');

    var anim = approach(fromEl, false);
    if (anim) { anim.onfinish = function () { anim.cancel(); }; }

    cfg.onOpen(i);
    $('vClose').focus({ preventScroll: true });
  }

  function closeViewer() {
    if (!open) { return; }
    open = false;
    var anim = approach(opener, true);
    root.classList.remove('is-open');
    cfg.onClose(current);

    closeTimer = setTimeout(function () {
      root.hidden = true;
      if (anim) { anim.cancel(); }
      lens.classList.remove('on');
      frame.style.removeProperty('--vrx');
      frame.style.removeProperty('--vry');
      if (opener && opener.focus) { opener.focus({ preventScroll: true }); }
    }, anim ? 540 : 460);
  }

  /* ── previous / next legend without leaving the viewer ── */
  function step(dir) {
    var n = cfg.legends.length;
    var next = (current + dir + n) % n;
    var parts = [art, info];
    parts.forEach(function (el) { el.style.transition = 'opacity .22s ease'; el.style.opacity = '0'; });
    setTimeout(function () {
      fill(next);
      cfg.onStep(next);
      parts.forEach(function (el) { el.style.opacity = '1'; });
      setTimeout(function () { parts.forEach(function (el) { el.style.transition = ''; el.style.opacity = ''; }); }, 260);
    }, reduce ? 0 : 230);
  }

  /* ── keyboard: Esc closes, arrows browse, Tab stays inside ── */
  function onKey(e) {
    if (!open) { return; }
    if (e.key === 'Escape') { e.preventDefault(); closeViewer(); return; }
    if (e.key === 'ArrowLeft') { step(-1); return; }
    if (e.key === 'ArrowRight') { step(1); return; }
    if (e.key === 'Tab') {
      var focusable = Array.prototype.slice.call(root.querySelectorAll('button, [href]')).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
      if (!focusable.length) { return; }
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  window.MuseumViewer = {
    init: init,
    open: openViewer,
    close: closeViewer,
    isOpen: function () { return open; }
  };
})();