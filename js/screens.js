/* Vroom Vroom Explorer - title, map and garage screens */
(function () {
  'use strict';

  // ---------- shared bits ----------
  function sky(ctx, top, bot) {
    const g = ctx.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H);
  }
  function stars(ctx, n, seed) {
    const r = G.rng(seed || 3);
    for (let i = 0; i < n; i++) {
      const x = r() * G.W, y = r() * 260, s = 2 + r() * 3, tw = 0.5 + Math.sin(G.time * 2 + i) * 0.5;
      ctx.globalAlpha = 0.4 + tw * 0.5; G.starPath(ctx, x, y, s * 1.6, s * 0.6, 4); ctx.fillStyle = '#fff'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function coinPill(ctx, coins) {
    const cw = 190, cx = G.W - cw - 18, cy = 22;
    G.fillRR(ctx, cx, cy, cw, 56, 28, 'rgba(40,120,200,0.55)');
    G.Art.coin(ctx, cx + 28, cy + 28, 24);
    G.txt(ctx, String(Math.floor(coins)), cx + cw - 20, cy + 30, 32, '#fff', { align: 'right' });
  }
  function hills(ctx, base, amp, col, off, freq) {
    ctx.beginPath(); ctx.moveTo(0, G.H);
    for (let x = 0; x <= G.W + 10; x += 10) ctx.lineTo(x, base + Math.sin((x + off) * freq) * amp + Math.sin((x + off) * freq * 2.3) * amp * 0.4);
    ctx.lineTo(G.W, G.H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }

  // =====================================================================
  // TITLE
  // =====================================================================
  const T = G.Title = {};
  T.enter = function () {
    T.ui = new G.UI(); T.scroll = 0; T.parts = new G.Particles(); T.gearHintT = 0;
    T.play = T.ui.add({ x: 0, y: 0, r: 92, pulse: true, draw: (c, b) => { G.circ(c, b.x, b.y + 6, b.r, '#2f9e2f'); G.circ(c, b.x, b.y, b.r, '#4cc93f'); G.Art.icon(c, 'play', b.x + 8, b.y, 110); },
      onTap: () => {
        G.goFullscreen();
        const nm = G.childName();
        if (nm && !G.greetedSession) {
          G.greetedSession = true;
          G.say('Hello ' + nm + '! Let\'s go driving! Where shall we explore today?', { priority: 2 });
        } else {
          G.say('Let\'s go' + G.commaName() + '! Where shall we drive today?', { priority: 2 });
        }
        G.setScene(G.MapScene);
      } });
    T.garage = T.ui.add({ x: 0, y: 0, r: 58, draw: (c, b) => { G.circ(c, b.x, b.y + 5, b.r, '#d9700f'); G.circ(c, b.x, b.y, b.r, '#ff8c1a'); G.Art.icon(c, 'wrench', b.x, b.y, 64, { bg: '#ff8c1a' }); },
      onTap: () => { G.goFullscreen(); G.setScene(G.Garage); } });
    T.gear = T.ui.add({ x: 0, y: 0, r: 32, hold: 1.4,
      draw: (c, b) => { G.circ(c, b.x, b.y, b.r, 'rgba(255,255,255,0.34)'); G.Art.icon(c, 'gear', b.x, b.y, 42, { bg: '#8a6fc0' }); },
      onUp: () => { if (T.gear.holdT > 0 && T.gear.holdT < 1.35) T.gearHintT = 2.4; },
      onTap: () => { T.gearHintT = 0; G.openParent(); } });
    T.nameBtn = T.ui.add({ x: 20, y: 20, w: 230, h: 56,
      draw: (c, b) => {
        const nm = G.childName();
        G.fillRR(c, b.x, b.y, b.w, b.h, 28, 'rgba(255,255,255,0.32)');
        G.circ(c, b.x + 28, b.y + 28, 22, 'rgba(255,255,255,0.85)');
        G.Art.kidHead(c, b.x + 28, b.y + 30, 15, G.PLAYER_LOOK, {});
        G.txt(c, nm ? ('Hi, ' + nm + '!') : 'Add your name!', b.x + 62, b.y + 29, 21, '#ffffff', { align: 'left', stroke: 'rgba(60,30,90,0.35)', lw: 4 });
      },
      onTap: () => G.openWelcome() });
    T.layout();
  };
  T.layout = function () {
    if (!T.play) return;
    T.play.x = G.W - 190; T.play.y = G.H - 190;
    T.garage.x = G.W - 390; T.garage.y = G.H - 120;
    T.gear.x = G.W - 46; T.gear.y = 46;
  };
  T.update = function (dt) { T.ui.update(dt); T.scroll += dt * 220; T.parts.update(dt); T.gearHintT = Math.max(0, (T.gearHintT || 0) - dt); };
  T.draw = function (ctx) {
    sky(ctx, '#7b5cd6', '#ffb36b');
    stars(ctx, 30, 5);
    G.circ(ctx, G.W * 0.78, 230, 70, '#ffe27a');
    hills(ctx, 430, 40, '#f08a5d', T.scroll * 0.1, 0.006);
    hills(ctx, 480, 30, '#e46b4a', T.scroll * 0.25, 0.009);
    ctx.fillStyle = '#f2b45a'; ctx.fillRect(0, 560, G.W, G.H - 560);
    ctx.fillStyle = '#d9963e'; for (let x = -((T.scroll) % 80); x < G.W; x += 80) ctx.fillRect(x, 620, 40, 6);
    // the player's vehicle driving
    const vid = G.save.vehicle;
    const st = { color: G.vehicleColour(vid), skin: G.vehicleSkin(vid), tyre: G.save.tyre, size: G.save.size, wheelA: T.scroll / 22, look: G.PLAYER_LOOK, helmet: G.VEHICLES[vid].helmet, helmetColor: '#ffd23f', belt: true, passengers: [], bounce: Math.sin(G.time * 12) * 1.5 };
    T.vx = G.W * 0.33 + Math.sin(G.time * 0.7) * 50; T.vy = 610;
    G.drawVehicle(ctx, vid, T.vx, T.vy, st, 1.35);
    // title
    const bob = Math.sin(G.time * 2) * 6;
    G.txt(ctx, 'VROOM VROOM', G.W / 2, 110 + bob + 6, 92, 'rgba(70,30,110,0.35)');
    G.txt(ctx, 'VROOM VROOM', G.W / 2, 110 + bob, 92, '#ffffff');
    G.txt(ctx, 'EXPLORER', G.W / 2, 190 + bob, 54, '#ffd23f', { stroke: 'rgba(70,30,110,0.35)', lw: 8 });
    const name = G.childName();
    if (name) G.txt(ctx, name + '\'s Adventure!', G.W / 2, 250, 32, '#fff', { stroke: 'rgba(70,30,110,0.3)', lw: 5 });
    T.ui.draw(ctx);
    if (T.gearHintT > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, T.gearHintT);
      G.fillRR(ctx, G.W - 275, 86, 255, 42, 21, 'rgba(40,25,75,0.82)');
      G.txt(ctx, 'Hold gear for Grown-ups', G.W - 147, 107, 18, '#fff');
      ctx.restore();
    }
    T.parts.draw(ctx);
  };
  T.down = function (p) {
    if (T.ui.down(p)) return;
    if (Math.abs(p.x - T.vx) < 150 && Math.abs(p.y - (T.vy - 60)) < 90) {
      G.audio.honk(G.save.horn);
      T.parts.add({ shape: 'text', text: 'BEEP!', x: T.vx + 120, y: T.vy - 150, vy: -80, g: 0, life: 1, size: 40, color: '#ffd23f', stroke: '#e63946' });
    }
  };
  T.up = function (p) { T.ui.up(p); };

  // =====================================================================
  // MAP (Interactive 3D Spinnable Adventure Globe — Land -> Sea -> Sky -> Space!)
  // =====================================================================
  const M = G.MapScene = {};
  const SCENE_COL = {
    town: '#ff9f68', farm: '#9ed66a', forest: '#3fa66a', mud: '#a0703a',
    dirttrack: '#ffb347', bmx: '#4dd0e1', monsterhills: '#e76f51', snow: '#d9f0ff',
    jurassic: '#48b868', safari: '#f4a836', site: '#ffc93c', beach: '#ffe094',
    river: '#48cae4', undersea: '#1d6fa5', sky: '#7fd1ff', space: '#3f2a8c'
  };
  // 14 Earth surface destinations evenly around the 360° globe + Sky Clouds & Outer Space floating ABOVE!
  const GLOBE_COORDS = [
    { lat:  0.14, lon: 0.00 }, // 0 town
    { lat: -0.22, lon: 0.45 }, // 1 farm
    { lat:  0.20, lon: 0.90 }, // 2 forest
    { lat: -0.22, lon: 1.35 }, // 3 mud
    { lat:  0.18, lon: 1.80 }, // 4 dirttrack
    { lat: -0.24, lon: 2.25 }, // 5 bmx
    { lat:  0.14, lon: 2.70 }, // 6 monsterhills
    { lat:  0.46, lon: 3.15 }, // 7 snow (Arctic headland!)
    { lat: -0.16, lon: 3.60 }, // 8 jurassic
    { lat:  0.22, lon: 4.05 }, // 9 safari
    { lat: -0.22, lon: 4.50 }, // 10 site
    { lat:  0.14, lon: 4.95 }, // 11 beach
    { lat: -0.20, lon: 5.40 }, // 12 river (Boat Bay)
    { lat:  0.16, lon: 5.84 }, // 13 undersea
    { above: 'sky' },          // 14 sky (Floating in the clouds above the globe!)
    { above: 'space' }         // 15 space (Floating in outer space above the globe!)
  ];
  // Cartoon continents & biome patches wrapping around the planet
  const CONTINENTS = [
    // Green Countryside & Forest continent (Town, Farm, Forest)
    { lat: 0.02, lon: 0.45, rLat: 0.50, rLon: 0.72, col: '#6fd05c', shore: '#f4d993', wob: 0.14, ph: 1.1 },
    // Mud & Canyon Dunes continent (Mud, Dirt Track, BMX, Monster Hills)
    { lat: -0.02, lon: 2.00, rLat: 0.52, rLon: 0.85, col: '#d89b56', shore: '#f2ce85', wob: 0.16, ph: 2.3 },
    { lat: 0.14, lon: 2.42, rLat: 0.28, rLon: 0.44, col: '#e37b4b', shore: null, wob: 0.12, ph: 4.1 },
    { lat: -0.20, lon: 1.36, rLat: 0.22, rLon: 0.30, col: '#9b7346', shore: null, wob: 0.10, ph: 0.7 },
    // Emerald Jungle, Golden Safari, Building Site & Sandy Beach continent
    { lat: 0.02, lon: 4.26, rLat: 0.50, rLon: 0.88, col: '#58be64', shore: '#f7df99', wob: 0.15, ph: 3.4 },
    { lat: 0.16, lon: 4.12, rLat: 0.28, rLon: 0.42, col: '#f2b84b', shore: null, wob: 0.12, ph: 5.2 },
    { lat: -0.16, lon: 3.60, rLat: 0.26, rLon: 0.36, col: '#389e56', shore: null, wob: 0.12, ph: 2.9 },
    // Snowy Arctic Cap (North Pole + Snow biome peninsula)
    { lat: 0.92, lon: 3.15, rLat: 0.42, rLon: 1.60, col: '#edf8ff', shore: '#c9e8ff', wob: 0.08, ph: 1.5 },
    { lat: 0.54, lon: 3.15, rLat: 0.26, rLon: 0.44, col: '#edf8ff', shore: '#c9e8ff', wob: 0.12, ph: 0.4 },
    // Snowy South Pole ice shelf
    { lat: -1.15, lon: 1.0, rLat: 0.32, rLon: 2.20, col: '#e4f5ff', shore: null, wob: 0.06, ph: 2.0 },
    // Deep ocean lagoon under Boat Bay & Under the Sea
    { lat: 0.00, lon: 5.62, rLat: 0.42, rLon: 0.52, col: 'rgba(10,64,132,0.34)', shore: null, wob: 0.10, ph: 4.7 }
  ];

  function wrapAngle(a) {
    a = a % (Math.PI * 2);
    return a < 0 ? a + Math.PI * 2 : a;
  }
  function shortestAngleDiff(from, to) {
    let d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  M.proj = function (lat, lon, alt) {
    const dLon = lon - M.rotLon;
    const r = M.R * (alt || 1);
    const cl = Math.cos(lat);
    const x3 = cl * Math.sin(dLon);
    const y0 = Math.sin(lat);
    const z0 = cl * Math.cos(dLon);
    const ct = Math.cos(M.rotLat), st = Math.sin(M.rotLat);
    const y3 = y0 * ct - z0 * st;
    const z3 = y0 * st + z0 * ct;
    return { x: M.cx + x3 * r, y: M.cy - y3 * r, z: z3, x3, y3 };
  };
  M.nodePos = function (n) {
    if (n.above === 'sky') {
      return { x: M.cx - M.R * 0.88, y: 152 + Math.sin(G.time * 1.8) * 5, z: 1.0, fixed: true };
    }
    if (n.above === 'space') {
      return { x: M.cx + M.R * 0.88, y: 152 + Math.sin(G.time * 1.6 + 1.4) * 5, z: 1.0, fixed: true };
    }
    return M.proj(n.lat, n.lon, 1);
  };
  M.setRot = function (lon, lat) {
    M.rotLon = wrapAngle(lon);
    M.rotLat = G.clamp(lat || 0, -0.45, 0.45);
    M.velLon = 0; M.velLat = 0;
  };

  M.enter = function () {
    M.ui = new G.UI(); M.going = null; M.parts = new G.Particles();
    M.drag = null; M.velLon = 0; M.velLat = 0; M.spinDir = 0; M.touched = false;
    M.ui.add({ x: 54, y: 50, r: 36, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#9b5de5'); G.Art.icon(c, 'back', b.x - 2, b.y, 40); }, onTap: () => G.setScene(G.Title) });
    M.garageBtn = M.ui.add({ x: 0, y: 0, r: 54, draw: (c, b) => { G.circ(c, b.x, b.y + 4, b.r, '#c9650b'); G.circ(c, b.x, b.y, b.r, '#ff8c1a'); G.Art.icon(c, 'wrench', b.x, b.y, 58, { bg: '#ff8c1a' }); }, onTap: () => G.setScene(G.Garage) });
    // Big kid-friendly left/right globe spin paddles
    M.spinL = M.ui.add({ x: 0, y: 0, r: 44,
      draw: (c, b) => {
        G.circ(c, b.x, b.y + 4, b.r, 'rgba(35,18,82,0.5)');
        G.circ(c, b.x, b.y, b.r, b.pressed ? '#ffd23f' : 'rgba(255,255,255,0.24)', 'rgba(255,255,255,0.85)', 4);
        G.poly(c, [b.x - 16, b.y, b.x + 11, b.y - 17, b.x + 11, b.y + 17], b.pressed ? '#5a3fa0' : '#fff');
      },
      onDown: () => { M.touched = true; M.spinDir = -1; G.audio.click(); },
      onUp: () => { if (M.spinDir === -1) { M.spinDir = 0; M.velLon = -1.15; } }
    });
    M.spinR = M.ui.add({ x: 0, y: 0, r: 44,
      draw: (c, b) => {
        G.circ(c, b.x, b.y + 4, b.r, 'rgba(35,18,82,0.5)');
        G.circ(c, b.x, b.y, b.r, b.pressed ? '#ffd23f' : 'rgba(255,255,255,0.24)', 'rgba(255,255,255,0.85)', 4);
        G.poly(c, [b.x + 16, b.y, b.x - 11, b.y - 17, b.x - 11, b.y + 17], b.pressed ? '#5a3fa0' : '#fff');
      },
      onDown: () => { M.touched = true; M.spinDir = 1; G.audio.click(); },
      onUp: () => { if (M.spinDir === 1) { M.spinDir = 0; M.velLon = 1.15; } }
    });
    M.layout();
    const i = Math.max(0, G.SCENES.findIndex((s) => s.id === G.save.lastScene));
    M.activeNode = M.nodes[i] || M.nodes[0];
    if (M.activeNode.above) {
      M.rotLon = 0.2;
      M.rotLat = 0.05;
    } else {
      M.rotLon = wrapAngle(M.activeNode.lon);
      M.rotLat = G.clamp(M.activeNode.lat * 0.45, -0.32, 0.32);
    }
  };
  M.layout = function () {
    if (!M.ui) return;
    M.cx = G.W / 2;
    M.cy = G.H * 0.59;
    M.R = Math.min(G.W * 0.25, G.H * 0.345);
    M.nodeR = Math.min(42, M.R * 0.17);
    M.garageBtn.x = 76; M.garageBtn.y = G.H - 76;
    const padX = Math.max(76, M.cx - M.R - 94);
    M.spinL.x = padX; M.spinL.y = M.cy;
    M.spinR.x = G.W - padX; M.spinR.y = M.cy;
    M.nodes = G.SCENES.map((s, i) => {
      const c = GLOBE_COORDS[i % GLOBE_COORDS.length];
      return { s, idx: i, lat: c.lat || 0, lon: c.lon || 0, above: c.above || null };
    });
    if (M.activeNode) M.activeNode = M.nodes[M.activeNode.idx] || M.nodes[0];
  };
  M.update = function (dt) {
    M.ui.update(dt); M.parts.update(dt);
    if (M.going) {
      M.going.t += dt;
      const e = G.easeInOut(Math.min(1, M.going.t / 0.68));
      if (!M.going.node.above) {
        M.rotLon = wrapAngle(M.going.lon0 + M.going.dLon * e);
        M.rotLat = G.lerp(M.going.lat0, M.going.lat1, e);
      }
      if (e > 0.25) M.activeNode = M.going.node;
      if (M.going.t > 0.95) G.setScene(G.Play, M.going.node.s.id);
      return;
    }
    // Hold-to-spin paddles & PC arrow keys
    let keyLon = M.spinDir * 1.85;
    let keyLat = 0;
    if (G.keys) {
      if (G.keys.ArrowRight) { keyLon += 1.85; M.touched = true; }
      if (G.keys.ArrowLeft)  { keyLon -= 1.85; M.touched = true; }
      if (G.keys.ArrowUp)    { keyLat += 1.15; M.touched = true; }
      if (G.keys.ArrowDown)  { keyLat -= 1.15; M.touched = true; }
    }
    if (keyLon !== 0 || keyLat !== 0) {
      M.rotLon = wrapAngle(M.rotLon + keyLon * dt);
      M.rotLat = G.clamp(M.rotLat + keyLat * dt, -0.45, 0.45);
      M.velLon = keyLon * 0.4;
      M.velLat = keyLat * 0.3;
    } else if (!M.drag) {
      // Smooth flick inertia
      M.rotLon = wrapAngle(M.rotLon + M.velLon * dt);
      M.rotLat = G.clamp(M.rotLat + M.velLat * dt, -0.45, 0.45);
      const damp = Math.exp(-dt * 4.2);
      M.velLon *= damp;
      M.velLat *= damp;
      if (Math.abs(M.velLon) < 0.005) M.velLon = 0;
      if (Math.abs(M.velLat) < 0.005) M.velLat = 0;
    }
  };
  function sceneIcon(ctx, id, x, y, r) {
    ctx.save(); ctx.translate(x, y); const s = r / 68; ctx.scale(s, s);
    switch (id) {
      case 'town':
        G.fillRR(ctx, -34, -10, 34, 40, 3, '#ffd6a5'); G.poly(ctx, [-40, -10, -17, -34, 6, -10], '#d1495b');
        G.fillRR(ctx, 4, -24, 30, 54, 3, '#9bf6ff'); G.poly(ctx, [0, -24, 19, -44, 38, -24], '#3d5a80');
        G.fillRR(ctx, -24, 8, 12, 22, 2, '#8a5a2b'); G.fillRR(ctx, 12, -12, 12, 10, 2, '#fff');
        break;
      case 'farm':
        G.fillRR(ctx, -32, -14, 64, 46, 3, '#c0392b'); G.poly(ctx, [-38, -14, -16, -40, 16, -40, 38, -14], '#7a2a20');
        G.fillRR(ctx, -12, 6, 24, 26, 2, '#fff'); G.line(ctx, -12, 6, 12, 32, '#c0392b', 3); G.line(ctx, 12, 6, -12, 32, '#c0392b', 3);
        break;
      case 'forest':
        for (const [px, sc] of [[-22, 0.8], [18, 1]]) for (let i = 0; i < 3; i++) { const w = (30 - i * 8) * sc, yy = 30 - i * 22 * sc; G.poly(ctx, [px - w, yy, px, yy - 34 * sc, px + w, yy], i % 2 ? '#2e7d4f' : '#3a9a5e'); }
        break;
      case 'mud':
        G.Art.icon(ctx, 'mud', 0, 6, 90);
        G.Art.wheel(ctx, 16, -14, 18, 'mud', 0);
        break;
      case 'dirttrack':
        G.poly(ctx, [-38, 26, 28, -16, 28, 26], '#ff6b1a');
        G.poly(ctx, [-10, 16, 12, 2, -10, -4], '#ffd23f');
        G.line(ctx, 26, -16, 26, -44, '#333', 4);
        G.poly(ctx, [26, -44, 46, -36, 26, -28], '#4cc93f');
        break;
      case 'bmx':
        G.poly(ctx, [-42, 24, -10, -14, 24, 24], '#d4b97e');
        G.Art.wheel(ctx, -14, 4, 14, 'road', 0); G.Art.wheel(ctx, 20, -2, 14, 'road', 0);
        G.line(ctx, -14, 4, 2, -16, '#17bebb', 5); G.line(ctx, 2, -16, 20, -2, '#17bebb', 5);
        break;
      case 'monsterhills':
        G.poly(ctx, [-40, 26, -26, -28, 14, -22, 30, 26], '#c45d3c');
        G.Art.wheel(ctx, 14, 10, 24, 'mud', 0);
        break;
      case 'jurassic':
        ctx.save(); ctx.translate(-6, 30); ctx.scale(0.68, 0.68); G.Art.animal(ctx, 'brachio', 0, 0, 1, 0, 1, false); ctx.restore();
        break;
      case 'safari':
        ctx.save(); ctx.translate(-6, 34); ctx.scale(0.62, 0.62); G.Art.animal(ctx, 'giraffe', 0, 0, 1, 0, 1, false); ctx.restore();
        break;
      case 'sky':
        G.circ(ctx, -18, 16, 18, '#fff'); G.circ(ctx, 14, 18, 16, '#fff'); G.circ(ctx, 0, 10, 20, '#fff');
        G.Art.icon(ctx, 'plane', 2, -10, 56, { color: '#e63946' });
        break;
      case 'space':
        G.circ(ctx, -20, -18, 14, '#f4a261'); G.ell(ctx, -20, -18, 24, 5, null, '#ffe082', 3, -0.3);
        G.fillRR(ctx, -10, -22, 26, 44, 12, '#fff');
        G.poly(ctx, [-10, -22, 3, -44, 16, -22], '#e63946');
        G.circ(ctx, 3, -4, 7, '#6cf4ff');
        G.poly(ctx, [-4, 22, 3, 38, 10, 22], '#ff8c1a');
        break;
      case 'snow':
        G.circ(ctx, 0, 14, 24, '#fff'); G.circ(ctx, 0, -18, 16, '#fff');
        G.circ(ctx, -5, -21, 2.5, '#333'); G.circ(ctx, 5, -21, 2.5, '#333'); G.poly(ctx, [0, -17, 12, -15, 0, -13], '#ff8c1a');
        G.fillRR(ctx, -14, -38, 28, 6, 2, '#333'); G.fillRR(ctx, -9, -54, 18, 18, 2, '#333'); G.fillRR(ctx, -16, -4, 32, 6, 3, '#e63946');
        break;
      case 'beach':
        G.ell(ctx, 0, 28, 40, 10, '#f2d28b');
        G.line(ctx, -4, 28, 6, -24, '#a0703a', 6);
        for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(6, -24); ctx.rotate(-2.6 + k * 0.7); G.ell(ctx, 22, 0, 24, 7, '#3fa34d'); ctx.restore(); }
        G.circ(ctx, 26, 18, 10, '#ff6b6b');
        break;
      case 'site':
        G.OBST.cone.draw(ctx);
        ctx.translate(26, 28); ctx.scale(0.6, 0.6); G.OBST.roadworks.draw(ctx);
        break;
      case 'river':
        G.Art.icon(ctx, 'boat', 0, 4, 88, { color: '#e63946' });
        break;
      case 'undersea':
        G.fillRR(ctx, -34, -10, 68, 32, 16, '#ffc914');
        G.fillRR(ctx, -10, -24, 22, 16, 6, '#ffc914');
        G.line(ctx, 0, -24, 0, -36, '#e09f10', 5);
        G.line(ctx, 0, -36, 10, -36, '#e09f10', 5);
        G.circ(ctx, -14, 6, 7, '#bfefff'); G.circ(ctx, 12, 6, 8, '#bfefff');
        G.circ(ctx, 24, -26, 5, 'rgba(255,255,255,0.8)');
        break;
    }
    ctx.restore();
  }
  function drawContinent(ctx, c) {
    const N = 22, pts = [];
    let frontCount = 0;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const w = 1 + Math.sin(a * 3 + c.ph) * c.wob + Math.cos(a * 2 - c.ph) * (c.wob * 0.65);
      const lat = G.clamp(c.lat + Math.sin(a) * c.rLat * w, -1.48, 1.48);
      const lon = c.lon + Math.cos(a) * c.rLon * w;
      const p = M.proj(lat, lon, 1);
      if (p.z > 0.01) frontCount++;
      let x = p.x, y = p.y;
      // Gently hug the sphere horizon for vertices wrapping around the back edge
      if (p.z < 0) {
        const len = Math.hypot(p.x3, p.y3) || 1;
        x = M.cx + (p.x3 / len) * (M.R + 4);
        y = M.cy - (p.y3 / len) * (M.R + 4);
      }
      pts.push([x, y]);
    }
    if (frontCount < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1], cur = pts[i];
      ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2);
    }
    ctx.closePath();
    if (c.shore) { ctx.strokeStyle = c.shore; ctx.lineWidth = 14; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.fillStyle = c.col; ctx.fill();
  }
  function drawArcSeg(ctx, a, b, style, frontOnly) {
    const steps = 10;
    const dLon = shortestAngleDiff(a.lon, b.lon);
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const lat = G.lerp(a.lat, b.lat, t);
      const lon = a.lon + dLon * t;
      const alt = G.lerp(a.alt || 1, b.alt || 1, t);
      pts.push(M.proj(lat, lon, alt));
    }
    // Draw connected sub-runs that are visible on the desired hemisphere
    let run = [];
    const flush = () => {
      if (run.length < 2) { run = []; return; }
      ctx.beginPath();
      ctx.moveTo(run[0].x, run[0].y);
      for (let k = 1; k < run.length; k++) ctx.lineTo(run[k].x, run[k].y);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (style === 'road') {
        ctx.strokeStyle = '#7a6654'; ctx.lineWidth = 16; ctx.stroke();
        ctx.strokeStyle = '#a6927b'; ctx.lineWidth = 11; ctx.stroke();
        ctx.setLineDash([8, 8]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      } else if (style === 'sea') {
        ctx.strokeStyle = 'rgba(10,74,136,0.55)'; ctx.lineWidth = 15; ctx.stroke();
        ctx.strokeStyle = '#4ad0f5'; ctx.lineWidth = 10; ctx.stroke();
        ctx.setLineDash([7, 9]); ctx.lineDashOffset = -G.time * 24;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.setLineDash([]); ctx.lineDashOffset = 0;
      } else {
        ctx.setLineDash([9, 11]); ctx.lineDashOffset = -G.time * 28;
        ctx.strokeStyle = frontOnly ? '#ffe680' : 'rgba(255,230,128,0.4)';
        ctx.lineWidth = frontOnly ? 5 : 4; ctx.stroke();
        ctx.setLineDash([]); ctx.lineDashOffset = 0;
      }
      run = [];
    };
    for (const p of pts) {
      const ok = frontOnly ? (p.z > -0.02) : (p.z <= 0.02);
      if (ok) run.push(p);
      else flush();
    }
    flush();
  }
  function drawPin(ctx, item) {
    const n = item.n, p = item.p;
    const isAbove = !!n.above;
    const zNorm = isAbove ? 1.0 : G.clamp(p.z, 0, 1);
    const alpha = isAbove ? 1.0 : G.clamp((p.z - 0.09) * 5.2, 0, 1);
    if (alpha <= 0.02) return;
    const sc = isAbove ? 1.04 : (0.56 + 0.52 * zNorm);
    const r = M.nodeR * sc;
    const done = G.save.done[n.s.id];
    const isActive = M.activeNode && M.activeNode.idx === n.idx;
    const pul = (M.going && M.going.node === n) ? (1 + Math.sin(G.time * 12) * 0.08) : (isActive ? (1 + Math.sin(G.time * 4) * 0.035) : 1);

    ctx.save();
    ctx.globalAlpha = alpha;
    // Soft glowing cloud bed under Sky Clouds, and twinkling star ring behind Outer Space
    if (n.above === 'sky') {
      G.circ(ctx, p.x - r * 0.72, p.y + r * 0.44, r * 0.46, 'rgba(255,255,255,0.65)');
      G.circ(ctx, p.x + r * 0.72, p.y + r * 0.42, r * 0.42, 'rgba(255,255,255,0.65)');
      G.circ(ctx, p.x, p.y + r * 0.52, r * 0.48, 'rgba(255,255,255,0.72)');
    } else if (n.above === 'space') {
      G.ell(ctx, p.x, p.y, r * 1.48, r * 0.42, null, 'rgba(255,230,128,0.45)', 3.5, -0.26);
      for (let k = 0; k < 3; k++) {
        const a = G.time * 1.2 + k * 2.1;
        const ox = p.x + Math.cos(a) * r * 1.38, oy = p.y + Math.sin(a) * r * 0.58;
        G.starPath(ctx, ox, oy, 7, 3, 4); ctx.fillStyle = '#ffe89c'; ctx.fill();
      }
    }
    ctx.translate(p.x, p.y);
    ctx.scale(pul, pul);
    G.circ(ctx, 0, 5 * sc, r, 'rgba(10,12,42,0.32)');
    G.circ(ctx, 0, 0, r + (isActive ? 4 : 0), isActive ? '#ffd23f' : '#ffffff');
    G.circ(ctx, 0, 0, r - 4 * sc, SCENE_COL[n.s.id] || '#ff9f68');
    sceneIcon(ctx, n.s.id, 0, 0, r * 0.88);
    if (done) G.Art.star(ctx, r * 0.76, -r * 0.76, 15 * sc);
    ctx.restore();

    // Name pill (crisp & readable for front pins and floating above pins)
    if (isAbove || p.z > 0.16) {
      ctx.save();
      ctx.globalAlpha = isAbove ? 1 : G.clamp((p.z - 0.16) * 4.5, 0, 1);
      const nm = n.s.name.toUpperCase();
      const fSize = Math.max(11, Math.round((nm.length > 10 ? 13 : 15) * sc));
      const pillH = Math.round(24 * sc);
      const pillW = Math.max(Math.round(82 * sc), Math.round((nm.length * fSize * 0.66) + 22 * sc));
      G.fillRR(ctx, p.x - pillW / 2, p.y + r + 5, pillW, pillH, pillH / 2, 'rgba(28,16,68,0.84)', isActive ? '#ffd23f' : 'rgba(255,255,255,0.4)', isActive ? 2.5 : 1.5);
      G.txt(ctx, nm, p.x, p.y + r + 5 + pillH / 2 + 1, fSize, '#ffffff');
      ctx.restore();
    }
  }
  M.draw = function (ctx) {
    // 1. Starry outer-space twilight backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, G.H);
    bg.addColorStop(0, '#0c072a');
    bg.addColorStop(0.5, '#1b1452');
    bg.addColorStop(1, '#12245e');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, G.W, G.H);
    // Twinkling starfield across whole sky
    const sr = G.rng(17);
    for (let i = 0; i < 64; i++) {
      const x = sr() * G.W, y = sr() * G.H, s = 1.6 + sr() * 3.2;
      const tw = 0.4 + Math.sin(G.time * 2.2 + i * 1.7) * 0.6;
      ctx.globalAlpha = 0.35 + tw * 0.55;
      G.starPath(ctx, x, y, s * 1.5, s * 0.55, 4); ctx.fillStyle = i % 5 === 0 ? '#ffe89c' : '#fff'; ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Cute crescent moon (upper-left) & ringed cartoon Saturn (upper-right)
    const mx = G.W * 0.13, my = 164;
    G.circ(ctx, mx, my, 34, '#fff0a6');
    G.circ(ctx, mx + 13, my - 7, 30, '#130c3b');
    const sx = G.W * 0.87, sy = 172;
    G.ell(ctx, sx, sy, 52, 12, null, '#ffd27d', 6, -0.25);
    G.circ(ctx, sx, sy, 26, '#f4a261');
    G.ell(ctx, sx - 6, sy - 6, 11, 5, 'rgba(255,255,255,0.28)', null, 0, -0.3);

    // 2. Soft atmospheric halo around Earth
    const halo = ctx.createRadialGradient(M.cx, M.cy, M.R * 0.90, M.cx, M.cy, M.R * 1.26);
    halo.addColorStop(0, 'rgba(105,215,255,0.42)');
    halo.addColorStop(0.55, 'rgba(70,175,255,0.16)');
    halo.addColorStop(1, 'rgba(70,175,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(M.cx, M.cy, M.R * 1.26, 0, Math.PI * 2); ctx.fill();

    // Project all 16 nodes once this frame (14 surface + 2 floating above)
    const projected = M.nodes.map((n) => ({ n, p: M.nodePos(n) }));

    // 3. The 3D Cartoon Planet Earth Sphere (clipped)
    ctx.save();
    ctx.beginPath(); ctx.arc(M.cx, M.cy, M.R, 0, Math.PI * 2); ctx.clip();
    // Sparkling ocean radial gradient
    const og = ctx.createRadialGradient(M.cx - M.R * 0.34, M.cy - M.R * 0.34, M.R * 0.08, M.cx, M.cy, M.R * 1.08);
    og.addColorStop(0, '#62dcff');
    og.addColorStop(0.52, '#299de8');
    og.addColorStop(1, '#125ba0');
    ctx.fillStyle = og; ctx.fillRect(M.cx - M.R, M.cy - M.R, M.R * 2, M.R * 2);

    // Subtle rotating lat/lon globe lines so the spin feels super tactile
    ctx.strokeStyle = 'rgba(255,255,255,0.11)'; ctx.lineWidth = 2;
    for (let lat = -0.8; lat <= 0.81; lat += 0.4) {
      ctx.beginPath(); let pen = false;
      for (let k = 0; k <= 36; k++) {
        const p = M.proj(lat, (k / 36) * Math.PI * 2, 1);
        if (p.z > 0) { if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y); }
        else pen = false;
      }
      ctx.stroke();
    }
    for (let li = 0; li < 8; li++) {
      const lon = (li / 8) * Math.PI * 2;
      ctx.beginPath(); let pen = false;
      for (let k = -12; k <= 12; k++) {
        const p = M.proj((k / 12) * 1.45, lon, 1);
        if (p.z > 0) { if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y); }
        else pen = false;
      }
      ctx.stroke();
    }

    // Rotating biome continents
    for (const c of CONTINENTS) drawContinent(ctx, c);

    // Cute white wave sparkles in the Boat Bay / Undersea ocean
    for (let wi = 0; wi < 6; wi++) {
      const wp = M.proj(-0.28 + (wi % 3) * 0.24, 5.28 + Math.floor(wi / 3) * 0.54 + Math.sin(G.time + wi) * 0.02, 1);
      if (wp.z > 0.15) G.line(ctx, wp.x - 10, wp.y, wp.x + 10, wp.y, 'rgba(255,255,255,0.45)', 3);
    }

    // Soft floating cartoon clouds drifting around the globe atmosphere
    for (let ci = 0; ci < 7; ci++) {
      const cp = M.proj(-0.45 + (ci % 4) * 0.32, wrapAngle(ci * 0.92 + G.time * 0.05), 1.0);
      if (cp.z > 0.15) {
        const cs = 0.5 + 0.5 * cp.z;
        ctx.globalAlpha = 0.35 * cp.z;
        G.circ(ctx, cp.x - 10 * cs, cp.y, 12 * cs, '#fff');
        G.circ(ctx, cp.x + 8 * cs, cp.y - 2 * cs, 10 * cs, '#fff');
        G.circ(ctx, cp.x, cp.y - 5 * cs, 11 * cs, '#fff');
        ctx.globalAlpha = 1;
      }
    }

    // 3D sphere shading: sunny top-left gloss & soft twilight bottom-right shadow
    const sh = ctx.createRadialGradient(M.cx - M.R * 0.36, M.cy - M.R * 0.36, M.R * 0.18, M.cx, M.cy, M.R * 1.04);
    sh.addColorStop(0, 'rgba(255,255,255,0.22)');
    sh.addColorStop(0.55, 'rgba(255,255,255,0)');
    sh.addColorStop(0.84, 'rgba(12,18,64,0.18)');
    sh.addColorStop(1, 'rgba(10,12,48,0.44)');
    ctx.fillStyle = sh; ctx.fillRect(M.cx - M.R, M.cy - M.R, M.R * 2, M.R * 2);
    ctx.restore();

    // Glowing planet rim stroke
    G.circ(ctx, M.cx, M.cy, M.R, null, 'rgba(175,236,255,0.62)', 4.5);

    // 4. Front-hemisphere surface connecting paths (Land Road 0..11 -> Sea Waterway 11..13)
    for (let i = 0; i < 13; i++) {
      const style = i < 11 ? 'road' : 'sea';
      drawArcSeg(ctx, M.nodes[i], M.nodes[i + 1], style, true);
    }

    // 5. Golden starry flight arc arching above Earth between Sky Clouds & Outer Space!
    const skyP = projected[14].p, spcP = projected[15].p;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([10, 12]); ctx.lineDashOffset = -G.time * 28;
    ctx.strokeStyle = '#ffe680'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(skyP.x, skyP.y);
    ctx.quadraticCurveTo(M.cx, 108, spcP.x, spcP.y);
    ctx.stroke();
    // Subtle ascent/descent connectors when Under the Sea or Town faces front
    const seaP = projected[13].p, townP = projected[0].p;
    if (seaP.z > 0.12) {
      ctx.globalAlpha = G.clamp((seaP.z - 0.12) * 2.5, 0, 0.72);
      ctx.beginPath();
      ctx.moveTo(seaP.x, seaP.y);
      ctx.quadraticCurveTo(skyP.x - 45, (seaP.y + skyP.y) * 0.5, skyP.x, skyP.y);
      ctx.stroke();
    }
    if (townP.z > 0.12) {
      ctx.globalAlpha = G.clamp((townP.z - 0.12) * 2.5, 0, 0.72);
      ctx.beginPath();
      ctx.moveTo(spcP.x, spcP.y);
      ctx.quadraticCurveTo(spcP.x + 35, (spcP.y + townP.y) * 0.5, townP.x, townP.y);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Front-hemisphere surface pins + always-visible Sky Clouds & Outer Space above the globe!
    M.frontPins = projected
      .filter((it) => it.n.above || it.p.z > 0.09)
      .sort((a, b) => (a.n.above ? 2 : a.p.z) - (b.n.above ? 2 : b.p.z));
    for (const it of M.frontPins) drawPin(ctx, it);

    // 7. Player's current vehicle riding on top of the active node
    const an = M.activeNode || M.nodes[0];
    const ap = M.nodePos(an);
    if (an.above || ap.z > 0.08) {
      const vid = G.Play && G.Play.pickVehicleForScene ? G.Play.pickVehicleForScene(an.s) : G.save.vehicle;
      const sc = an.above ? 1.04 : (0.56 + 0.52 * G.clamp(ap.z, 0, 1));
      const r = M.nodeR * sc;
      const bounce = Math.sin(G.time * 6) * 3;
      ctx.save();
      ctx.globalAlpha = an.above ? 1 : G.clamp((ap.z - 0.08) * 5, 0, 1);
      G.drawVehicle(ctx, vid, ap.x, ap.y - r + 10 * sc + bounce, {
        color: G.vehicleColour(vid), skin: G.vehicleSkin(vid), tyre: G.save.tyre, size: G.save.size, wheelA: G.time * 3,
        look: G.PLAYER_LOOK, helmet: G.VEHICLES[vid].helmet, helmetColor: '#ffd23f', passengers: []
      }, 0.36 * sc);
      ctx.restore();
    }

    // 8. Title, subtle Spin hint, Coin Pill & UI Controls
    G.txt(ctx, 'WHERE TO?', G.W / 2, 34, 38, '#fff', { stroke: 'rgba(15,10,45,0.65)', lw: 7 });
    const hintAlpha = M.touched ? 0.55 : (0.75 + Math.sin(G.time * 4) * 0.25);
    ctx.save(); ctx.globalAlpha = hintAlpha;
    G.txt(ctx, '◀  SPIN THE GLOBE!  ▶', G.W / 2, 66, 17, '#ffe680', { stroke: 'rgba(15,10,45,0.6)', lw: 4 });
    ctx.restore();
    coinPill(ctx, G.save.coins);
    M.ui.draw(ctx);
    M.parts.draw(ctx);
  };
  M.down = function (p) {
    if (M.going) return;
    if (M.ui.down(p)) return;
    M.drag = { id: p.id, x: p.x, y: p.y, t: G.time };
    M.velLon = 0; M.velLat = 0;
  };
  M.move = function (p) {
    if (!M.drag || M.drag.id !== p.id || M.going) return;
    const dx = p.x - M.drag.x, dy = p.y - M.drag.y;
    const dt = Math.max(0.008, G.time - M.drag.t);
    M.drag.x = p.x; M.drag.y = p.y; M.drag.t = G.time;
    if (p.moved > 6) M.touched = true;
    const dLon = -dx / (M.R * 0.92);
    const dLat = dy / (M.R * 1.12);
    M.rotLon = wrapAngle(M.rotLon + dLon);
    M.rotLat = G.clamp(M.rotLat + dLat, -0.45, 0.45);
    M.velLon = G.clamp(dLon / dt, -5.5, 5.5);
    M.velLat = G.clamp(dLat / dt, -2.5, 2.5);
  };
  M.up = function (p) {
    if (M.ui.up(p)) return;
    if (M.drag && M.drag.id === p.id) {
      M.drag = null;
      // Only treat as a destination tap if the finger/mouse didn't drag-spin the globe
      if (p.moved <= 14 && !M.going && M.frontPins) {
        for (let i = M.frontPins.length - 1; i >= 0; i--) {
          const it = M.frontPins[i];
          if (!it.n.above && it.p.z < 0.14) continue;
          const sc = it.n.above ? 1.04 : (0.56 + 0.52 * G.clamp(it.p.z, 0, 1));
          const hitR = M.nodeR * sc + 16;
          if (G.dist(p.x, p.y, it.p.x, it.p.y) < hitR) {
            G.audio.ding(); G.say(it.n.s.name + '!');
            M.going = {
              node: it.n, t: 0,
              lon0: M.rotLon, dLon: it.n.above ? 0 : shortestAngleDiff(M.rotLon, it.n.lon),
              lat0: M.rotLat, lat1: it.n.above ? M.rotLat : G.clamp(it.n.lat * 0.45, -0.32, 0.32)
            };
            M.velLon = 0; M.velLat = 0;
            M.parts.burst(it.p.x, it.p.y, 18, { shape: 'star', colors: ['#ffd23f', '#fff', '#56ccf2'], speed: 260, size: 10, g: 180 });
            return;
          }
        }
      }
    }
  };

  // =====================================================================
  // GARAGE
  // =====================================================================
  const Gr = G.Garage = {};
  const TABS = [
    { id: 'veh', icon: 'car', say: 'Cars, bikes and trucks!' },
    { id: 'boat', icon: 'boat', say: 'Boats and submarine!' },
    { id: 'air', icon: 'plane', say: 'Planes and rockets!' },
    { id: 'col', icon: 'paint', say: 'Colours!' },
    { id: 'skin', icon: 'skin', say: 'Hero skins!' },
    { id: 'tyre', icon: 'tyre', say: 'Tyres!' },
    { id: 'eng', icon: 'engine', say: 'Engines! Upgrade to go faster!' },
    { id: 'horn', icon: 'horn', say: 'Horns! Beep beep!' }
  ];
  Gr.enter = function () {
    const startKind = G.VEHICLES[G.save.vehicle] && G.VEHICLES[G.save.vehicle].kind;
    Gr.ui = new G.UI();
    Gr.tab = (startKind === 'water' || startKind === 'sub') ? 'boat' : (startKind === 'air' || startKind === 'space') ? 'air' : 'veh';
    Gr.parts = new G.Particles(); Gr.uiParts = new G.Particles(); Gr.label = null; Gr.shake = {};
    Gr.ui.add({ x: 54, y: 46, r: 34, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#9b5de5'); G.Art.icon(c, 'map', b.x, b.y, 42); }, onTap: () => G.setScene(G.MapScene) });
    Gr.go = Gr.ui.add({ x: 0, y: 0, r: 100, pad: 0, draw: (c, b) => G.drawCornerBtn(c, b, '#4cc93f', 1), onTap: () => G.setScene(G.MapScene) });
    Gr.tabBtns = TABS.map((t) => Gr.ui.add({ x: 0, y: 0, r: 28, tab: t,
      draw: (c, b) => { const on = Gr.tab === t.id; G.circ(c, b.x, b.y, b.r + (on ? 5 : 0), on ? '#ffd23f' : 'rgba(255,255,255,0.85)'); G.Art.icon(c, t.icon, b.x, b.y, 38, { color: G.vehicleColour(G.save.vehicle), type: G.save.tyre, bg: '#fff' }); },
      onTap: () => { Gr.tab = t.id; G.say(t.say); } }));
    Gr.layout();
    G.say('Welcome to the garage' + G.commaName() + '! Tap on the ' + G.VEHICLES[G.save.vehicle].name.toLowerCase() + ' to learn all its parts.');
  };
  Gr.layout = function () {
    if (!Gr.ui) return;
    Gr.go.x = G.W - 56; Gr.go.y = G.H - 46;
    Gr.tabBtns.forEach((b, i) => { b.x = 60; b.y = 114 + i * 68; });
    Gr.prev = { x: (150 + G.W) / 2 - 40, y: 360, s: 1.5 };
  };
  Gr.items = function () {
    const s = G.save;
    switch (Gr.tab) {
      case 'veh': return G.LAND_ORDER.map((id) => ({ kind: 'veh', id, price: G.VEHICLES[id].price, owned: !!s.owned[id], sel: s.vehicle === id }));
      case 'boat': return G.WATER_ORDER.map((id) => ({ kind: 'veh', id, price: G.VEHICLES[id].price, owned: !!s.owned[id], sel: s.vehicle === id }));
      case 'air': return G.AIR_ORDER.map((id) => ({ kind: 'veh', id, price: G.VEHICLES[id].price, owned: !!s.owned[id], sel: s.vehicle === id }));
      case 'col': return G.COLOURS.map((c) => ({ kind: 'col', id: c.id, c: c.c, price: c.price, owned: G.colourOwned(c.id), sel: !G.vehicleSkin(s.vehicle) && G.vehicleColour(s.vehicle) === c.c }));
      case 'skin': return G.SKINS.map((sk) => ({ kind: 'skin', id: sk.id, base: sk.base, price: sk.price, owned: true, sel: G.vehicleSkin(s.vehicle) === sk.id }));
      case 'tyre': return G.TYRE_ORDER.map((id) => ({ kind: 'type', id, price: G.TYRES[id].price, owned: !!s.tyresOwned[id], sel: s.tyre === id }))
        .concat(G.SIZES.map((z) => ({ kind: 'size', id: z.id, price: z.price, owned: !!s.sizesOwned[z.id], sel: s.size === z.id })));
      case 'eng': return G.ENGINES.map((e) => ({ kind: 'eng', id: e.lvl, price: e.price, owned: s.engine >= e.lvl, sel: s.engine === e.lvl }));
      case 'horn': return G.HORNS.map((h) => ({ kind: 'horn', id: h.id, price: h.price, owned: !!s.hornsOwned[h.id], sel: s.horn === h.id }));
    }
    return [];
  };
  Gr.tileRects = function (items) {
    const x0 = 150, x1 = G.W - 190, gap = 14;
    const n = items.length;
    const tw = Math.min(140, (x1 - x0 - gap * (n - 1)) / n);
    const total = n * tw + gap * (n - 1);
    const sx = x0 + (x1 - x0 - total) / 2;
    return items.map((it, i) => ({ it, x: sx + i * (tw + gap), y: G.H - tw - 40, w: tw, h: tw }));
  };
  Gr.update = function (dt) {
    Gr.ui.update(dt); Gr.parts.update(dt); Gr.uiParts.update(dt);
    if (Gr.label) { Gr.label.t += dt; if (Gr.label.t > 2.2) Gr.label = null; }
    for (const k in Gr.shake) Gr.shake[k] = Math.max(0, Gr.shake[k] - dt);
  };
  function drawTile(ctx, r) {
    const it = r.it, sh = Gr.shake[it.kind + it.id] ? Math.sin(Gr.shake[it.kind + it.id] * 60) * 6 : 0;
    ctx.save(); ctx.translate(sh, 0);
    if (it.sel) G.fillRR(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 26, '#ffd23f');
    G.fillRR(ctx, r.x, r.y, r.w, r.h, 22, '#ffffff');
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, s = r.w / 140;
    ctx.save(); ctx.beginPath(); G.rr(ctx, r.x, r.y, r.w, r.h, 22); ctx.clip();
    switch (it.kind) {
      case 'veh': {
        const g = G.vehGeo(it.id, 0);
        const sc = Math.min((r.w - 16) / (g.front - g.back), (r.h - 30) / (-g.top + 10));
        G.drawVehicle(ctx, it.id, cx - ((g.front + g.back) / 2) * sc, r.y + r.h - 14, { color: G.vehicleColour(it.id), skin: G.vehicleSkin(it.id), tyre: 'road', size: 0, wheelA: 0, look: G.PLAYER_LOOK, helmet: G.VEHICLES[it.id].helmet, helmetColor: '#ffd23f', passengers: [] }, sc);
        break;
      }
      case 'skin': {
        // Picture-only preview of this skin right on the player's current vehicle!
        const vid = G.save.vehicle;
        const g = G.vehGeo(vid, 0);
        const sc = Math.min((r.w - 14) / (g.front - g.back), (r.h - 24) / (-g.top + 10));
        const col = it.base || G.save.colors[vid] || G.VEHICLES[vid].color;
        G.drawVehicle(ctx, vid, cx - ((g.front + g.back) / 2) * sc, r.y + r.h - 16, { color: col, skin: it.id, tyre: G.save.tyre, size: 0, wheelA: 0, look: G.PLAYER_LOOK, helmet: G.VEHICLES[vid].helmet, helmetColor: '#ffd23f', passengers: [] }, sc);
        break;
      }
      case 'col':
        G.circ(ctx, cx, cy - 6 * s, 40 * s, it.c, 'rgba(0,0,0,0.12)', 4);
        G.ell(ctx, cx - 12 * s, cy - 20 * s, 12 * s, 7 * s, 'rgba(255,255,255,0.5)');
        break;
      case 'type':
        G.Art.wheel(ctx, cx, cy - 8 * s, 40 * s, it.id, 0);
        G.Art.icon(ctx, it.id === 'road' ? 'road' : it.id === 'snow' ? 'snowflake' : 'mud', r.x + r.w - 24 * s, r.y + 24 * s, 34 * s);
        break;
      case 'size': {
        const rr = [24, 32, 42][it.id] * s;
        G.Art.wheel(ctx, cx, r.y + r.h - 34 * s - rr, rr, G.save.tyre, 0);
        break;
      }
      case 'eng':
        G.Art.icon(ctx, 'engine', cx, cy - 16 * s, 70 * s);
        for (let i = 0; i < 3; i++) G.fillRR(ctx, cx - 36 * s + i * 26 * s, r.y + r.h - 40 * s, 20 * s, 14 * s, 4, i < it.id ? '#4cc93f' : '#ddd');
        break;
      case 'horn':
        G.Art.icon(ctx, 'horn', cx, cy - 12 * s, 66 * s);
        break;
    }
    ctx.restore();
    const lbl = it.kind === 'veh' ? G.VEHICLES[it.id].name : it.kind === 'col' ? G.COLOURS.find((c) => c.id === it.id).name : it.kind === 'skin' ? '' : it.kind === 'type' ? G.TYRES[it.id].short
      : it.kind === 'size' ? G.SIZES[it.id].name : it.kind === 'eng' ? '' : G.HORNS.find((h) => h.id === it.id).name;
    if (lbl && it.kind !== 'veh' && it.kind !== 'col') G.txt(ctx, lbl, cx, r.y + r.h - 14 * s, Math.max(13, 18 * s), '#5a3fa0');
    if (!it.owned && it.price > 0) {
      G.fillRR(ctx, r.x + r.w / 2 - 40, r.y - 14, 80, 30, 15, '#ffcf2e');
      G.Art.coin(ctx, r.x + r.w / 2 - 22, r.y + 1, 11);
      G.txt(ctx, String(it.price), r.x + r.w / 2 + 12, r.y + 2, 18, '#7a4a00');
    }
    ctx.restore();
  }
  Gr.draw = function (ctx) {
    // garage interior
    sky(ctx, '#8ec5e8', '#cfe6f5');
    ctx.fillStyle = '#b7d3e8'; for (let x = 0; x < G.W; x += 120) ctx.fillRect(x, 0, 60, 430);
    // pegboard with tools
    G.fillRR(ctx, G.W - 330, 110, 260, 150, 14, '#e8c48f');
    for (let x = G.W - 316; x < G.W - 80; x += 20) for (let y = 124; y < 250; y += 20) G.circ(ctx, x, y, 2.5, '#c9a36c');
    G.Art.icon(ctx, 'hammer', G.W - 270, 180, 70); G.Art.icon(ctx, 'wrench', G.W - 200, 180, 70, { bg: '#e8c48f' }); G.Art.icon(ctx, 'shovel', G.W - 130, 185, 70);
    // floor
    ctx.fillStyle = '#7d8a99'; ctx.fillRect(0, 430, G.W, G.H - 430);
    for (let x = 0; x < G.W; x += 80) for (let y = 430; y < G.H; y += 40) if (((x / 80) + (y - 430) / 40) % 2 === 0) { ctx.fillStyle = '#738090'; ctx.fillRect(x, y, 80, 40); }
    // lift platform (or water pool / sky cloud / starry launch pad!)
    const pv = Gr.prev;
    const vid = G.save.vehicle;
    const vKind = G.VEHICLES[vid].kind;
    if (vKind === 'land') {
      G.fillRR(ctx, pv.x - 190, pv.y + 6, 380, 22, 10, '#ff8c1a');
      G.fillRR(ctx, pv.x - 20, pv.y + 28, 40, 90, 6, '#9aa3ae');
    } else if (vKind === 'water' || vKind === 'sub') {
      G.fillRR(ctx, pv.x - 210, pv.y - 8, 420, 96, 26, '#cfd8e3');
      G.fillRR(ctx, pv.x - 198, pv.y + 2, 396, 76, 20, vKind === 'sub' ? '#1c6ea4' : '#3ea8f0');
    } else if (vKind === 'air') {
      G.ell(ctx, pv.x, pv.y + 18, 195, 28, 'rgba(255,255,255,0.92)');
      G.circ(ctx, pv.x - 95, pv.y + 6, 34, 'rgba(255,255,255,0.92)');
      G.circ(ctx, pv.x + 88, pv.y + 8, 30, 'rgba(255,255,255,0.92)');
    } else {
      G.fillRR(ctx, pv.x - 210, pv.y - 12, 420, 96, 28, '#231942');
      for (let i = 0; i < 12; i++) G.circ(ctx, pv.x - 180 + i * 33, pv.y + 8 + ((i * 19) % 52), 2.5, '#ffe680');
    }
    const bob = vKind === 'land' ? 0 : Math.sin(G.time * 2.6) * 4;
    const st = { color: G.vehicleColour(vid), skin: G.vehicleSkin(vid), tyre: G.save.tyre, size: G.save.size, wheelA: vKind === 'land' ? 0 : G.time * 2, look: G.PLAYER_LOOK, helmet: G.VEHICLES[vid].helmet, helmetColor: '#ffd23f', belt: true, passengers: [], bounce: bob };
    Gr.geo = G.drawVehicle(ctx, vid, pv.x, pv.y + (vKind === 'sub' || vKind === 'air' || vKind === 'space' ? 28 : 0), st, pv.s);
    if (Gr.label) {
      const l = Gr.label, a = Math.min(1, (2.2 - l.t) * 3);
      ctx.globalAlpha = a;
      const x = pv.x + l.x * pv.s, y = pv.y + l.y * pv.s;
      G.circ(ctx, x, y, 16, null, '#ffd23f', 5);
      ctx.font = 'bold 34px ' + G.FONT;
      const word = l.word.split('.')[0].toUpperCase();
      const tw = ctx.measureText(word).width + 40;
      G.fillRR(ctx, x - tw / 2, y - 100, tw, 56, 28, '#fff');
      G.line(ctx, x, y - 44, x, y - 16, '#fff', 5);
      G.txt(ctx, word, x, y - 71, 34, '#ff4d6d');
      ctx.globalAlpha = 1;
    }
    G.txt(ctx, G.VEHICLES[vid].name.toUpperCase(), pv.x, 92, 44, '#fff', { stroke: 'rgba(40,60,120,0.35)', lw: 8 });
    // option tiles
    Gr.rects = Gr.tileRects(Gr.items());
    for (const r of Gr.rects) drawTile(ctx, r);
    coinPill(ctx, G.save.coins);
    Gr.ui.draw(ctx);
    Gr.parts.draw(ctx);
  };
  function buy(it) {
    const s = G.save;
    if (it.owned) return true;
    if (s.coins >= it.price) {
      s.coins -= it.price; G.audio.coin(); G.audio.tada();
      Gr.parts.burst(G.W - 110, 50, 12, { shape: 'star', colors: ['#ffd23f'], speed: 200, size: 8, g: 300 });
      return true;
    }
    G.audio.boop(); Gr.shake[it.kind + it.id] = 0.4;
    G.say('We need ' + (it.price - s.coins) + ' more coins! Pop things on the road to get coins.');
    return false;
  }
  Gr.tapItem = function (it, r) {
    const s = G.save;
    if (!buy(it)) return;
    switch (it.kind) {
      case 'veh': {
        s.owned[it.id] = true; s.vehicle = it.id;
        const vk = G.VEHICLES[it.id].kind;
        if (vk === 'land') s.landVehicle = it.id;
        else if (vk === 'water') s.waterVehicle = it.id;
        else if (vk === 'air') s.airVehicle = it.id;
        else if (vk === 'space') s.spaceVehicle = it.id;
        G.say(G.VEHICLES[it.id].fact, { priority: 2 });
        break;
      }
      case 'col': s.coloursOwned[it.id] = true; s.colors[s.vehicle] = it.c; if (s.skins) delete s.skins[s.vehicle]; G.say(G.COLOURS.find((c) => c.id === it.id).name + '!'); break;
      case 'skin':
        if (!s.skins) s.skins = {};
        if (it.id) s.skins[s.vehicle] = it.id; else delete s.skins[s.vehicle];
        G.audio.tada();
        G.say(G.SKIN_BY_ID[it.id].say);
        break;
      case 'type': s.tyresOwned[it.id] = true; s.tyre = it.id; G.say(G.TYRES[it.id].say, { priority: 2 }); break;
      case 'size': s.sizesOwned[it.id] = true; s.size = it.id; G.say(G.SIZES[it.id].say, { priority: 2 }); break;
      case 'eng': s.engine = it.id; G.say(it.id === 1 ? 'Engine one.' : it.id === 2 ? 'Engine two! Faster!' : 'Engine three! Super fast!'); G.audio.tone(80, 0.6, { type: 'sawtooth', vol: 0.12, slide: 240, filter: 900 }); break;
      case 'horn': s.hornsOwned[it.id] = true; s.horn = it.id; G.audio.honk(it.id); break;
    }
    G.persist();
    Gr.parts.burst(r.x + r.w / 2, r.y + r.h / 2, 10, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 200, size: 8, g: 200 });
    Gr.parts.burst(Gr.prev.x, Gr.prev.y - 60, 14, { shape: 'star', colors: ['#ffd23f', '#fff', '#ff6fae'], speed: 260, size: 9, g: 200 });
  };
  Gr.down = function (p) {
    if (Gr.ui.down(p)) return;
    for (const r of Gr.rects || []) if (p.x > r.x - 6 && p.x < r.x + r.w + 6 && p.y > r.y - 14 && p.y < r.y + r.h + 6) { G.audio.click(); Gr.tapItem(r.it, r); return; }
    // tap the vehicle parts
    if (Gr.geo) {
      const pv = Gr.prev, lx = (p.x - pv.x) / pv.s, ly = (p.y - pv.y) / pv.s;
      const parts = G.vehicleParts(G.save.vehicle, Gr.geo);
      let best = null, bd = 1e9;
      for (const pt of parts) { if (!pt.r) continue; const d = G.dist(lx, ly, pt.x, pt.y); if (d < pt.r + 18 && d < bd) { bd = d; best = pt; } }
      if (best) { G.say(best.name, { priority: 2 }); G.audio.ding(); Gr.label = { word: best.name, x: best.x, y: best.y, t: 0 }; }
      else if (lx > Gr.geo.back && lx < Gr.geo.front && ly > Gr.geo.top && ly < 10) G.audio.honk(G.save.horn);
    }
  };
  Gr.up = function (p) { Gr.ui.up(p); };
})();
