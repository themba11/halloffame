/* ═══════════════════════════════════════════════════════════
   THE LEGENDS MUSEUM — museum.js

   1  Setup & helpers            6  Features: night tour, guided tour,
   2  Geometry (fits the screen)    cursor ring, sound, share links
   3  Building the hallway       7  Per-frame loop (focus, camera, HUD)
   4  Dust, directory, map rail  8  Events
   5  Camera: scroll → walking   9  Boot
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 1  Setup & helpers ─────────────────────────────────── */
  var LEGENDS = window.LEGENDS || [];
  var Art = window.MuseumArt;
  var Viewer = window.MuseumViewer;
  var Sound = window.MuseumSound || null;
  if (!LEGENDS.length || !Art || !Viewer) { return; }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var COUNT = LEGENDS.length;
  var PAIRS = Math.ceil(COUNT / 2);   // one pair = one portrait on each wall = one gallery
  var ROOMS = PAIRS + 2;              // entrance + galleries + exit
  var LEFT_POS = 0.30;                // where along a room each portrait hangs (0 = near, 1 = far)
  var RIGHT_POS = 0.80;
  var STAND = 0.5;                    // × room length: how far ahead a portrait is when you stop at it
  var SCROLL_RATIO = 1.25;            // scroll pixels needed per pixel walked
  var TOUR_SPEED = 280;               // guided tour walking speed (px per second)
  var TOUR_PAUSE = 3800;              // how long the tour lingers at each portrait (ms)

  // Gallery names (one per pair of portraits). You can override them with window.GALLERIES.
  var GALLERY_NAMES = window.GALLERIES || ['Freedom & Voice', 'Champions', 'Masters of Art', 'Rhythm & Reason', 'Word & Melody', 'Breaking Barriers'];
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

  var $ = function (id) { return document.getElementById(id); };
  var esc = Art.esc;
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  function galleryOf(i) {
    var g = Math.floor(i / 2);
    return { roman: ROMAN[g] || String(g + 1), name: GALLERY_NAMES[g] || ('Gallery ' + (g + 1)) };
  }

  function rgba(hex, alpha) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
  }

  var els = {
    walk: $('walk'), stage: $('stage'), camera: $('camera'), world: $('world'), fog: $('fog'), dust: $('dust'), dark: $('dark'),
    entrance: $('entrance'), hint: $('hint'), counter: $('counterLabel'),
    progressFill: $('progressFill'), ticks: $('ticks'),
    near: $('nearCard'), nearField: $('nearField'), nearName: $('nearName'), nearDesc: $('nearDesc'), nearBtn: $('nearBtn'),
    end: $('endCard'), again: $('againBtn'),
    dirBtn: $('dirBtn'), dir: $('directory'), dirList: $('dirList'), dirClose: $('dirClose'),
    tourBtn: $('tourBtn'), lightBtn: $('lightBtn'), soundBtn: $('soundBtn'), cursor: $('cursor')
  };

  var G = null;          // current geometry
  var travel = 1;        // how far the camera can walk (px)
  var maxScroll = 1;     // how far the page can scroll (px)
  var EX = [];           // the exhibits
  var state = {
    p: 0, cam: 0, camTarget: 0,
    yaw: 0, mx: 0, my: 0, px: 0, py: 0, moveSm: 0,
    dolly: 0, dollyT: 0,
    entered: false, viewing: false, introStart: 0, introDone: true,
    nearIdx: -1, counterKey: '', hintHidden: false, dotIdx: -1,
    night: false, tx: 0, ty: 0, mxPx: 0, myPx: 0, hasPointer: false, cx: 0, cy: 0,
    walked: 0, lastStep: 0, chimeIdx: -1,
    tour: { on: false, idx: 0, wait: 0 }
  };

  /* ── 2  Geometry: everything is sized from the screen ───── */
  function measure() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var portrait = vw < vh * 0.95;
    var u = clamp(vh, 560, 980);                         // base unit
    var fh = Math.round(u * (portrait ? 0.40 : 0.44));   // frame height
    var fw = Math.round(fh * 0.76);                      // frame width
    var seg = Math.round(fw * 2.55);                     // room length
    var hw = Math.round(portrait ? clamp(vw * 0.47, 150, 270) : clamp(vw * 0.32, u * 0.50, u * 0.75)); // half hallway width
    var floorY = Math.round(u * 0.30);                   // floor, below eye level
    var ceilY = -Math.round(u * 0.62);                   // ceiling, above eye level
    var gap = u * 0.025, plaqueH = u * 0.20, frameY = -u * 0.29;
    return {
      vw: vw, vh: vh, u: u, portrait: portrait, fh: fh, fw: fw, seg: seg, hw: hw,
      persp: Math.round(u * (portrait ? 0.70 : 0.78)),
      floorY: floorY, ceilY: ceilY, wallH: floorY - ceilY, wallCY: Math.round((floorY + ceilY) / 2),
      exH: Math.round(fh + gap + plaqueH), exCY: Math.round(frameY + (gap + plaqueH) / 2)
    };
  }

  function applyGeometry() {
    G = measure();
    var s = document.documentElement.style;
    var set = function (name, value) { s.setProperty(name, value); };
    set('--u', G.u + 'px');
    set('--persp', G.persp + 'px');
    set('--hw', G.hw + 'px');
    set('--floorY', G.floorY + 'px');
    set('--ceilY', G.ceilY + 'px');
    set('--wallH', G.wallH + 'px');
    set('--wallCY', G.wallCY + 'px');
    set('--seg', G.seg + 'px');
    set('--seg2', (G.seg + 2) + 'px');
    set('--fw', G.fw + 'px');
    set('--fh', G.fh + 'px');
    set('--exH', G.exH + 'px');
    set('--exCY', G.exCY + 'px');
    set('--n', ROOMS);

    travel = (ROOMS - 0.72) * G.seg;
    els.walk.style.height = Math.round(G.vh + travel * SCROLL_RATIO) + 'px';
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    layoutTicks();
  }

  /* ── 3  Building the hallway ────────────────────────────── */
  function buildExhibits() {
    EX = LEGENDS.map(function (l, i) {
      var left = i % 2 === 0;
      var k = 1 + Math.floor(i / 2);
      return { i: i, k: k, side: left ? 'left' : 'right', zf: k + (left ? LEFT_POS : RIGHT_POS), el: null, frameEl: null, q: -1, focus: 0, on: false };
    });
  }

  // Moonlit windows hang opposite the portraits, so the wall rhythm alternates
  function wallHTML(side, k) {
    var wx = side === 'left' ? RIGHT_POS * 100 : (1 - LEFT_POS) * 100;   // left walls run near→far, right walls far→near
    return '<div class="plane wall ' + side + '" style="--k:' + k + '">' +
      '<i class="w-crown"></i><i class="w-upper"></i><i class="w-win" style="--wx:' + wx + '%"></i>' +
      '<i class="w-rail"></i><i class="w-wains"></i><i class="w-base"></i><i class="w-pil"></i>' +
      '</div>';
  }

  function exhibitHTML(ex) {
    var l = LEGENDS[ex.i];
    return '<div class="plane exhibit ' + ex.side + '" style="--zf:' + ex.zf + ';--tint:' + rgba(l.palette[0], 0.42) + '" data-i="' + ex.i + '">' +
      '<div class="ex-wash"></div><div class="ex-tint"></div>' +
      '<button class="frame" type="button" aria-label="Examine the portrait of ' + esc(l.name) + '">' +
        '<span class="mat"><span class="portrait"><i class="p-art"></i></span></span><span class="shade"></span>' +
      '</button>' +
      '<div class="ex-light"><i class="bar"></i><i class="beam"></i></div>' +
      '<div class="plaque">' +
        '<h3>' + esc(l.name) + '</h3>' +
        '<p class="yrs">' + esc(l.years) + '</p>' +
        '<p class="desc">' + esc(l.tagline) + '</p>' +
        '<p class="legacy">' + esc(l.legacy) + '</p>' +
      '</div>' +
    '</div>';
  }

  // A gallery bench: a five-sided box that sits on the floor in front of each portrait
  function benchHTML(ex) {
    return '<div class="plane bench ' + ex.side + '" style="--zf:' + ex.zf + '">' +
      '<i class="bf bf-front"></i><i class="bf bf-back"></i><i class="bf bf-l"></i><i class="bf bf-r"></i><i class="bf bf-top"></i>' +
      '</div>';
  }

  function buildHall() {
    var byRoom = {};
    EX.forEach(function (ex) { (byRoom[ex.k] = byRoom[ex.k] || []).push(ex); });

    var html = '';
    for (var k = -1; k <= PAIRS + 1; k++) {
      var floorBits = '';
      (byRoom[k] || []).forEach(function (ex) {
        var top = (1 - (ex.zf - k)) * 100;   // floor tiles run far → near, so measure from the far edge
        floorBits += '<i class="pool" style="left:' + (ex.side === 'left' ? 20 : 80) + '%;top:' + top.toFixed(1) + '%"></i>';
      });
      // moonlight on the floor, under each window
      floorBits += '<i class="moon" style="left:14%;top:' + ((1 - RIGHT_POS) * 100).toFixed(1) + '%;--sk:-22deg"></i>';
      floorBits += '<i class="moon" style="left:86%;top:' + ((1 - LEFT_POS) * 100).toFixed(1) + '%;--sk:22deg"></i>';

      html += '<div class="plane floor" style="--k:' + k + '"><i class="runner"></i>' + floorBits + '</div>';
      html += '<div class="plane ceil" style="--k:' + k + '"><i class="lamp" style="top:' + (LEFT_POS * 100) + '%"></i><i class="lamp" style="top:' + (RIGHT_POS * 100) + '%"></i></div>';
      html += wallHTML('left', k) + wallHTML('right', k);
    }

    html += '<div class="plane arch"><div class="arch-top"><span>The Legends Museum</span><small>Walk forward · meet history</small></div><i class="arch-l"></i><i class="arch-r"></i></div>';

    // Hanging gallery signs
    for (var g = 1; g <= PAIRS; g++) {
      var info = galleryOf((g - 1) * 2);
      html += '<div class="plane sign" style="--zs:' + (g + 0.04) + '"><i class="chain c1"></i><i class="chain c2"></i>' +
        '<div class="sign-board"><small>Gallery ' + info.roman + '</small><b>' + esc(info.name) + '</b></div></div>';
    }

    // The finale: an eternal flame in front of the end wall
    html += '<div class="plane endwall"><div class="end-inscription"><b>Legacy lives on</b><span>Thank you for walking through history.</span></div></div>';
    html += '<div class="plane pedestal"><b>Their stories continue</b></div>';
    html += '<div class="plane flame"><i class="f-glow"></i><i class="f-body"></i><i class="f-core"></i></div>';

    EX.forEach(function (ex) { html += benchHTML(ex); });
    EX.forEach(function (ex) { html += exhibitHTML(ex); });

    els.world.innerHTML = html;
    wireExhibits();
  }

  function wireExhibits() {
    EX.forEach(function (ex) {
      var l = LEGENDS[ex.i];
      ex.el = els.world.querySelector('.exhibit[data-i="' + ex.i + '"]');
      ex.frameEl = ex.el.querySelector('.frame');
      var portrait = ex.el.querySelector('.portrait');
      var artEl = ex.el.querySelector('.p-art');

      // Illustrated placeholder first; the real photo fades in once it loads
      artEl.style.backgroundImage = Art.portraitArt(l);
      if (l.image) {
        var img = new Image();
        img.alt = '';
        img.decoding = 'async';
        img.onload = function () {
          artEl.appendChild(img);
          requestAnimationFrame(function () { portrait.classList.add('has-photo'); });
        };
        img.src = l.image;
      }

      ex.frameEl.addEventListener('click', function () { openPortrait(ex.i); });
      ex.el.querySelector('.plaque').addEventListener('click', function () { openPortrait(ex.i); });
      // Keyboard users tabbing onto a frame get walked to it
      ex.frameEl.addEventListener('focus', function () { if (ex.focus < 0.5 && state.entered && !state.viewing) { goTo(ex.i, true); } });
    });
  }

  function openPortrait(i) { Viewer.open(i, EX[i].frameEl); }

  /* ── 4  Dust, directory, map rail ───────────────────────── */
  function buildDust() {
    if (reduce) { return; }
    var count = window.innerWidth < 700 ? 14 : 28;
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = (1.4 + Math.random() * 2.2).toFixed(1);
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;' +
        'width:' + size + 'px;height:' + size + 'px;--o:' + (0.15 + Math.random() * 0.35).toFixed(2) + ';' +
        '--dx:' + Math.round(-40 + Math.random() * 80) + 'px;--dy:' + Math.round(-160 + Math.random() * 90) + 'px;' +
        'animation-duration:' + (9 + Math.random() * 12).toFixed(1) + 's;animation-delay:-' + (Math.random() * 18).toFixed(1) + 's"></i>';
    }
    els.dust.innerHTML = html;
  }

  function buildDirectory() {
    var html = '';
    LEGENDS.forEach(function (l, i) {
      if (i % 2 === 0) {
        var g = galleryOf(i);
        html += '<li class="d-gal">Gallery ' + g.roman + '<em>' + esc(g.name) + '</em></li>';
      }
      html += '<li><button type="button" data-i="' + i + '"><span class="d-num">' + pad2(i + 1) + '</span>' +
        '<span><span class="d-name">' + esc(l.name) + '</span></span>' +
        '<span class="d-meta">' + esc(l.field) + ' · ' + esc(l.years) + '</span></button></li>';
    });
    els.dirList.innerHTML = html;
    els.dirList.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-i]');
      if (!btn) { return; }
      setDirectory(false);
      goTo(parseInt(btn.dataset.i, 10), true);
    });
  }

  // The map rail on the right edge: one dot per portrait, click to walk there
  function layoutTicks() {
    var html = '';
    EX.forEach(function (ex) {
      var pos = clamp((ex.zf * G.seg - G.seg * STAND) / travel, 0, 1) * 100;
      var name = esc(LEGENDS[ex.i].name);
      html += '<button class="m-dot" type="button" data-i="' + ex.i + '" style="top:' + pos.toFixed(2) + '%" aria-label="Walk to ' + name + '"><span>' + name + '</span></button>';
    });
    els.ticks.innerHTML = html;
    state.dotIdx = -1;
  }

  function setDirectory(open) {
    els.dir.classList.toggle('open', open);
    els.dir.setAttribute('aria-hidden', open ? 'false' : 'true');
    els.dirBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { els.dirClose.focus({ preventScroll: true }); } else if (document.activeElement && els.dir.contains(document.activeElement)) { els.dirBtn.focus({ preventScroll: true }); }
  }

  /* ── 5  Camera: scroll → walking ────────────────────────── */
  function onScroll() {
    state.p = clamp(window.scrollY / maxScroll, 0, 1);
    state.camTarget = state.p * travel;
  }

  function scrollForExhibit(i) {
    var cam = clamp(EX[i].zf * G.seg - G.seg * STAND, 0, travel);
    return (cam / travel) * maxScroll;
  }

  function goTo(i, animated) {
    window.scrollTo({ top: scrollForExhibit(i), behavior: animated && !reduce ? 'smooth' : 'auto' });
  }

  function onPointerMove(e) {
    state.mxPx = e.clientX;
    state.myPx = e.clientY;
    state.hasPointer = true;
    state.mx = (e.clientX / window.innerWidth) * 2 - 1;
    state.my = (e.clientY / window.innerHeight) * 2 - 1;
    if (els.cursor && !els.cursor.hidden) { els.cursor.classList.add('is-on'); }
  }

  /* ── 6  Features ────────────────────────────────────────── */

  // Night tour: the lights drop and a torch follows the pointer (or the nearest portrait on touch screens)
  function setNight(on) {
    state.night = on;
    document.body.classList.toggle('night', on);
    els.lightBtn.textContent = on ? 'Lights: night' : 'Lights: bright';
    els.lightBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    try { localStorage.setItem('lm-night', on ? '1' : '0'); } catch (e) { /* private mode */ }
  }

  // Guided tour: the camera walks to each portrait in turn and lingers
  function setTourUI(on) {
    els.tourBtn.textContent = on ? 'Stop tour' : 'Guided tour';
    els.tourBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function startTour() {
    if (!state.entered) { enter(true); }
    var y = window.scrollY, idx = 0;
    for (var i = 0; i < COUNT; i++) { if (scrollForExhibit(i) > y + 6) { idx = i; break; } idx = COUNT; }
    state.tour.on = true;
    state.tour.idx = idx >= COUNT ? 0 : idx;
    state.tour.wait = 0;
    setTourUI(true);
  }

  function stopTour() {
    if (!state.tour.on) { return; }
    state.tour.on = false;
    setTourUI(false);
  }

  function tourTick(now, dt) {
    var t = state.tour;
    if (!t.on || state.viewing) { return; }
    var target = scrollForExhibit(t.idx);
    var y = window.scrollY;
    var diff = target - y;
    if (Math.abs(diff) > 1.5) {
      t.wait = 0;
      var maxStep = TOUR_SPEED * SCROLL_RATIO * dt;
      window.scrollTo(0, y + clamp(diff, -maxStep, maxStep));
    } else if (!t.wait) {
      t.wait = now + TOUR_PAUSE;
    } else if (now > t.wait) {
      t.idx += 1;
      t.wait = 0;
      if (t.idx >= COUNT) {
        stopTour();
        window.scrollTo({ top: maxScroll, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  }

  // Share links: opening a portrait puts the legend's name in the address bar
  function setHash(i) {
    try { history.replaceState(null, '', i >= 0 ? '#' + LEGENDS[i].id : window.location.pathname + window.location.search); } catch (e) { /* ignore */ }
  }

  function indexFromHash() {
    var h = (window.location.hash || '').slice(1);
    for (var i = 0; i < COUNT; i++) { if (LEGENDS[i].id === h) { return i; } }
    return -1;
  }

  function updateSoundUI() {
    if (!Sound || !Sound.supported) { els.soundBtn.hidden = true; return; }
    var on = Sound.isOn();
    els.soundBtn.textContent = on ? 'Sound: on' : 'Sound: off';
    els.soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function initCursor() {
    if (!finePointer || !els.cursor) { return; }
    els.cursor.hidden = false;
    document.addEventListener('pointerover', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      var onPortrait = t && t.closest('.frame, .plaque');
      var onButton = !onPortrait && t && t.closest('button, a, .m-dot');
      els.cursor.classList.toggle('is-over', !!onPortrait);
      els.cursor.classList.toggle('is-btn', !!onButton);
    });
    document.documentElement.addEventListener('mouseleave', function () { els.cursor.classList.remove('is-on'); });
  }

  /* ── 7  Per-frame loop ──────────────────────────────────── */
  var last = performance.now();
  var prevCam = 0;

  function loop(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    tourTick(now, dt);

    // Smoothly follow the scroll position (this is what makes it feel like walking)
    var follow = reduce ? 1 : 1 - Math.exp(-dt * 7.5);
    state.cam += (state.camTarget - state.cam) * follow;
    if (Math.abs(state.camTarget - state.cam) < 0.05) { state.cam = state.camTarget; }
    var speed = Math.abs(state.cam - prevCam);
    prevCam = state.cam;
    state.moveSm += (clamp(speed / 7, 0, 1) - state.moveSm) * 0.12;

    // Which portrait are we closest to?
    var stand = G.seg * STAND;
    var best = -1, bestF = 0, nearest = 0, nearestD = Infinity;
    EX.forEach(function (ex, i) {
      var d = ex.zf * G.seg - state.cam;           // distance still to walk to this portrait
      var f = 1 - clamp(Math.abs(d - stand) / (G.seg * 0.62), 0, 1);
      ex.focus = f;
      var q = Math.round(f * 50) / 50;             // quantised, so we only touch the DOM when it changes
      if (q !== ex.q) { ex.q = q; ex.el.style.setProperty('--near', q); }
      if (f > bestF) { bestF = f; best = i; }
      var ad = Math.abs(d - stand);
      if (ad < nearestD) { nearestD = ad; nearest = i; }
    });
    EX.forEach(function (ex, i) {                  // the portrait you stand at "comes alive"
      var on = i === best && bestF > 0.55;
      if (on !== ex.on) { ex.on = on; ex.el.classList.toggle('is-focus', on); }
    });

    // Intro glide: the camera drifts forward as the doors open
    var intro = 0;
    if (!state.introDone) {
      var t = clamp((now - state.introStart) / 2400, 0, 1);
      intro = -G.seg * 0.42 * (1 - easeOut(t));
      if (t >= 1) { state.introDone = true; }
    }

    // Subtle camera life: head-turn towards the nearby portrait, bob, drift, pointer parallax
    var calm = 1 - state.moveSm * 0.7;
    var yawTarget = 0;
    if (!reduce && best >= 0 && !state.viewing) {
      yawTarget = (EX[best].side === 'left' ? -1 : 1) * bestF * (G.portrait ? 15 : 11) * calm;
    }
    state.yaw += (yawTarget - state.yaw) * (1 - Math.exp(-dt * 3.4));
    state.px += (state.mx - state.px) * 0.06;
    state.py += (state.my - state.py) * 0.06;
    state.dolly += (state.dollyT - state.dolly) * (1 - Math.exp(-dt * 4.2));

    var bob = reduce ? 0 : Math.sin(state.cam * 0.021) * 2.6 * state.moveSm;
    var roll = reduce ? 0 : Math.cos(state.cam * 0.0105) * 0.22 * state.moveSm;
    var yaw = state.yaw + (reduce ? 0 : state.px * 1.8);
    var pitch = reduce ? 0 : -state.py * 1.1;

    els.camera.style.transform =
      'translate3d(0,' + bob.toFixed(2) + 'px,' + (state.dolly * 160).toFixed(1) + 'px) ' +
      'rotateX(' + pitch.toFixed(3) + 'deg) rotateY(' + yaw.toFixed(3) + 'deg) rotateZ(' + roll.toFixed(3) + 'deg)';
    els.world.style.transform = 'translate3d(0,0,' + (state.cam + intro).toFixed(1) + 'px)';

    updateTorch(best, bestF);
    updateCursor();
    updateSound(now, speed, best, bestF);
    updateHUD(best, bestF, nearest);
    requestAnimationFrame(loop);
  }

  function updateTorch(best, bestF) {
    if (!state.night) { return; }
    var tx = window.innerWidth / 2, ty = window.innerHeight * 0.56;
    if (finePointer && state.hasPointer) { tx = state.mxPx; ty = state.myPx; }
    else if (best >= 0 && bestF > 0.15) {
      var r = EX[best].frameEl.getBoundingClientRect();
      tx = r.left + r.width / 2;
      ty = r.top + r.height * 0.55;
    }
    state.tx += (tx - state.tx) * 0.14;
    state.ty += (ty - state.ty) * 0.14;
    els.dark.style.setProperty('--mx', state.tx.toFixed(0) + 'px');
    els.dark.style.setProperty('--my', state.ty.toFixed(0) + 'px');
  }

  function updateCursor() {
    if (!finePointer || !els.cursor || els.cursor.hidden) { return; }
    state.cx += (state.mxPx - state.cx) * 0.24;
    state.cy += (state.myPx - state.cy) * 0.24;
    els.cursor.style.transform = 'translate3d(' + state.cx.toFixed(1) + 'px,' + state.cy.toFixed(1) + 'px,0)';
  }

  function updateSound(now, speed, best, bestF) {
    if (!Sound || !Sound.isOn() || !state.entered || state.viewing) { return; }
    state.walked += speed;
    if (state.walked > 60) {
      state.walked = 0;
      if (speed > 0.8 && now - state.lastStep > 240) { state.lastStep = now; Sound.step(clamp(speed / 9, 0.35, 1)); }
    }
    if (bestF > 0.62 && state.chimeIdx !== best) { state.chimeIdx = best; Sound.chime(); }
    else if (bestF < 0.2) { state.chimeIdx = -1; }
  }

  function updateHUD(best, bestF, nearest) {
    var p = state.p;

    els.progressFill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    els.fog.style.opacity = (1 - smooth(0.84, 0.995, p) * 0.9).toFixed(3);

    if (!state.hintHidden && state.cam > 40) {
      state.hintHidden = true;
      els.hint.classList.add('is-hidden');
    }

    // Counter (shows the gallery you are in)
    var key;
    if (state.cam < G.seg * 0.5) { key = 'Entrance'; }
    else if (p > 0.985) { key = 'The end of the hall'; }
    else { var g = galleryOf(nearest); key = 'Gallery ' + g.roman + ' · <b>' + pad2(nearest + 1) + '</b> / ' + COUNT; }
    if (key !== state.counterKey) { state.counterKey = key; els.counter.innerHTML = key; }

    // Map rail: highlight the portrait you are at
    var dot = bestF > 0.35 ? best : -1;
    if (dot !== state.dotIdx) {
      var dots = els.ticks.children;
      for (var d = 0; d < dots.length; d++) { dots[d].classList.toggle('is-on', d === dot); }
      state.dotIdx = dot;
    }

    // Caption for the portrait you are passing (also the tap target on phones)
    var showNear = state.entered && !state.viewing && best >= 0 && bestF > 0.42 && p < 0.985;
    if (showNear) {
      if (state.nearIdx !== best) {
        state.nearIdx = best;
        var l = LEGENDS[best];
        els.nearField.textContent = 'Gallery ' + galleryOf(best).roman + ' · ' + l.field;
        els.nearName.textContent = l.name;
        els.nearDesc.textContent = l.tagline;
      }
      if (els.near.hidden) { els.near.hidden = false; }
    } else if (!els.near.hidden) {
      els.near.hidden = true;
      state.nearIdx = -1;
    }

    // End card
    var showEnd = state.entered && !state.viewing && p > 0.985;
    if (els.end.hidden === showEnd) { els.end.hidden = !showEnd; }
  }

  /* ── 8  Events ──────────────────────────────────────────── */
  function enter(skip) {
    if (state.entered) { return; }
    state.entered = true;
    document.body.classList.remove('is-locked');
    if (Sound) { Sound.restore(); updateSoundUI(); }
    if (skip || reduce) {
      els.entrance.hidden = true;
      state.introDone = true;
    } else {
      els.entrance.classList.add('open');
      state.introDone = false;
      state.introStart = performance.now() + 250;
      setTimeout(function () { els.entrance.hidden = true; }, 2600);
    }
  }

  function bindEvents() {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var progress = state.p;
        applyGeometry();
        window.scrollTo(0, progress * maxScroll);
        onScroll();
        state.cam = state.camTarget;
      }, 120);
    });

    $('enterBtn').addEventListener('click', function () { enter(false); });
    $('skipBtn').addEventListener('click', function () { enter(true); });

    $('brand').addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    els.dirBtn.addEventListener('click', function () { setDirectory(!els.dir.classList.contains('open')); });
    els.dirClose.addEventListener('click', function () { setDirectory(false); });
    els.again.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    els.nearBtn.addEventListener('click', function () { if (state.nearIdx >= 0) { openPortrait(state.nearIdx); } });

    els.ticks.addEventListener('click', function (e) {
      var dot = e.target.closest('.m-dot');
      if (dot) { stopTour(); goTo(parseInt(dot.dataset.i, 10), true); }
    });

    els.tourBtn.addEventListener('click', function () { if (state.tour.on) { stopTour(); } else { startTour(); } });
    els.lightBtn.addEventListener('click', function () { setNight(!state.night); });
    els.soundBtn.addEventListener('click', function () { if (Sound) { Sound.toggle(); updateSoundUI(); } });

    // Any manual input hands control back from the guided tour
    ['wheel', 'touchstart'].forEach(function (type) { window.addEventListener(type, stopTour, { passive: true }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.dir.classList.contains('open')) { setDirectory(false); }
      if (['Shift', 'Control', 'Alt', 'Meta', 'Tab'].indexOf(e.key) === -1) { stopTour(); }
    });

    Viewer.init({
      legends: LEGENDS,
      onOpen: function (i) { stopTour(); state.viewing = true; state.dollyT = 1; document.body.classList.add('is-locked'); setHash(i); },
      onClose: function () { state.viewing = false; state.dollyT = 0; document.body.classList.remove('is-locked'); setHash(-1); },
      onStep: function (i) { goTo(i, false); setHash(i); }
    });
  }

  /* ── 9  Boot ────────────────────────────────────────────── */
  function boot() {
    try { if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; } } catch (e) { /* ignore */ }
    window.scrollTo(0, 0);

    buildExhibits();
    buildHall();
    buildDirectory();
    buildDust();
    applyGeometry();
    bindEvents();
    initCursor();
    updateSoundUI();
    try { if (localStorage.getItem('lm-night') === '1') { setNight(true); } } catch (e) { /* ignore */ }

    state.mxPx = state.cx = window.innerWidth / 2;
    state.myPx = state.cy = window.innerHeight / 2;
    state.tx = window.innerWidth / 2;
    state.ty = window.innerHeight * 0.56;

    onScroll();
    state.cam = state.camTarget;
    $('enterBtn').focus({ preventScroll: true });
    requestAnimationFrame(function (t) { last = t; loop(t); });

    // Opened from a shared link such as …/index.html#mandela
    var shared = indexFromHash();
    if (shared >= 0) {
      enter(true);
      goTo(shared, false);
      onScroll();
      state.cam = state.camTarget;
      setTimeout(function () { openPortrait(shared); }, 700);
    }
  }

  boot();
})();