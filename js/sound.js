/* ═══════════════════════════════════════════════════════════
   THE LEGENDS MUSEUM — sound.js
   A tiny sound designer. Everything is synthesised with the Web
   Audio API, so there are no audio files to download:

   • a soft, echoing room tone (the "hush" of a big hall)
   • footsteps on polished stone while you walk
   • a gentle chime when you stop at a portrait

   Sound is OFF until the visitor switches it on, and the choice
   is remembered.

   Public API (used by museum.js):
     MuseumSound.supported   true if the browser can play it
     MuseumSound.isOn()
     MuseumSound.toggle()    → returns the new state
     MuseumSound.restore()   turns it on if the visitor had it on last time
     MuseumSound.step(strength 0–1)
     MuseumSound.chime()
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var KEY = 'lm-sound';
  var ctx = null;
  var master = null;
  var reverbIn = null;
  var noise = null;
  var on = false;
  var side = 1;

  function makeNoise(seconds) {
    var length = Math.floor(ctx.sampleRate * seconds);
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) { data[i] = Math.random() * 2 - 1; }
    return buffer;
  }

  // A synthetic hall: decaying noise, different on the left and right channel
  function makeImpulse(seconds, decay) {
    var length = Math.floor(ctx.sampleRate * seconds);
    var buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var data = buffer.getChannelData(c);
      for (var i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  function build() {
    if (ctx) { return true; }
    if (!AC) { return false; }
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      var convolver = ctx.createConvolver();
      convolver.buffer = makeImpulse(2.6, 2.8);
      var wet = ctx.createGain();
      wet.gain.value = 0.5;
      convolver.connect(wet);
      wet.connect(master);
      reverbIn = convolver;

      noise = makeNoise(2);

      // Room tone: low rumble plus a whisper of air
      var tone = ctx.createBufferSource();
      tone.buffer = noise;
      tone.loop = true;
      var low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 240;
      var lowGain = ctx.createGain();
      lowGain.gain.value = 0.07;
      tone.connect(low); low.connect(lowGain); lowGain.connect(master);

      var air = ctx.createBufferSource();
      air.buffer = noise;
      air.loop = true;
      var band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 900;
      band.Q.value = 0.6;
      var airGain = ctx.createGain();
      airGain.gain.value = 0.006;
      air.connect(band); band.connect(airGain); airGain.connect(master);

      tone.start();
      air.start(0, 0.7);
      return true;
    } catch (e) {
      ctx = null;
      return false;
    }
  }

  function setOn(next) {
    if (next && !build()) { return false; }
    on = next;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* private mode */ }
    if (!ctx) { return on; }
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    if (on) {
      if (ctx.resume) { ctx.resume(); }
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.9, now + 1.2);
    } else {
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.5);
    }
    return on;
  }

  function step(strength) {
    if (!on || !ctx) { return; }
    var t = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noise;

    var band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 150 + Math.random() * 90;
    band.Q.value = 0.9;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.4 * strength, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

    src.connect(band);
    var out = gain;
    band.connect(gain);
    if (ctx.createStereoPanner) {
      var pan = ctx.createStereoPanner();
      pan.pan.value = side * 0.2;
      gain.connect(pan);
      out = pan;
    }
    side = -side;
    out.connect(master);
    out.connect(reverbIn);
    src.start(t, Math.random() * 1.5, 0.22);
  }

  function chime() {
    if (!on || !ctx) { return; }
    var t = ctx.currentTime;
    [880, 1318.5].forEach(function (freq, i) {
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t + i * 0.09);
      gain.gain.linearRampToValueAtTime(0.045, t + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0005, t + i * 0.09 + 1.5);
      osc.connect(gain);
      gain.connect(master);
      gain.connect(reverbIn);
      osc.start(t + i * 0.09);
      osc.stop(t + i * 0.09 + 1.6);
    });
  }

  function restore() {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
    if (saved === '1') { setOn(true); }
    return on;
  }

  window.MuseumSound = {
    supported: !!AC,
    isOn: function () { return on; },
    toggle: function () { return setOn(!on); },
    restore: restore,
    step: step,
    chime: chime
  };
})();