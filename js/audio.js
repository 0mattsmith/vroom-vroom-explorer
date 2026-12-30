/* Vroom Vroom Explorer - synthesised sound effects, music and speech (no audio files needed) */
(function () {
  'use strict';
  const A = G.audio = {
    ctx: null, master: null, sfx: null, mus: null, noiseBuf: null,
    sfxOn: true, musicOn: true, musicPlaying: false, engine: null
  };

  A.unlock = function () {
    try {
      if (!A.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        A.ctx = new AC();
        // Gentle mastering limiter prevents clipping and stops Android/Windows OS AGC from ducking volume!
        A.comp = A.ctx.createDynamicsCompressor();
        A.comp.threshold.value = -8; A.comp.knee.value = 12; A.comp.ratio.value = 4;
        A.comp.attack.value = 0.005; A.comp.release.value = 0.15;
        A.comp.connect(A.ctx.destination);
        A.master = A.ctx.createGain(); A.master.gain.value = 0.88; A.master.connect(A.comp);
        A.sfx = A.ctx.createGain(); A.sfx.connect(A.master);
        A.mus = A.ctx.createGain(); A.mus.connect(A.master);
        A.vox = A.ctx.createGain(); A.vox.gain.value = 0.95; A.vox.connect(A.master);
        const len = A.ctx.sampleRate;
        A.noiseBuf = A.ctx.createBuffer(1, len, A.ctx.sampleRate);
        const d = A.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        A.applySettings();
      }
      if (A.ctx.state === 'suspended') A.ctx.resume();
      if (!A.speechPrimed && window.speechSynthesis) {
        A.speechPrimed = true;
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) {
          const u = new SpeechSynthesisUtterance(' ');
          A._utts.push(u);
          const clean = () => { const i = A._utts.indexOf(u); if (i >= 0) A._utts.splice(i, 1); };
          u.onend = clean; u.onerror = clean;
          u.volume = 0; window.speechSynthesis.speak(u);
        }
      }
      if (A.musicOn && !A.musicPlaying) A.startMusic();
      if (A.wantEnginePitch && !A.engine) A.startEngine(A.wantEnginePitch);
    } catch (e) { /* audio not available */ }
  };

  A.applySettings = function () {
    const s = (G.save && G.save.settings) || {};
    A.sfxOn = s.sfx !== false;
    A.musicOn = s.music !== false;
    if (window.AndroidTTS && window.AndroidTTS.setVoice) {
      try { window.AndroidTTS.setVoice(s.voiceName || ''); } catch (e) { /* ignore */ }
    }
    pickVoice();
    if (!A.ctx) return;
    A.sfx.gain.value = A.sfxOn ? 0.8 : 0;
    A.mus.gain.value = A.musicOn ? 0.16 : 0;
    if (A.musicOn && !A.musicPlaying) A.startMusic();
  };

  function now() { return A.ctx.currentTime; }

  // Basic oscillator voice with an envelope
  A.tone = function (freq, dur, o) {
    if (!A.ctx || !A.sfxOn) return;
    o = o || {};
    const t = now() + (o.delay || 0);
    const osc = A.ctx.createOscillator();
    const g = A.ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    const vol = o.vol == null ? 0.3 : o.vol;
    const at = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.vibrato) {
      const lfo = A.ctx.createOscillator(); const lg = A.ctx.createGain();
      lfo.frequency.value = o.vibrato; lg.gain.value = o.vibDepth || 20;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
    }
    if (o.filter) {
      const f = A.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.filter;
      node.connect(f); node = f;
    }
    node.connect(g); g.connect(o.dest || A.sfx);
    osc.start(t); osc.stop(t + dur + 0.05);
  };

  A.noise = function (dur, o) {
    if (!A.ctx || !A.sfxOn) return;
    o = o || {};
    const t = now() + (o.delay || 0);
    const src = A.ctx.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
    const f = A.ctx.createBiquadFilter(); f.type = o.ftype || 'bandpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.slide) f.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
    f.Q.value = o.q || 1;
    const g = A.ctx.createGain();
    const vol = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(A.sfx);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  };

  // ---- Sound effects ----
  A.click = () => A.tone(700, 0.06, { type: 'triangle', vol: 0.15 });
  A.pop = () => { A.tone(420, 0.12, { type: 'sine', vol: 0.45, slide: 1400 }); A.noise(0.08, { freq: 3000, vol: 0.25, q: 0.7 }); };
  A.coin = (d) => { A.tone(988, 0.08, { type: 'square', vol: 0.08, delay: d || 0 }); A.tone(1319, 0.25, { type: 'square', vol: 0.08, delay: (d || 0) + 0.07 }); };
  A.bonk = () => { A.tone(220, 0.16, { type: 'sine', vol: 0.4, slide: 70 }); A.noise(0.08, { freq: 600, vol: 0.2, ftype: 'lowpass' }); };
  A.boing = () => A.tone(180, 0.35, { type: 'sine', vol: 0.3, slide: 520, vibrato: 18, vibDepth: 40 });
  A.chop = () => { A.noise(0.09, { freq: 1800, vol: 0.45, q: 2 }); A.tone(160, 0.08, { type: 'square', vol: 0.15, slide: 90 }); };
  A.smash = () => { A.noise(0.45, { freq: 900, vol: 0.5, ftype: 'lowpass', slide: 200 }); A.tone(110, 0.3, { type: 'sine', vol: 0.4, slide: 40 }); };
  A.timber = () => { A.tone(140, 0.7, { type: 'sawtooth', vol: 0.12, slide: 70, filter: 600 }); A.noise(0.5, { freq: 300, vol: 0.5, ftype: 'lowpass', delay: 0.65 }); A.tone(70, 0.4, { vol: 0.5, slide: 35, delay: 0.65 }); };
  A.splash = () => { A.noise(0.45, { freq: 1500, vol: 0.35, slide: 400, q: 0.8 }); A.tone(600, 0.15, { vol: 0.1, slide: 200 }); };
  A.scoop = () => A.noise(0.2, { freq: 2500, vol: 0.25, slide: 900, q: 1.5 });
  A.baa = () => { A.tone(380, 0.55, { type: 'sawtooth', vol: 0.12, vibrato: 11, vibDepth: 25, filter: 1500, slide: 330 }); };
  A.moo = () => { A.tone(150, 0.9, { type: 'sawtooth', vol: 0.15, slide: 115, filter: 500, attack: 0.08 }); };
  A.quack = () => { A.tone(620, 0.09, { type: 'square', vol: 0.09, slide: 420, filter: 1800 }); A.tone(620, 0.09, { type: 'square', vol: 0.09, slide: 420, filter: 1800, delay: 0.13 }); };
  A.squeak = () => { A.tone(1200, 0.12, { vol: 0.15, slide: 1700 }); };
  A.cluck = () => { A.tone(800, 0.05, { type: 'square', vol: 0.08 }); A.tone(900, 0.05, { type: 'square', vol: 0.08, delay: 0.08 }); };
  A.ding = () => { A.tone(1568, 0.5, { vol: 0.25 }); A.tone(2093, 0.4, { vol: 0.12, delay: 0.05 }); };
  A.boop = () => { A.tone(330, 0.12, { type: 'triangle', vol: 0.25 }); A.tone(247, 0.2, { type: 'triangle', vol: 0.25, delay: 0.12 }); };
  A.whoosh = () => A.noise(0.35, { freq: 400, slide: 2500, vol: 0.25, q: 1.2 });
  A.beltClick = () => { A.tone(1800, 0.03, { type: 'square', vol: 0.15 }); A.tone(1200, 0.04, { type: 'square', vol: 0.15, delay: 0.09 }); };
  A.helmetClick = () => { A.tone(900, 0.05, { type: 'square', vol: 0.12 }); A.tone(1350, 0.08, { type: 'square', vol: 0.12, delay: 0.07 }); };
  A.wrench = () => { for (let i = 0; i < 10; i++) A.tone(90 + (i % 2) * 20, 0.035, { type: 'square', vol: 0.12, delay: i * 0.045 }); A.tone(500, 0.45, { type: 'sawtooth', vol: 0.05, slide: 900, filter: 2000 }); };
  A.glug = (d) => A.tone(240, 0.14, { vol: 0.3, slide: 120, delay: d || 0 });
  A.scrub = () => A.noise(0.08, { freq: 4000, vol: 0.12, ftype: 'highpass' });
  A.bang = () => { A.noise(0.35, { freq: 700, vol: 0.7, ftype: 'lowpass' }); A.tone(90, 0.25, { vol: 0.5, slide: 40 }); A.noise(0.9, { freq: 3000, vol: 0.12, slide: 800, delay: 0.2 }); };
  A.spin = () => A.tone(320, 0.35, { type: 'sawtooth', vol: 0.06, vibrato: 30, vibDepth: 60, filter: 900 });
  A.bubble = () => A.tone(G.rnd(500, 900), 0.08, { vol: 0.12, slide: 1500 });
  A.choo = () => { A.noise(0.3, { freq: 900, vol: 0.3 }); A.tone(587, 0.5, { type: 'triangle', vol: 0.12, delay: 0.25 }); A.tone(740, 0.5, { type: 'triangle', vol: 0.12, delay: 0.25 }); };
  A.creak = () => A.tone(200, 0.6, { type: 'sawtooth', vol: 0.08, slide: 330, filter: 700, vibrato: 8 });
  A.unlockSnd = () => { A.tone(1500, 0.05, { type: 'square', vol: 0.12 }); A.tone(1000, 0.1, { type: 'square', vol: 0.12, delay: 0.06 }); A.ding(); };
  A.tada = () => { [523, 659, 784, 1047].forEach((f, i) => A.tone(f, i === 3 ? 0.6 : 0.18, { type: 'triangle', vol: 0.25, delay: i * 0.12 })); };
  A.cheer = () => { A.noise(1.2, { freq: 1200, vol: 0.18, q: 0.5, attack: 0.2 }); A.tada(); };
  A.snap = () => { A.tone(300, 0.08, { type: 'square', vol: 0.15, slide: 600 }); A.noise(0.05, { freq: 2000, vol: 0.2 }); };
  A.thump = () => { A.tone(120, 0.12, { vol: 0.35, slide: 60 }); };
  A.count = (n) => A.tone(440 * Math.pow(2, (n * 2) / 12), 0.2, { type: 'triangle', vol: 0.25 });
  A.drawSnd = () => A.tone(G.rnd(700, 900), 0.04, { type: 'triangle', vol: 0.04 });
  A.jumpSnd = () => { A.tone(240, 0.42, { type: 'triangle', vol: 0.28, slide: 780 }); A.noise(0.28, { freq: 700, slide: 2600, vol: 0.16, q: 1.1 }); };
  A.dolphinSnd = () => { for (let i = 0; i < 3; i++) A.tone(1150 + i * 180, 0.09, { type: 'sine', vol: 0.14, slide: 1850 + i * 160, delay: i * 0.11 }); };
  A.roar = () => { A.tone(145, 0.65, { type: 'sawtooth', vol: 0.14, slide: 85, filter: 480, vibrato: 14, vibDepth: 12 }); };
  A.chirp = () => { A.tone(1600, 0.08, { type: 'sine', vol: 0.14, slide: 2300 }); A.tone(1900, 0.1, { type: 'sine', vol: 0.14, slide: 2600, delay: 0.11 }); };
  A.alienSnd = () => { A.tone(720, 0.14, { type: 'sine', vol: 0.16, slide: 1240, vibrato: 22, vibDepth: 90 }); A.tone(1180, 0.18, { type: 'sine', vol: 0.14, slide: 680, delay: 0.14 }); };
  A.ringSnd = () => { [587, 740, 880, 1175].forEach((f, i) => A.tone(f, 0.16, { type: 'triangle', vol: 0.2, delay: i * 0.06 })); };
  A.winchSnd = () => { for (let i = 0; i < 6; i++) A.tone(220 + i * 25, 0.05, { type: 'square', vol: 0.08, delay: i * 0.07 }); };

  A.honk = function (kind) {
    if (kind === 'beep') {
      A.tone(440, 0.22, { type: 'square', vol: 0.1, filter: 2200 }); A.tone(554, 0.22, { type: 'square', vol: 0.08, filter: 2200 });
      A.tone(440, 0.3, { type: 'square', vol: 0.1, filter: 2200, delay: 0.28 }); A.tone(554, 0.3, { type: 'square', vol: 0.08, filter: 2200, delay: 0.28 });
    } else if (kind === 'trumpet') {
      [392, 523, 659, 784].forEach((f, i) => A.tone(f, i === 3 ? 0.45 : 0.14, { type: 'sawtooth', vol: 0.09, filter: 2500, delay: i * 0.13 }));
    } else if (kind === 'tune') {
      [523, 523, 523, 698, 880, 523, 523, 523, 698, 880].forEach((f, i) => A.tone(f, 0.12, { type: 'square', vol: 0.07, filter: 2500, delay: i * 0.12 + (i >= 5 ? 0.2 : 0) }));
    } else if (kind === 'clown') {
      A.tone(300, 0.15, { type: 'sawtooth', vol: 0.12, slide: 500, filter: 1500 });
      A.tone(500, 0.2, { type: 'sawtooth', vol: 0.12, slide: 300, filter: 1500, delay: 0.17 });
    } else if (kind === 'bike') {
      A.tone(880, 0.12, { type: 'square', vol: 0.08, filter: 3000 }); A.tone(880, 0.15, { type: 'square', vol: 0.08, filter: 3000, delay: 0.16 });
    } else {
      A.tone(330, 0.4, { type: 'sawtooth', vol: 0.1, filter: 1200 }); A.tone(415, 0.4, { type: 'sawtooth', vol: 0.08, filter: 1200 });
    }
  };

  // ---- Engine hum (warm, smooth, continuous cruise without beat-frequency pulsing) ----
  A.startEngine = function (pitch) {
    A.wantEnginePitch = pitch || 1;
    if (!A.ctx || A.engine) return;
    const o1 = A.ctx.createOscillator(), o2 = A.ctx.createOscillator();
    const g1 = A.ctx.createGain(), g2 = A.ctx.createGain();
    const f = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
    // Pure sine fundamental + exact-octave triangle (zero detune -> zero pulsing/beating!)
    o1.type = 'sine';
    o2.type = 'triangle';
    g1.gain.value = 0.75;
    g2.gain.value = 0.28;
    f.type = 'lowpass'; f.frequency.value = 220; f.Q.value = 0.7;
    g.gain.value = 0;
    o1.connect(g1); g1.connect(f);
    o2.connect(g2); g2.connect(f);
    f.connect(g); g.connect(A.sfx);
    // Soft continuous tyre/wind roll noise layered quietly when moving
    const nSrc = A.ctx.createBufferSource();
    nSrc.buffer = A.noiseBuf; nSrc.loop = true;
    const nf = A.ctx.createBiquadFilter(), ng = A.ctx.createGain();
    nf.type = 'bandpass'; nf.frequency.value = 320; nf.Q.value = 0.8;
    ng.gain.value = 0;
    nSrc.connect(nf); nf.connect(ng); ng.connect(A.sfx);
    o1.start(); o2.start(); nSrc.start();
    const pMul = 0.78 + 0.24 * (pitch || 1);
    A.engine = { o1, o2, f, g, nSrc, nf, ng, pMul, sp: 0 };
  };
  A.updateEngine = function (speed01, idle, dt) {
    const e = A.engine; if (!e) return;
    const step = Math.min(1, (dt || 0.016) * 4.5);
    const targetSp = idle ? 0 : speed01;
    e.sp += (targetSp - e.sp) * step;
    const sp = e.sp;
    const t = now();
    const base = (72 + sp * 44) * e.pMul;
    e.o1.frequency.setTargetAtTime(base, t, 0.08);
    e.o2.frequency.setTargetAtTime(base * 2, t, 0.08); // exact 2x harmonic: smooth & beat-free
    e.f.frequency.setTargetAtTime(210 + sp * 190, t, 0.1);
    // Quiet and peaceful when parked; warm gentle hum when cruising
    const humVol = idle || sp < 0.015 ? 0.0 : (0.018 + sp * 0.038);
    e.g.gain.setTargetAtTime(humVol, t, 0.12);
    e.nf.frequency.setTargetAtTime(280 + sp * 220, t, 0.12);
    e.ng.gain.setTargetAtTime(idle || sp < 0.02 ? 0.0 : sp * 0.015, t, 0.12);
  };
  A.stopEngine = function () {
    A.wantEnginePitch = null;
    const e = A.engine; if (!e) return;
    try {
      e.g.gain.setTargetAtTime(0, now(), 0.05);
      e.ng.gain.setTargetAtTime(0, now(), 0.05);
      e.o1.stop(now() + 0.25); e.o2.stop(now() + 0.25); e.nSrc.stop(now() + 0.25);
    } catch (err) { /* ignore */ }
    A.engine = null;
  };

  // ---- Background music: a cheerful little loop ----
  const NOTES = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, G5: 784, A3: 220, G3: 196, F3: 175, C3: 131, E3: 165, D3: 147 };
  const MELODY = ['C5', 'E5', 'G5', 'E5', 'D5', 'C5', 'D5', '-', 'E5', 'D5', 'C5', 'A4', 'G4', 'A4', 'C5', '-',
    'C5', 'E5', 'G5', 'A4', 'G4', 'E4', 'D4', '-', 'E4', 'G4', 'A4', 'G4', 'D5', 'E5', 'C5', '-'];
  const BASS = ['C3', 'C3', 'A3', 'A3', 'F3', 'F3', 'G3', 'G3'];
  A.startMusic = function () {
    if (!A.ctx || A.musicPlaying) return;
    A.musicPlaying = true;
    let step = 0; let nextT = now() + 0.1; const stepDur = 0.24;
    A.musicTimer = setInterval(() => {
      if (!A.musicOn) { A.musicPlaying = false; clearInterval(A.musicTimer); return; }
      while (nextT < now() + 0.3) {
        const m = MELODY[step % MELODY.length];
        if (m !== '-') voice(NOTES[m], stepDur * 0.9, nextT, 'triangle', 0.35);
        if (step % 4 === 0) voice(NOTES[BASS[(step / 4) % BASS.length]], stepDur * 3.5, nextT, 'sine', 0.5);
        if (step % 2 === 1) noiseHat(nextT);
        step++; nextT += stepDur;
      }
    }, 100);
  };
  function voice(freq, dur, t, type, vol) {
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(A.mus); o.start(t); o.stop(t + dur + 0.05);
  }
  function noiseHat(t) {
    const s = A.ctx.createBufferSource(); s.buffer = A.noiseBuf;
    const f = A.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = A.ctx.createGain(); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(A.mus); s.start(t, Math.random() * 0.5); s.stop(t + 0.06);
  }
  function duck(on) {
    if (!A.ctx) return;
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    if (A.musicOn) A.mus.gain.setTargetAtTime(on ? 0.04 : 0.15, now(), 0.08);
    if (A.sfxOn) A.sfx.gain.setTargetAtTime(on ? 0.45 : 0.75, now(), 0.08);
  }

  // ---- Speech (Natural UK Neural Voice Pack + phonetic name matcher + device TTS fallback) ----
  // Keep strong JS references in A._utts so Chromium/Edge/WebView V8 GC never kills an active utterance mid-sentence
  A._utts = [];
  let voiceObj = null, lastText = '', lastTime = 0;
  let speakingNow = false, nextUp = null, watchdog = null, duckTimer = null;

  // ---- Offline UK Neural Voice Pack (en-GB-LibbyNeural) ----
  let vpIndex = null, vpBuf = null, vpDecoded = new Map(), vpLoadPromise = null;
  let vpNamesByNoSpace = {}, vpNamesByPh = {}, vpAllNameKeys = [];
  let vpSources = [], vpEndTimer = null;

  function normVoiceKey(s) {
    if (!s) return '';
    try { s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* ignore */ }
    return s.toLowerCase().trim()
      .replace(/[\u2014\u2013-]/g, ' ')
      .replace(/['\u2019]/g, '')
      .replace(/[^a-z0-9 ]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function phKey(s) {
    let k = normVoiceKey(s).replace(/ /g, '')
      .replace(/ph/g, 'f')
      .replace(/ck/g, 'k')
      .replace(/qu/g, 'kw')
      .replace(/c(?=[eiy])/g, 's')
      .replace(/c/g, 'k')
      .replace(/x/g, 'ks')
      .replace(/z/g, 's')
      .replace(/gh/g, '')
      .replace(/^kn/, 'n')
      .replace(/^wr/, 'r')
      .replace(/(ie|ey|ee|ea|ae|ay)$/g, 'i')
      .replace(/(ie|ee|ea|ey|y)/g, 'i')
      .replace(/oo/g, 'u')
      .replace(/ou/g, 'u')
      .replace(/([a-z])\1+/g, '$1')
      .replace(/([bcdfgjklmnpqrstvw])h/g, '$1');
    if (k.length > 3 && k.endsWith('e')) k = k.slice(0, -1);
    return k;
  }
  function levDist(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = new Array(n + 1), cur = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1]);
      }
      const tmp = prev; prev = cur; cur = tmp;
    }
    return prev[n];
  }
  function buildVoiceMatchers() {
    vpNamesByNoSpace = {}; vpNamesByPh = {}; vpAllNameKeys = [];
    if (!vpIndex || !vpIndex.names) return;
    for (const k of Object.keys(vpIndex.names)) {
      vpAllNameKeys.push(k);
      vpNamesByNoSpace[k.replace(/ /g, '')] = k;
      const pk = phKey(k);
      if (pk && !vpNamesByPh[pk]) vpNamesByPh[pk] = k;
    }
    if (vpIndex.aliases) {
      for (const a of Object.keys(vpIndex.aliases)) {
        const tgt = vpIndex.aliases[a];
        const ns = a.replace(/ /g, '');
        if (!vpNamesByNoSpace[ns]) vpNamesByNoSpace[ns] = tgt;
      }
    }
  }
  A.loadVoicePack = function () {
    if (vpIndex && vpBuf) return;
    if (window.__VOICE_INDEX__ && window.__VOICE_PACK_B64__) {
      try {
        vpIndex = window.__VOICE_INDEX__;
        const bin = atob(window.__VOICE_PACK_B64__);
        const u8 = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        vpBuf = u8.buffer;
        buildVoiceMatchers();
      } catch (e) { vpIndex = null; vpBuf = null; }
      return;
    }
    if (typeof fetch !== 'function' || location.protocol === 'file:') return;
    if (vpLoadPromise) return;
    vpLoadPromise = Promise.all([
      fetch('audio/voice_index.json').then((r) => (r.ok ? r.json() : null)),
      fetch('audio/voice_pack.bin').then((r) => (r.ok ? r.arrayBuffer() : null))
    ]).then(([idx, buf]) => {
      if (idx && buf && buf.byteLength > 1000) {
        vpIndex = idx; vpBuf = buf;
        buildVoiceMatchers();
      }
      vpLoadPromise = null;
    }).catch(() => { vpLoadPromise = null; });
  };
  A.loadVoicePack();

  // Match any typed name (exact -> alias -> phonetic -> closest spelling) to a recorded neural name clip
  A.matchName = function (raw) {
    if (!vpIndex || !vpIndex.names || !raw) return null;
    const k = normVoiceKey(raw);
    if (!k) return null;
    if (vpIndex.names[k]) return { key: k, entry: vpIndex.names[k], kind: 'exact' };
    if (vpIndex.aliases && vpIndex.aliases[k] && vpIndex.names[vpIndex.aliases[k]]) {
      const t = vpIndex.aliases[k];
      return { key: t, entry: vpIndex.names[t], kind: 'alias' };
    }
    const ns = k.replace(/ /g, '');
    if (vpNamesByNoSpace[ns] && vpIndex.names[vpNamesByNoSpace[ns]]) {
      const t = vpNamesByNoSpace[ns];
      return { key: t, entry: vpIndex.names[t], kind: 'alias' };
    }
    const pk = phKey(k);
    if (pk && vpNamesByPh[pk] && vpIndex.names[vpNamesByPh[pk]]) {
      const t = vpNamesByPh[pk];
      return { key: t, entry: vpIndex.names[t], kind: 'phonetic' };
    }
    // Closest phonetic / spelling fallback (e.g. uncommon alternative spellings)
    if (pk.length >= 3) {
      let bestK = null, bestScore = 99;
      for (let i = 0; i < vpAllNameKeys.length; i++) {
        const cand = vpAllNameKeys[i];
        const cpk = phKey(cand);
        if (Math.abs(cpk.length - pk.length) > 2) continue;
        const dPh = levDist(pk, cpk);
        const dRaw = levDist(ns, cand.replace(/ /g, ''));
        const d = Math.min(dPh, dRaw);
        const maxD = pk.length <= 4 ? 1 : 2;
        if (d <= maxD && (cpk[0] === pk[0] || dPh === 0 || (d === 1 && ns.length >= 4))) {
          const sc = d * 10 + Math.abs(cpk.length - pk.length);
          if (sc < bestScore) { bestScore = sc; bestK = cand; }
        }
      }
      if (bestK) return { key: bestK, entry: vpIndex.names[bestK], kind: 'approx' };
    }
    return null;
  };

  function matchPhraseGreedy(rawChunk, endPause) {
    const k = normVoiceKey(rawChunk);
    if (!k) return [];
    if (vpIndex.phrases[k]) return [{ id: 'p:' + k, entry: vpIndex.phrases[k], pause: endPause }];
    // Handle dynamic coin counts cleanly ("We need 45 more coins" -> "We need more coins")
    const noCoins = k.replace(/^we need \d+ more coins$/, 'we need more coins');
    if (noCoins !== k && vpIndex.phrases[noCoins]) {
      return [{ id: 'p:' + noCoins, entry: vpIndex.phrases[noCoins], pause: endPause }];
    }
    const words = k.split(' ');
    const out = [];
    let i = 0;
    while (i < words.length) {
      let found = null, foundLen = 0;
      for (let len = Math.min(words.length - i, 24); len >= 1; len--) {
        const sub = words.slice(i, i + len).join(' ');
        if (vpIndex.phrases[sub]) { found = sub; foundLen = len; break; }
      }
      if (!found) return null;
      const isLast = i + foundLen >= words.length;
      out.push({ id: 'p:' + found, entry: vpIndex.phrases[found], pause: isLast ? endPause : 0.04 });
      i += foundLen;
    }
    return out;
  }

  function resolveVoiceClips(text) {
    if (!vpIndex || !vpBuf) return null;
    if (!A.ctx) A.unlock();
    if (!A.ctx) return null;
    const wantedVoice = G.save && G.save.settings && G.save.settings.voiceName;
    if (wantedVoice) return null; // Parent explicitly selected a specific device voice

    const fullK = normVoiceKey(text);
    if (vpIndex.phrases[fullK]) return [{ id: 'p:' + fullK, entry: vpIndex.phrases[fullK], pause: 0 }];

    // Collect known dynamic names (driver + 6 friends + any name currently being tested in Studio)
    const dynNames = [];
    const pushName = (n) => {
      const t = (n || '').trim();
      if (t.length >= 2 && !dynNames.some((x) => x.toLowerCase() === t.toLowerCase())) dynNames.push(t);
    };
    if (G.childName) pushName(G.childName());
    if (G.save && G.save.settings && Array.isArray(G.save.settings.friends)) {
      G.save.settings.friends.forEach(pushName);
    }
    if (G.DEFAULT_FRIENDS) G.DEFAULT_FRIENDS.forEach(pushName);
    const pInp = document.getElementById('pCharName');
    const wInp = document.getElementById('wName');
    if (pInp && pInp.value) pushName(pInp.value);
    if (wInp && wInp.value) pushName(wInp.value);
    dynNames.sort((a, b) => b.length - a.length);

    let tagged = text;
    const tokMap = [];
    for (let i = 0; i < dynNames.length; i++) {
      const nm = dynNames[i];
      const esc = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('(^|[^A-Za-z0-9\\u00C0-\\u024F])(' + esc + ')(?=[^A-Za-z0-9\\u00C0-\\u024F]|$)', 'gi');
      tagged = tagged.replace(re, (m, pre, word) => {
        const idx = tokMap.length;
        tokMap.push(word);
        return pre + ' @@N' + idx + '@@ ';
      });
    }

    // Split ONLY on name tokens first so multi-sentence recorded phrases stay intact!
    const parts = tagged.split(/(@@N\d+@@)/g);
    const clips = [];
    for (let pi = 0; pi < parts.length; pi++) {
      const part = parts[pi];
      if (!part || !part.trim()) continue;
      const m = /^@@N(\d+)@@$/.exec(part.trim());
      const nextPart = parts[pi + 1] || '';
      const endsSent = /[.!?]\s*$/.test(part.trim()) || /^\s*[.!?]/.test(nextPart);
      if (m) {
        const matched = A.matchName(tokMap[+m[1]]);
        if (!matched) return null; // Unlisted custom name -> fall back cleanly to device TTS
        clips.push({ id: 'n:' + matched.key, entry: matched.entry, pause: endsSent ? 0.09 : 0.01 });
      } else {
        const cleaned = part.replace(/^[\s,;:!\.\?]+|[\s,;:]+$/g, '');
        if (!cleaned) continue;
        // Try matching the whole span first (keeps "Timber! Down goes the tree!" intact!)
        let sub = matchPhraseGreedy(cleaned, endsSent ? 0.09 : 0.01);
        if (!sub) {
          // Fallback: split span into individual sentences and match each
          const sents = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
          sub = [];
          for (let si = 0; si < sents.length; si++) {
            const sc = matchPhraseGreedy(sents[si], 0.09);
            if (!sc) { sub = null; break; }
            for (const c of sc) sub.push(c);
          }
        }
        if (!sub) return null;
        for (const c of sub) clips.push(c);
      }
    }
    return clips.length ? clips : null;
  }

  function decodeClip(clip) {
    if (vpDecoded.has(clip.id)) return Promise.resolve(vpDecoded.get(clip.id));
    const slice = vpBuf.slice(clip.entry[0], clip.entry[0] + clip.entry[1]);
    return new Promise((resolve, reject) => {
      try {
        const p = A.ctx.decodeAudioData(slice, (buf) => {
          vpDecoded.set(clip.id, buf);
          resolve(buf);
        }, reject);
        if (p && p.then) p.then((buf) => { vpDecoded.set(clip.id, buf); resolve(buf); }, reject);
      } catch (e) { reject(e); }
    });
  }

  function stopNeuralNow() {
    if (vpEndTimer) { clearTimeout(vpEndTimer); vpEndTimer = null; }
    for (const s of vpSources) { try { s.stop(); } catch (e) { /* ignore */ } }
    vpSources = [];
  }

  function playNeuralClips(clips, item) {
    if (!A.ctx) A.unlock();
    if (!A.ctx) { speakFallbackNow(item); return; }
    const resumeP = A.ctx.state === 'suspended' ? A.ctx.resume().catch(() => {}) : Promise.resolve();
    speakingNow = true;
    duck(true);
    const playToken = {};
    A._curPlay = playToken;
    Promise.all([resumeP, Promise.all(clips.map(decodeClip))]).then((res) => {
      const bufs = res[1];
      if (A._curPlay !== playToken) return;
      let t = A.ctx.currentTime + 0.025;
      vpSources = [];
      for (let i = 0; i < bufs.length; i++) {
        const src = A.ctx.createBufferSource();
        src.buffer = bufs[i];
        src.connect(A.vox || A.master);
        src.start(t);
        vpSources.push(src);
        t += Math.max(0.06, bufs[i].duration + (clips[i].pause || 0) - 0.025);
      }
      const totalMs = Math.max(120, Math.round((t - A.ctx.currentTime) * 1000) + 40);
      vpEndTimer = setTimeout(() => {
        if (A._curPlay !== playToken) return;
        vpSources = [];
        vpEndTimer = null;
        if (nextUp) {
          const nxt = nextUp; nextUp = null;
          setTimeout(() => dispatchSpeak(nxt), 35);
        } else {
          speakingNow = false;
          duck(false);
        }
      }, totalMs);
    }).catch(() => {
      if (A._curPlay !== playToken) return;
      speakingNow = false;
      speakFallbackNow(item);
    });
  }

  function scoreWebVoice(v) {
    if (!v || !v.lang || v.lang.toLowerCase().indexOf('en') !== 0) return -9999;
    const n = (v.name || '').toLowerCase();
    const l = v.lang.toLowerCase();
    let sc = 0;
    if (l.indexOf('en-gb') === 0 || l.indexOf('en_gb') === 0) sc += 650;
    else if (l.indexOf('en-au') === 0 || l.indexOf('en-ie') === 0) sc += 220;
    else sc += 40;
    if (n.indexOf('natural') >= 0 || n.indexOf('neural') >= 0 || n.indexOf('online') >= 0) sc += 350;
    const fem = ['sonia', 'libby', 'maisie', 'hazel', 'serena', 'kate', 'martha', 'stephanie', 'amy', 'emma', 'female', 'susan', 'aria', 'jenny'];
    const male = ['ryan', 'thomas', 'george', 'daniel', 'arthur', 'brian', 'guy', 'christopher', 'eric', 'male'];
    if (fem.some((k) => n.indexOf(k) >= 0)) sc += 260;
    if (male.some((k) => n.indexOf(k) >= 0)) sc -= 220;
    return sc;
  }

  function pickVoice() {
    if (!window.speechSynthesis) return;
    const vs = window.speechSynthesis.getVoices();
    if (!vs.length) return;
    const wanted = G.save && G.save.settings && G.save.settings.voiceName;
    if (wanted) {
      const exact = vs.find((v) => v.name === wanted);
      if (exact) { voiceObj = exact; return; }
    }
    let best = null, bestSc = -9999;
    for (const v of vs) {
      const sc = scoreWebVoice(v);
      if (sc > bestSc) { bestSc = sc; best = v; }
    }
    voiceObj = best || vs[0] || null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = () => {
      pickVoice();
      if (G.parentOpen && G.populateVoiceSelect) G.populateVoiceSelect();
    };
  }

  A.listVoices = function () {
    if (window.AndroidTTS && window.AndroidTTS.listVoicesJson) {
      try {
        const arr = JSON.parse(window.AndroidTTS.listVoicesJson() || '[]');
        if (Array.isArray(arr)) return arr;
      } catch (e) { /* ignore */ }
    }
    if (!window.speechSynthesis) return [];
    const vs = window.speechSynthesis.getVoices() || [];
    return vs
      .filter((v) => v.lang && v.lang.toLowerCase().indexOf('en') === 0)
      .sort((a, b) => scoreWebVoice(b) - scoreWebVoice(a))
      .map((v) => ({ id: v.name, label: v.name + ' (' + v.lang + ')' }));
  };

  G.isSpeaking = function () {
    if (G.save && G.save.settings && G.save.settings.voice === false) return false;
    if (speakingNow || nextUp) return true;
    if (window.AndroidTTS && window.AndroidTTS.isSpeaking) {
      try { return !!window.AndroidTTS.isSpeaking(); } catch (e) { return false; }
    }
    return !!(window.speechSynthesis && window.speechSynthesis.speaking);
  };

  G.stopSpeech = function () {
    nextUp = null;
    speakingNow = false;
    A._curPlay = null;
    stopNeuralNow();
    if (watchdog) { clearTimeout(watchdog); watchdog = null; }
    A._utts.length = 0;
    duck(false);
    if (window.AndroidTTS && window.AndroidTTS.stop) {
      try { window.AndroidTTS.stop(); } catch (e) { /* ignore */ }
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (!A.ctx) return;
    try {
      if (document.hidden) { A.ctx.suspend(); G.stopSpeech(); }
      else A.ctx.resume();
    } catch (e) { /* ignore */ }
  });

  function speakWebNow(item) {
    if (!window.speechSynthesis) return;
    const ss = window.speechSynthesis;
    const text = item.text, o = item.o || {};
    if (!voiceObj) pickVoice();
    const u = new SpeechSynthesisUtterance(text);
    // Pin reference globally until onend/onerror so V8 GC during pointer/SFX allocations never cuts off speech
    A._utts.push(u);
    if (voiceObj) u.voice = voiceObj;
    u.lang = (voiceObj && voiceObj.lang) || 'en-GB';
    const isNeural = voiceObj && /natural|neural|online/i.test(voiceObj.name || '');
    u.rate = o.rate || (isNeural ? 0.96 : 0.93);
    u.pitch = o.pitch || (isNeural ? 1.0 : 1.06);
    u.volume = 1;
    speakingNow = true;
    duck(true);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      const idx = A._utts.indexOf(u);
      if (idx >= 0) A._utts.splice(idx, 1);
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      if (nextUp) {
        const nxt = nextUp;
        nextUp = null;
        setTimeout(() => dispatchSpeak(nxt), 40);
      } else {
        speakingNow = false;
        duck(false);
      }
    };

    u.onstart = () => { speakingNow = true; duck(true); };
    u.onend = finish;
    u.onerror = finish;
    // Safety watchdog in case a browser TTS engine ever drops an onend callback
    watchdog = setTimeout(finish, Math.max(3500, text.length * 120));
    try {
      ss.speak(u);
    } catch (e) {
      finish();
    }
  }

  function speakFallbackNow(item) {
    const text = item.text, prio = item.prio || 1;
    if (window.AndroidTTS && window.AndroidTTS.speak) {
      try {
        window.AndroidTTS.speak(text, prio);
        duck(true);
        if (duckTimer) clearTimeout(duckTimer);
        duckTimer = setTimeout(() => duck(false), 500 + text.length * 75);
      } catch (e) { /* ignore */ }
      return;
    }
    speakWebNow(item);
  }

  function dispatchSpeak(item) {
    if (!vpIndex && vpLoadPromise) {
      speakingNow = true;
      const tok = {};
      A._curPlay = tok;
      vpLoadPromise.then(() => {
        if (A._curPlay !== tok) return;
        speakingNow = false;
        const c = resolveVoiceClips(item.text);
        if (c && c.length) playNeuralClips(c, item);
        else speakFallbackNow(item);
      });
      return;
    }
    const clips = resolveVoiceClips(item.text);
    if (clips && clips.length) {
      playNeuralClips(clips, item);
      return;
    }
    speakFallbackNow(item);
  }

  G.say = function (text, o) {
    o = o || {};
    if (!text) return;
    if (G.save && G.save.settings && G.save.settings.voice === false) return;
    const prio = o.priority || 1;
    const t = performance.now();
    if (text === lastText && t - lastTime < 1500) return;
    lastText = text; lastTime = t;

    const item = { text, o, prio };
    const clips = resolveVoiceClips(text);

    if (o.interrupt) {
      nextUp = null;
      A._curPlay = null;
      stopNeuralNow();
      A._utts.length = 0;
      if (watchdog) { clearTimeout(watchdog); watchdog = null; }
      if (window.AndroidTTS && window.AndroidTTS.stop) { try { window.AndroidTTS.stop(); } catch (e) {} }
      if (window.speechSynthesis) { try { window.speechSynthesis.cancel(); } catch (e) {} }
      speakingNow = false;
      dispatchSpeak(item);
      return;
    }

    const deviceSpeaking = (window.AndroidTTS && window.AndroidTTS.isSpeaking && window.AndroidTTS.isSpeaking())
      || (window.speechSynthesis && window.speechSynthesis.speaking);
    if (speakingNow || deviceSpeaking) {
      if (!nextUp || prio >= nextUp.prio) {
        nextUp = item;
      }
      return;
    }
    dispatchSpeak(item);
  };
})();
