/* ═══════════════════════════════════════════════════════════
   THE LEGENDS MUSEUM — art.js
   Draws an elegant, painterly placeholder portrait (an SVG) for a
   legend. It is shown until the real photo in assets/legends/ loads,
   so every frame in the hallway always looks finished.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  function esc(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** Returns a CSS `url("data:image/svg+xml,…")` value for a legend. */
  function portraitArt(legend) {
    var a = legend.palette[0];
    var b = legend.palette[1];
    var initials = esc(legend.initials || legend.name.charAt(0));

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">' +
        '<defs>' +
          '<radialGradient id="bg" cx="50%" cy="32%" r="85%">' +
            '<stop offset="0" stop-color="' + a + '"/>' +
            '<stop offset="1" stop-color="' + b + '"/>' +
          '</radialGradient>' +
          '<linearGradient id="body" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#000" stop-opacity=".30"/>' +
            '<stop offset="1" stop-color="#000" stop-opacity=".78"/>' +
          '</linearGradient>' +
          '<radialGradient id="rim" cx="34%" cy="28%" r="62%">' +
            '<stop offset="0" stop-color="#fff" stop-opacity=".26"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
          '</radialGradient>' +
          '<filter id="grain" x="0" y="0" width="100%" height="100%">' +
            '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7"/>' +
            '<feColorMatrix values="0 0 0 0 .92  0 0 0 0 .82  0 0 0 0 .62  0 0 0 .10 0"/>' +
          '</filter>' +
        '</defs>' +
        '<rect width="300" height="400" fill="url(#bg)"/>' +
        '<path d="M16 400C24 316 84 278 150 278C216 278 276 316 284 400Z" fill="url(#body)"/>' +
        '<rect x="127" y="232" width="46" height="56" rx="16" fill="url(#body)"/>' +
        '<ellipse cx="150" cy="186" rx="53" ry="65" fill="url(#body)"/>' +
        '<ellipse cx="150" cy="186" rx="53" ry="65" fill="url(#rim)"/>' +
        '<rect width="300" height="400" filter="url(#grain)"/>' +
        '<rect x="14" y="14" width="272" height="372" fill="none" stroke="#e9d29a" stroke-opacity=".28"/>' +
        '<text x="150" y="366" text-anchor="middle" font-family="Georgia, serif" font-size="30" ' +
          'letter-spacing="7" fill="#ecd9a2" fill-opacity=".9">' + initials + '</text>' +
      '</svg>';

    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }

  window.MuseumArt = { portraitArt: portraitArt, esc: esc };
})();