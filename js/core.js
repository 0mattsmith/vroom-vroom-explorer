/* Vroom Vroom Explorer - core engine: canvas, loop, scenes, input, helpers */
(function () {
  'use strict';
  const G = window.G = {};

  // ---- Logical layout (everything is drawn in a 720-high logical space) ----
  G.H = 720; G.W = 1280; G.S = 1; G.dpr = 1;
  G.ROAD_TOP = 455; G.ROAD_BOT = 668;
  G.LANE_MIN = 500; G.LANE_MAX = 640;
  G.VERGE_Y = 440;
  G.FONT = '"Fredoka","Baloo 2","Nunito","Arial Rounded MT Bold","Segoe UI",Roboto,"Helvetica Neue",sans-serif';
  G.time = 0;
  // Flat cartoon style: no black outlines - edges are a slightly darker shade of the fill
  G.OUT = '#2b2b38';
  G.EDGE = 'rgba(40,20,60,0.14)';
  G.edge = function (stroke, fill) {
    if (stroke !== G.OUT) return stroke;
    if (typeof fill === 'string' && fill[0] === '#' && (fill.length === 7 || fill.length === 4)) return G.shade(fill, -0.18);
    return G.EDGE;
  };

  // ---- Math helpers ----
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.rnd = (a, b) => a + Math.random() * (b - a);
  G.rndi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  G.approach = (v, target, amt) => (v < target ? Math.min(v + amt, target) : Math.max(v - amt, target));
  G.easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  G.easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  G.easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  G.shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // deterministic pseudo random (for scenery tiles)
  G.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s += 0x6D2B79F5; let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  G.hash = (n) => { const r = G.rng(Math.floor(n) * 9301 + 49297); return r(); };

  // ---- Colour helpers ----
  G.shade = function (hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    let r = parseInt(c.substr(0, 2), 16), g = parseInt(c.substr(2, 2), 16), b = parseInt(c.substr(4, 2), 16);
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    const h = (v) => ('0' + Math.round(G.clamp(v, 0, 255)).toString(16)).slice(-2);
    return '#' + h(r) + h(g) + h(b);
  };

  // ---- Drawing helpers ----
  G.rr = function (ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  G.fillRR = function (ctx, x, y, w, h, r, fill, stroke, lw) {
    G.rr(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = G.edge(stroke, fill); ctx.lineWidth = (lw || 3) * (stroke === G.OUT ? 0.7 : 1); ctx.stroke(); }
  };
  G.circ = function (ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = G.edge(stroke, fill); ctx.lineWidth = (lw || 3) * (stroke === G.OUT ? 0.7 : 1); ctx.stroke(); }
  };
  G.ell = function (ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = G.edge(stroke, fill); ctx.lineWidth = (lw || 3) * (stroke === G.OUT ? 0.7 : 1); ctx.stroke(); }
  };
  G.poly = function (ctx, pts, fill, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = G.edge(stroke, fill); ctx.lineWidth = (lw || 3) * (stroke === G.OUT ? 0.7 : 1); ctx.lineJoin = 'round'; ctx.stroke(); }
  };
  G.line = function (ctx, x1, y1, x2, y2, color, lw) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color === G.OUT ? 'rgba(40,20,60,0.16)' : color; ctx.lineWidth = lw || 3; ctx.lineCap = 'round'; ctx.stroke();
  };
  G.starPath = function (ctx, x, y, r1, r2, n) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? r1 : r2;
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  G.txt = function (ctx, s, x, y, size, fill, o) {
    o = o || {};
    ctx.font = (o.weight || 'bold') + ' ' + size + 'px ' + G.FONT;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    if (o.stroke) { ctx.lineWidth = o.lw || size / 6; ctx.strokeStyle = o.stroke === G.OUT ? 'rgba(60,30,90,0.45)' : o.stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = fill; ctx.fillText(s, x, y);
  };
  G.shadow = function (ctx, x, y, rx, ry, a) {
    G.ell(ctx, x, y, rx, ry, 'rgba(0,0,0,' + (a == null ? 0.22 : a) + ')');
  };

  // ---- Particles ----
  G.Particles = class {
    constructor() { this.list = []; }
    add(o) {
      const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 700, life: 1, size: 6, color: '#fff', shape: 'circle', rot: 0, vr: 0, drag: 0, grow: 0, t: 0, fade: true }, o);
      p.maxLife = p.life; this.list.push(p); return p;
    }
    burst(x, y, n, o) {
      for (let i = 0; i < n; i++) {
        const a = (o.angle != null ? o.angle : 0) + (o.spread != null ? (Math.random() - 0.5) * o.spread : Math.random() * Math.PI * 2);
        const sp = G.rnd(o.speedMin || 100, o.speed || 300);
        const p = Object.assign({}, o, {
          x: x + G.rnd(-(o.jx || 0), o.jx || 0), y: y + G.rnd(-(o.jy || 0), o.jy || 0),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          rot: Math.random() * 6, vr: G.rnd(-8, 8),
          life: G.rnd((o.life || 1) * 0.6, o.life || 1),
          size: G.rnd((o.size || 6) * 0.6, o.size || 6),
          color: Array.isArray(o.colors) ? G.pick(o.colors) : (o.color || '#fff')
        });
        this.add(p);
      }
    }
    update(dt) {
      for (let i = this.list.length - 1; i >= 0; i--) {
        const p = this.list[i];
        p.t += dt; p.life -= dt;
        if (p.life <= 0) { this.list.splice(i, 1); continue; }
        p.vy += p.g * dt;
        if (p.drag) { const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vy *= d; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.size = Math.max(0, p.size + p.grow * dt);
      }
    }
    draw(ctx) {
      for (const p of this.list) {
        const a = p.fade ? G.clamp(p.life / p.maxLife * 1.5, 0, 1) : 1;
        ctx.globalAlpha = a;
        if (p.shape === 'circle') G.circ(ctx, p.x, p.y, p.size, p.color);
        else if (p.shape === 'ring') G.circ(ctx, p.x, p.y, p.size, null, p.color, 3);
        else if (p.shape === 'bubble') { G.circ(ctx, p.x, p.y, p.size, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.9)', 2); G.circ(ctx, p.x - p.size * 0.35, p.y - p.size * 0.35, p.size * 0.22, '#fff'); }
        else if (p.shape === 'square' || p.shape === 'confetti') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          if (p.shape === 'confetti') ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
          else ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        } else if (p.shape === 'star') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          G.starPath(ctx, 0, 0, p.size, p.size * 0.45, 5); ctx.fillStyle = p.color; ctx.fill();
          ctx.restore();
        } else if (p.shape === 'text') {
          G.txt(ctx, p.text, p.x, p.y, p.size, p.color, { stroke: p.stroke || '#fff', lw: p.size / 5 });
        } else if (p.shape === 'heart') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.size / 10, p.size / 10);
          ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-10, -4, -5, -12, 0, -6); ctx.bezierCurveTo(5, -12, 10, -4, 0, 4);
          ctx.fillStyle = p.color; ctx.fill(); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
  };

  // ---- Simple button system ----
  G.UI = class {
    constructor() { this.btns = []; }
    clear() { this.btns.length = 0; }
    add(b) { b.pressed = false; b.pid = null; b.holdT = 0; b.visible = b.visible !== false; this.btns.push(b); return b; }
    hit(b, p) {
      if (!b.visible || b.disabled) return false;
      const pad = b.pad || 10;
      if (b.r) return G.dist(p.x, p.y, b.x, b.y) <= b.r + pad;
      return p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
    }
    down(p) {
      for (let i = this.btns.length - 1; i >= 0; i--) {
        const b = this.btns[i];
        if (this.hit(b, p)) {
          b.pressed = true; b.pid = p.id; b.holdT = 0; p.owner = b;
          if (b.onDown) b.onDown(p);
          return true;
        }
      }
      return false;
    }
    up(p) {
      for (const b of this.btns) {
        if (b.pid === p.id) {
          const wasHold = b.hold;
          b.pressed = false; b.pid = null;
          if (b.onUp) b.onUp(p);
          if (!wasHold && this.hit(b, p) && b.onTap) { G.audio.click(); b.onTap(p); }
          b.holdT = 0;
          return true;
        }
      }
      return false;
    }
    update(dt) {
      for (const b of this.btns) {
        if (b.hold && b.pressed) {
          const p = b.pid != null ? G.pointers[b.pid] : null;
          if (p && !this.hit(b, p)) { b.holdT = Math.max(0, b.holdT - dt * 2); continue; }
          b.holdT += dt;
          if (b.holdT >= b.hold) { b.pressed = false; b.pid = null; b.holdT = 0; G.audio.click(); if (b.onTap) b.onTap(); }
        }
      }
    }
    draw(ctx) {
      for (const b of this.btns) {
        if (!b.visible) continue;
        ctx.save();
        const cx = b.r ? b.x : b.x + b.w / 2, cy = b.r ? b.y : b.y + b.h / 2;
        let s = b.pressed ? 0.9 : 1;
        if (b.pulse) s *= 1 + Math.sin(G.time * 6) * 0.06;
        ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
        b.draw(ctx, b);
        if (b.hold && b.holdT > 0) {
          const r = (b.r || Math.max(b.w, b.h) / 2) + 8;
          ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (b.holdT / b.hold));
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  // Standard round "candy" button
  G.drawRoundBtn = function (ctx, x, y, r, color, icon) {
    G.circ(ctx, x, y + 6, r, G.shade(color, -0.35));
    G.circ(ctx, x, y, r, color);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    G.ell(ctx, x - r * 0.15, y - r * 0.5, r * 0.75, r * 0.38, 'rgba(255,255,255,0.28)');
    ctx.restore();
    G.circ(ctx, x, y, r, null, 'rgba(255,255,255,0.9)', Math.max(3, r * 0.08));
    if (icon) icon(ctx, x, y, r);
  };
  G.drawPill = function (ctx, x, y, w, h, color) {
    G.fillRR(ctx, x, y + 6, w, h, h / 2, G.shade(color, -0.35));
    G.fillRR(ctx, x, y, w, h, h / 2, color);
    G.fillRR(ctx, x + h * 0.25, y + h * 0.1, w - h * 0.5, h * 0.32, h * 0.16, 'rgba(255,255,255,0.25)');
    G.fillRR(ctx, x, y, w, h, h / 2, null, 'rgba(255,255,255,0.9)', 4);
  };

  // ---- Scene management ----
  G.scene = null;
  G.setScene = function (s, arg) {
    if (G.scene && G.scene.exit) G.scene.exit();
    // release all pointers from the previous scene
    for (const k in G.pointers) delete G.pointers[k];
    G.scene = s;
    G.fade = 1;
    if (s.enter) s.enter(arg);
    if (s.layout) s.layout();
  };
  G.fade = 0;

  // ---- Canvas & loop ----
  let canvas, ctx, last = 0;
  G.portrait = false;

  function resize() {
    G.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * G.dpr);
    canvas.height = Math.round(h * G.dpr);
    G.S = canvas.height / G.H;
    G.W = canvas.width / G.S;
    G.portrait = h > w * 1.05;
    if (G.scene && G.scene.layout) G.scene.layout();
    if (G.onResize) G.onResize();
  }

  function toLogical(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * (canvas.width / rect.width)) / G.S,
      y: ((e.clientY - rect.top) * (canvas.height / rect.height)) / G.S
    };
  }

  G.pointers = {};
  G.isPC = !window.AndroidTTS && !/Android|Silk|KF|Kindle|Mobile|iPad|iPhone/i.test(navigator.userAgent || '');
  function setupInput() {
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (e.pointerType === 'touch' && !(G.DEBUG && G.DEBUG.has('pc'))) G.isPC = false;
      G.audio.unlock();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const l = toLogical(e);
      const p = { id: e.pointerId, x: l.x, y: l.y, sx: l.x, sy: l.y, px: l.x, py: l.y, t0: G.time, moved: 0, owner: null, data: {} };
      G.pointers[e.pointerId] = p;
      if (G.portrait) return;
      if (G.scene && G.scene.down) G.scene.down(p);
    }, { passive: false });
    window.addEventListener('pointermove', (e) => {
      const p = G.pointers[e.pointerId];
      if (!p) return;
      if (e.cancelable) e.preventDefault();
      // Safety net for mouse: if button was released outside window without pointerup
      if (e.pointerType === 'mouse' && e.buttons === 0) {
        end(e);
        return;
      }
      const l = toLogical(e);
      p.px = p.x; p.py = p.y;
      p.x = l.x; p.y = l.y;
      p.moved = Math.max(p.moved, G.dist(p.sx, p.sy, p.x, p.y));
      if (G.portrait) return;
      if (G.scene && G.scene.move) G.scene.move(p);
    }, { passive: false });
    const end = (e) => {
      const p = G.pointers[e.pointerId];
      if (!p) return;
      const l = toLogical(e);
      p.x = l.x; p.y = l.y;
      delete G.pointers[e.pointerId];
      if (G.portrait) return;
      if (G.scene && G.scene.up) G.scene.up(p);
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    // Prevent Android/Fire OS WebView from cancelling touch pointers when a held thumb drifts past touch-slop
    canvas.addEventListener('touchstart', (e) => { if (!G.parentOpen && !G.welcomeOpen && e.cancelable) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { if (!G.parentOpen && !G.welcomeOpen && e.cancelable) e.preventDefault(); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault());
    // keyboard controls (primary driving controls on PC)
    G.keys = {};
    const NAV_KEYS = { ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, ' ': 1 };
    window.addEventListener('keydown', (e) => {
      if (G.parentOpen || G.welcomeOpen) return;
      if (NAV_KEYS[e.key]) e.preventDefault();
      if (!(G.DEBUG && G.DEBUG.has('touch')) && !window.AndroidTTS) G.isPC = true;
      G.audio.unlock();
      const wasDown = !!G.keys[e.key];
      G.keys[e.key] = true;
      if (!wasDown && G.scene && G.scene.keyDown) G.scene.keyDown(e.key, e);
    });
    window.addEventListener('keyup', (e) => { G.keys[e.key] = false; });
    window.addEventListener('blur', () => { G.keys = {}; });
  }

  G.goFullscreen = function () {
    const el = document.documentElement;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
        }).catch(() => {});
      }
    } catch (err) { /* ignore */ }
  };

  function drawPortraitNotice() {
    const w = canvas.width / G.S;
    ctx.fillStyle = '#2b6cb0'; ctx.fillRect(0, 0, w, G.H);
    const cx = w / 2, cy = G.H / 2 - 40;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(G.time * 2) * 0.6 - 0.6);
    G.fillRR(ctx, -70, -120, 140, 240, 22, '#fff');
    G.fillRR(ctx, -58, -100, 116, 200, 10, '#9ad4f5');
    ctx.restore();
    G.txt(ctx, '↻', cx + 140, cy, 120, '#ffd23f');
    G.txt(ctx, 'Turn me!', cx, G.H - 140, Math.min(80, w / 6), '#fff', { stroke: '#1a3e6b' });
  }

  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)) || 0.016;
    last = t;
    G.time += dt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (G.portrait) {
      ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
      drawPortraitNotice();
      return;
    }
    try {
      if (G.scene && G.scene.update) {
        const warp = G.warp || 1;
        for (let i = 0; i < warp; i++) { if (i) G.time += dt; G.scene.update(dt); }
        if (warp > 1) G.fade = 0;
      }
      ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
      if (G.scene && G.scene.draw) G.scene.draw(ctx);
    } catch (err) {
      console.error(err);
      G.lastError = String(err && err.stack || err);
    }
    if (G.lastError && G.DEBUG && G.DEBUG.has('debug')) {
      ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, G.W, 160);
      ctx.fillStyle = '#ff8080'; ctx.font = '14px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      G.lastError.split('\n').slice(0, 8).forEach((l, i) => ctx.fillText(l, 10, 10 + i * 18));
    }
    if (G.fade > 0) {
      ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
      ctx.fillStyle = 'rgba(255,255,255,' + G.fade + ')';
      ctx.fillRect(0, 0, G.W, G.H);
      G.fade = Math.max(0, G.fade - dt * 3);
    }
  }

  G.boot = function () {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    G.canvas = canvas; G.ctx = ctx;
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 200));
    setupInput();
    G.loadSave();
    G.audio.applySettings();
    G.DEBUG = new URLSearchParams(location.search);
    if (!G.DEBUG.has('debug')) G.DEBUG = new URLSearchParams('');
    if (G.DEBUG.has('touch')) G.isPC = false;
    if (G.DEBUG.has('pc')) G.isPC = true;
    G.warp = +G.DEBUG.get('warp') || 1;
    window.addEventListener('error', (e) => { G.lastError = String(e.message) + ' @' + e.filename + ':' + e.lineno; });
    G.setScene(G.Title);
    const sc = G.DEBUG.get('scene');
    if (sc === 'play') G.setScene(G.Play, G.DEBUG.get('level') || 'town');
    else if (sc === 'map') G.setScene(G.MapScene);
    else if (sc === 'garage') G.setScene(G.Garage);
    else if (!G.DEBUG.has('debug') && G.maybeOpenWelcome) G.maybeOpenWelcome();
    requestAnimationFrame(loop);
  };
})();
