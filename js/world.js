/* Vroom Vroom Explorer - scenery: skies, parallax backgrounds, sub-areas, rolling hills, water & undersea */
(function () {
  'use strict';
  const OUT = '#2b2b38';
  const W = G.World = {};
  const TW = 1600;
  const TY0 = 110, TY1 = 470;
  W.VERGE_TOP = 412;

  const BG = {
    town:         { sky: ['#4fb0ff', '#c8efff'], far: ['#a9dd8c', '#8fcf72'], verge: '#c9ccd2', vergeTop: '#7cc95a', fg: '#6cc04a', sun: true },
    farm:         { sky: ['#6cc2ff', '#fff1c9'], far: ['#a2d97f', '#86c962'], verge: '#7cc95a', vergeTop: '#6abb48', fg: '#62b842', sun: true },
    forest:       { sky: ['#56a8e6', '#d6f5e6'], far: ['#5f9e6a', '#4b8a57'], verge: '#5aa547', vergeTop: '#4c9a3c', fg: '#3f8a35', sun: true },
    mud:          { sky: ['#8a9fd0', '#f2d9b0'], stars: true, far: ['#8fa36a', '#7a8f56'], verge: '#7d8f45', vergeTop: '#6f7f3c', fg: '#5f7a34', sun: false },
    dirttrack:    { sky: ['#4db8ff', '#ffe6b8'], far: ['#8ec96a', '#72b451'], verge: '#9a7042', vergeTop: '#74bf52', fg: '#68b447', sun: true, hills: 'dunes' },
    bmx:          { sky: ['#4ec0f5', '#cfefff'], far: ['#b9c97a', '#9eb864'], verge: '#c8ae74', vergeTop: '#a4b85e', fg: '#b89d63', sun: true, hills: 'dunes' },
    monsterhills: { sky: ['#6e4bc9', '#ffb05c'], stars: true, far: ['#d4734a', '#b95938'], verge: '#e29849', vergeTop: '#f0aa56', fg: '#c97938', sun: true, hills: 'big' },
    jurassic:     { sky: ['#42b89a', '#d4f5c4'], far: ['#3e8e5c', '#2f7a4b'], verge: '#558c3e', vergeTop: '#3f7d32', fg: '#39732c', sun: true, hills: 'whoops' },
    safari:       { sky: ['#ff9838', '#ffeaa0'], far: ['#e09448', '#c97d36'], verge: '#d4a652', vergeTop: '#c49440', fg: '#b88836', sun: true },
    snow:         { sky: ['#7a86e0', '#eaf2ff'], stars: true, far: ['#ffffff', '#e2eef8'], verge: '#f4f8fc', vergeTop: '#ffffff', fg: '#eef5fb', sun: true, pale: true },
    beach:        { sky: ['#3cb4ff', '#ffe7b0'], far: ['#2f9be0', '#1f86cc'], verge: '#f2d590', vergeTop: '#f6df9e', fg: '#f0cf86', sun: true },
    site:         { sky: ['#7b5cd6', '#ffb36b'], stars: true, far: ['#a8b4c2', '#95a2b2'], verge: '#c9a26b', vergeTop: '#b88f58', fg: '#b88f58', sun: true },
    river:        { sky: ['#46baff', '#d8f5ff'], far: ['#93d678', '#74bf59'], verge: '#e8cc88', vergeTop: '#79c858', fg: '#72bf52', sun: true },
    undersea:     { sky: ['#0f8ac4', '#083b6e'], far: ['#136296', '#0d4e7d'], verge: '#d8b46c', vergeTop: '#e4c37d', fg: '#c59e56', sun: false, undersea: true },
    sky:          { sky: ['#2e96f5', '#c9ecff'], far: ['#d9f2ff', '#eaf8ff'], verge: '#a3ddff', vergeTop: '#ffffff', fg: '#eaf8ff', sun: true, skyMode: true },
    space:        { sky: ['#0b0926', '#26185e'], stars: true, far: ['#1e144a', '#160f38'], verge: '#20154a', vergeTop: '#352470', fg: '#393259', sun: false, spaceMode: true }
  };
  W.BG = BG;

  W.AREAS = {
    town:         ['LEAFY LANE', 'HIGH STREET', 'SUNNY PARK'],
    farm:         ['FARMYARD', 'SHEEP MEADOW', 'APPLE ORCHARD'],
    forest:       ['PINE WOODS', 'MUSHROOM GLEN', 'ROCKY RIDGE'],
    mud:          ['MUDDY LANE', 'SQUELCHY BOG', 'SPLASHY WASH'],
    dirttrack:    ['START GATE', 'RAMP ALLEY', 'WHOOP VALLEY'],
    bmx:          ['DUNE LAUNCH', 'BIG AIR RIDGE', 'STUNT VALLEY'],
    monsterhills: ['CANYON CLIMB', 'GIANT PEAKS', 'CRUSHER VALLEY'],
    jurassic:     ['DINO GATE', 'FERN VALLEY', 'VOLCANO RIDGE'],
    safari:       ['SAVANNAH TRAIL', 'WATERING HOLE', 'QUICKSAND PASS'],
    snow:         ['FROSTY VILLAGE', 'PENGUIN PASS', 'ICY PEAKS'],
    beach:        ['PROMENADE', 'SANDY COVE', 'CRAB BAY'],
    site:         ['CRANE YARD', 'BRICK LANE', 'DIGGER ZONE'],
    river:        ['HARBOUR DOCK', 'DOLPHIN BAY', 'LIGHTHOUSE COVE'],
    undersea:     ['CORAL REEF', 'SUNKEN GALLEON', 'DEEP TRENCH'],
    sky:          ['SUNNY CLOUDS', 'RAINBOW RIDGE', 'JET STREAM'],
    space:        ['LAUNCH ORBIT', 'SATURN RINGS', 'ALIEN GALAXY']
  };

  const TERR = {
    road:      { base: '#5d6169', edge: '#c9ccd2' },
    dirt:      { base: '#b9875a', edge: '#9c6e45' },
    snow:      { base: '#f3f7fb', edge: '#d6e4f0' },
    mud:       { base: '#6e4824', edge: '#55361a' },
    deepmud:   { base: '#4c3015', edge: '#3a240f' },
    sand:      { base: '#efd193', edge: '#d9b56e' },
    ford:      { base: '#38a6e8', edge: '#9b7752' },
    rocks:     { base: '#7f8791', edge: '#636b75' },
    quicksand: { base: '#d9a441', edge: '#b8832a' },
    water:     { base: '#2898e8', edge: '#7dd3ff' },
    seabed:    { base: '#cfa963', edge: '#e2be79' },
    sky:       { base: 'rgba(130,210,255,0.45)', edge: 'rgba(255,255,255,0.72)' },
    space:     { base: 'rgba(22,16,58,0.58)', edge: 'rgba(135,105,235,0.45)' }
  };
  W.TERR = TERR;

  W.flatZones = []; // [[x0, x1], ...] where hills smoothly flatten out for bridges/stops

  // Elevation offset (negative = higher up on screen, positive = lower valley)
  W.elevAt = function (x) {
    const mode = W.bg && W.bg.hills;
    if (!mode) return 0;
    let raw = 0;
    if (mode === 'big') {
      raw = Math.sin(x * 0.0032) * 48 + Math.sin(x * 0.0071 + 1.2) * 24;
    } else if (mode === 'dunes') {
      // Steep hill-climb sand/dirt dune crests that naturally launch BMX/dirt bikes into the air!
      raw = Math.sin(x * 0.0046) * 52 + Math.sin(x * 0.0096 + 0.7) * 24;
    } else if (mode === 'whoops') {
      raw = Math.sin(x * 0.0065) * 22 + Math.sin(x * 0.014) * 10;
    }
    if (!raw) return 0;
    let atten = 1;
    for (let i = 0; i < W.flatZones.length; i++) {
      const z = W.flatZones[i];
      if (x >= z[0] && x <= z[1]) return 0;
      const dist = x < z[0] ? z[0] - x : x - z[1];
      if (dist < 260) atten = Math.min(atten, dist / 260);
    }
    return raw * (atten * atten * (3 - 2 * atten));
  };

  W.slopeAt = function (x) {
    if (!W.bg || !W.bg.hills) return 0;
    return Math.atan2(W.elevAt(x + 18) - W.elevAt(x - 18), 36);
  };

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    const s = Math.min(G.S, 1.5);
    c.width = Math.ceil(w * s); c.height = Math.ceil(h * s);
    const x = c.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0);
    return { c, x };
  }

  W.init = function (bgId) {
    W.bgId = bgId; W.bg = BG[bgId] || BG.town;
    W.flatZones = [];
    W.buildTiles();
    W.clouds = [];
    for (let i = 0; i < 7; i++) W.clouds.push({ x: G.rnd(0, 2400), y: G.rnd(40, 220), s: G.rnd(0.6, 1.2), v: G.rnd(4, 12) });
  };
  W.buildTiles = function () {
    const far = makeCanvas(TW, TY1 - TY0);
    far.x.translate(0, -TY0);
    drawFar(far.x, W.bgId);
    const mid = makeCanvas(TW, TY1 - TY0);
    mid.x.translate(0, -TY0);
    drawMid(mid.x, W.bgId);
    W.tiles = { far: far.c, mid: mid.c };
    W.tileS = G.S;
  };

  function hillY(x, base, parts) {
    let y = base;
    for (const p of parts) y += Math.sin((x / TW) * Math.PI * 2 * p[0] + p[2]) * p[1];
    return y;
  }
  function fillHills(ctx, base, parts, col) {
    ctx.beginPath(); ctx.moveTo(0, TY1);
    for (let x = 0; x <= TW; x += 10) ctx.lineTo(x, hillY(x, base, parts));
    ctx.lineTo(TW, TY1); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  function wrap(x, fn) { fn(x); if (x < 220) fn(x + TW); if (x > TW - 220) fn(x - TW); }

  function drawFar(ctx, id) {
    const b = BG[id];
    if (id === 'undersea') {
      fillHills(ctx, 330, [[2, 24, 0], [5, 12, 1]], '#145a8a');
      fillHills(ctx, 375, [[3, 18, 2], [6, 9, 0.4]], '#0f4872');
      return;
    }
    if (id === 'sky') {
      // Giant sunlit rainbow arcs & layered fluffy cloud horizon!
      const rcols = ['#ff595e', '#ff924c', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93'];
      [420, 1220].forEach((rx) => {
        rcols.forEach((rc, i) => {
          ctx.beginPath(); ctx.arc(rx, 430, 210 - i * 11, Math.PI, 0);
          ctx.strokeStyle = rc; ctx.lineWidth = 11; ctx.globalAlpha = 0.55; ctx.stroke();
        });
      });
      ctx.globalAlpha = 1;
      for (let x = 0; x <= TW; x += 90) { G.circ(ctx, x, 392 + Math.sin(x * 0.02) * 18, 56, 'rgba(255,255,255,0.75)'); }
      return;
    }
    if (id === 'space') {
      // Distant ringed Saturn, colourful planets, and glowing nebula swirls!
      G.ell(ctx, 340, 230, 160, 44, 'rgba(155,93,229,0.22)', null, 0, -0.2);
      G.ell(ctx, 1180, 260, 190, 52, 'rgba(46,196,182,0.18)', null, 0, 0.15);
      // Ringed planet (Saturn)
      G.circ(ctx, 460, 245, 56, '#f4a261');
      G.ell(ctx, 460, 245, 98, 20, null, '#ffe082', 8, -0.22);
      // Blue-green Earth in the distance
      G.circ(ctx, 1080, 230, 44, '#2f80ed');
      G.circ(ctx, 1068, 222, 16, '#4cc93f'); G.circ(ctx, 1096, 240, 13, '#4cc93f');
      // Red Mars moon
      G.circ(ctx, 1420, 285, 28, '#e76f51'); G.circ(ctx, 1412, 278, 7, '#c45136');
      fillHills(ctx, 390, [[3, 18, 0.6], [6, 9, 1.4]], '#281c59');
      return;
    }
    if (id === 'jurassic') {
      // Smoking cartoon volcano + tropical peaks!
      [380, 1160].forEach((vx) => {
        wrap(vx, (px) => {
          G.poly(ctx, [px - 180, 420, px - 38, 175, px + 38, 175, px + 180, 420], '#4a5a52');
          G.poly(ctx, [px - 26, 175, px + 26, 175, px + 14, 210, px, 196, px - 16, 214], '#ff6b1a');
          G.circ(ctx, px - 10, 152, 24, 'rgba(255,255,255,0.6)');
          G.circ(ctx, px + 18, 132, 30, 'rgba(255,255,255,0.5)');
        });
      });
      fillHills(ctx, 355, [[2, 22, 0.4], [5, 11, 1.2]], b.far[0]);
      fillHills(ctx, 390, [[3, 14, 2], [7, 7, 0.5]], b.far[1]);
      return;
    }
    if (id === 'safari') {
      // Distant Kilimanjaro peak + warm golden savannah hills
      wrap(780, (px) => {
        G.poly(ctx, [px - 230, 410, px - 60, 210, px + 60, 210, px + 230, 410], '#b5744a');
        G.poly(ctx, [px - 56, 210, px + 56, 210, px + 76, 244, px, 232, px - 72, 244], '#fff3e0');
      });
      fillHills(ctx, 365, [[2, 16, 0], [5, 8, 1]], b.far[0]);
      fillHills(ctx, 392, [[3, 12, 2], [7, 6, 0.4]], b.far[1]);
      return;
    }
    if (id === 'monsterhills') {
      // Little Tikes Racers style flat-topped desert canyon mesas!
      const mesas = [[120, 210, 170], [460, 245, 210], [880, 190, 150], [1260, 235, 190]];
      mesas.forEach(([mx, mh, mw], idx) => {
        wrap(mx, (px) => {
          const c = idx % 2 ? '#c45d3c' : '#d66e48';
          G.poly(ctx, [px - mw * 0.65, 420, px - mw * 0.42, 420 - mh, px + mw * 0.35, 420 - mh + 18, px + mw * 0.65, 420], c);
          G.poly(ctx, [px + mw * 0.1, 420 - mh + 12, px + mw * 0.35, 420 - mh + 18, px + mw * 0.65, 420, px + mw * 0.22, 420], G.shade(c, -0.14));
        });
      });
      fillHills(ctx, 385, [[2, 16, 0.5], [5, 8, 1.5]], b.far[1]);
      return;
    }
    if (id === 'snow' || id === 'forest' || id === 'mud' || id === 'dirttrack') {
      const r = G.rng(7);
      for (let i = 0; i < 9; i++) {
        const x = (i / 9) * TW + r() * 60, h = 120 + r() * 110, w = 170 + r() * 120;
        wrap(x, (px) => {
          G.poly(ctx, [px - w, 420, px, 420 - h, px + w, 420], id === 'snow' ? '#c9d9ea' : id === 'forest' ? '#7aa7b8' : '#94a49c');
          if (id !== 'mud') G.poly(ctx, [px - w * 0.28, 420 - h * 0.72, px, 420 - h, px + w * 0.28, 420 - h * 0.72, px + w * 0.1, 420 - h * 0.66, px - w * 0.08, 420 - h * 0.74], '#fff');
        });
      }
    }
    if (id === 'beach') {
      ctx.fillStyle = b.far[0]; ctx.fillRect(0, 330, TW, TY1 - 330);
      ctx.fillStyle = b.far[1]; ctx.fillRect(0, 370, TW, TY1 - 370);
      for (let i = 0; i < 40; i++) G.line(ctx, (i * 97) % TW, 345 + (i * 37) % 60, (i * 97) % TW + 24, 345 + (i * 37) % 60, 'rgba(255,255,255,0.6)', 3);
      [[300, 350], [1100, 360]].forEach(([x, y]) => {
        G.poly(ctx, [x - 30, y, x + 30, y, x + 20, y + 12, x - 20, y + 12], '#fff', OUT, 2);
        G.line(ctx, x, y, x, y - 46, OUT, 3);
        G.poly(ctx, [x + 2, y - 44, x + 28, y - 6, x + 2, y - 6], '#ff6b6b', OUT, 2);
      });
      return;
    }
    if (id === 'site' || id === 'town') {
      const r = G.rng(id === 'site' ? 21 : 33);
      const cols = id === 'site' ? ['#9aa7b7', '#8796a8', '#b0bccb'] : ['#b9d7ee', '#a6c8e4', '#c8e0f2'];
      for (let x = 0; x < TW; x += 70 + r() * 40) {
        const h = 60 + r() * (id === 'site' ? 160 : 90), w = 50 + r() * 40, c = cols[Math.floor(r() * 3)];
        wrap(x, (px) => {
          G.fillRR(ctx, px, 400 - h, w, h + 40, 3, c);
          for (let wy = 400 - h + 12; wy < 390; wy += 20) for (let wx = px + 8; wx < px + w - 10; wx += 16) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(wx, wy, 8, 10); }
        });
      }
    }
    fillHills(ctx, 360, [[2, 18, 0], [5, 9, 1], [9, 4, 2]], b.far[0]);
    fillHills(ctx, 390, [[3, 14, 2], [7, 7, 0.5]], b.far[1]);
  }

  function tree(ctx, x, y, s, col) {
    G.fillRR(ctx, x - 6 * s, y - 40 * s, 12 * s, 40 * s, 3, '#8a5a2b');
    G.circ(ctx, x, y - 58 * s, 28 * s, col || '#4caf50');
    G.circ(ctx, x - 18 * s, y - 44 * s, 18 * s, col || '#4caf50');
    G.circ(ctx, x + 18 * s, y - 44 * s, 18 * s, col || '#4caf50');
    G.circ(ctx, x - 8 * s, y - 66 * s, 10 * s, 'rgba(255,255,255,0.18)');
  }
  function pine(ctx, x, y, s, col, snowy) {
    G.fillRR(ctx, x - 5 * s, y - 20 * s, 10 * s, 20 * s, 2, '#7a4a22');
    for (let i = 0; i < 3; i++) {
      const w = (34 - i * 8) * s, yy = y - 16 * s - i * 26 * s;
      G.poly(ctx, [x - w, yy, x, yy - 40 * s, x + w, yy], col || '#2e7d4f');
      if (snowy) G.poly(ctx, [x - w * 0.45, yy - 22 * s, x, yy - 40 * s, x + w * 0.45, yy - 22 * s], '#fff');
    }
  }
  function cactus(ctx, x, y, s) {
    const c = '#5f8f49';
    G.fillRR(ctx, x - 9 * s, y - 78 * s, 18 * s, 78 * s, 9 * s, c);
    G.fillRR(ctx, x - 28 * s, y - 54 * s, 22 * s, 12 * s, 6 * s, c);
    G.fillRR(ctx, x - 28 * s, y - 70 * s, 12 * s, 26 * s, 6 * s, c);
    G.fillRR(ctx, x + 6 * s, y - 46 * s, 22 * s, 12 * s, 6 * s, c);
    G.fillRR(ctx, x + 16 * s, y - 64 * s, 12 * s, 28 * s, 6 * s, c);
    G.circ(ctx, x, y - 80 * s, 5 * s, '#ff4d6d');
  }
  function house(ctx, x, y, w, h, col, roof) {
    G.fillRR(ctx, x, y - h, w, h, 3, col, OUT, 2.5);
    G.poly(ctx, [x - 10, y - h, x + w / 2, y - h - w * 0.45, x + w + 10, y - h], roof, OUT, 2.5);
    G.fillRR(ctx, x + w / 2 - 10, y - 30, 20, 30, 3, '#8a5a2b', OUT, 2);
    G.fillRR(ctx, x + 10, y - h + 14, 18, 16, 2, '#bfe6ff', OUT, 2);
    G.fillRR(ctx, x + w - 28, y - h + 14, 18, 16, 2, '#bfe6ff', OUT, 2);
  }

  function drawMid(ctx, id) {
    const r = G.rng(id.length * 101 + 5);
    const GY = W.VERGE_TOP + 4;
    switch (id) {
      case 'town': {
        const cols = ['#ffd6a5', '#ffadad', '#caffbf', '#9bf6ff', '#bdb2ff', '#fdffb6'];
        const roofs = ['#d1495b', '#3d5a80', '#7a4a22', '#e07a5f'];
        for (let x = 40; x < TW - 60; x += 170 + r() * 60) {
          const w = 90 + r() * 40, h = 70 + r() * 50, c = cols[Math.floor(r() * 6)], rf = roofs[Math.floor(r() * 4)];
          house(ctx, x, GY, w, h, c, rf);
          if (r() > 0.4) tree(ctx, x + w + 30, GY, 0.8);
        }
        break;
      }
      case 'farm': {
        for (let i = 0; i < 6; i++) { const x = i * 280 + r() * 40; wrap(x, (px) => { G.fillRR(ctx, px, GY - 30, 220, 30, 8, i % 2 ? '#e9d36b' : '#9ed66a'); for (let k = 0; k < 6; k++) G.line(ctx, px + 10, GY - 26 + k * 5, px + 210, GY - 26 + k * 5, 'rgba(0,0,0,0.07)', 2); }); }
        const bx = 300;
        G.fillRR(ctx, bx, GY - 120, 150, 120, 3, '#c0392b', OUT, 3);
        G.poly(ctx, [bx - 14, GY - 120, bx + 30, GY - 170, bx + 120, GY - 170, bx + 164, GY - 120], '#7a2a20', OUT, 3);
        G.fillRR(ctx, bx + 45, GY - 70, 60, 70, 2, '#fff', OUT, 3);
        G.line(ctx, bx + 45, GY - 70, bx + 105, GY, OUT, 3); G.line(ctx, bx + 105, GY - 70, bx + 45, GY, OUT, 3);
        G.fillRR(ctx, bx + 160, GY - 150, 44, 150, 6, '#cfd6de', OUT, 3);
        ctx.beginPath(); ctx.arc(bx + 182, GY - 150, 22, Math.PI, 0); ctx.fillStyle = '#9aa3ae'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.stroke();
        const wx = 1050;
        G.poly(ctx, [wx - 24, GY, wx - 12, GY - 140, wx + 12, GY - 140, wx + 24, GY], '#f4f1ea', OUT, 3);
        for (let i = 0; i < 4; i++) { ctx.save(); ctx.translate(wx, GY - 140); ctx.rotate(i * Math.PI / 2 + 0.3); G.fillRR(ctx, -6, -80, 12, 80, 3, '#fff', OUT, 2); ctx.restore(); }
        G.circ(ctx, wx, GY - 140, 8, '#c0392b', OUT, 2);
        for (let i = 0; i < 10; i++) { const x = r() * TW; wrap(x, (px) => tree(ctx, px, GY - 4, 0.6 + r() * 0.4)); }
        break;
      }
      case 'forest':
        for (let i = 0; i < 36; i++) { const x = (i / 36) * TW + r() * 30; wrap(x, (px) => pine(ctx, px, GY + 2, 0.9 + r() * 0.8, r() > 0.5 ? '#2e7d4f' : '#256b43')); }
        for (let i = 0; i < 14; i++) { const x = r() * TW; wrap(x, (px) => tree(ctx, px, GY + 4, 0.8 + r() * 0.5, '#3f9b54')); }
        break;
      case 'mud':
        for (let i = 0; i < 9; i++) {
          const x = (i / 9) * TW + r() * 80;
          wrap(x, (px) => {
            G.fillRR(ctx, px - 6, GY - 90, 12, 90, 3, '#6b4a2b');
            G.line(ctx, px, GY - 70, px - 30, GY - 100, '#6b4a2b', 6); G.line(ctx, px, GY - 60, px + 26, GY - 92, '#6b4a2b', 5);
            G.circ(ctx, px - 30, GY - 104, 16, '#7c9a4a'); G.circ(ctx, px + 28, GY - 96, 14, '#7c9a4a'); G.circ(ctx, px, GY - 100, 20, '#86a552');
          });
        }
        for (let i = 0; i < 30; i++) { const x = r() * TW; wrap(x, (px) => { for (let k = 0; k < 4; k++) G.line(ctx, px + k * 5, GY, px + k * 6 - 4, GY - 30 - k * 4, '#6f8a3a', 3); G.ell(ctx, px + 10, GY - 36, 3, 8, '#7a4a22'); }); }
        break;
      case 'dirttrack': case 'bmx': {
        if (id === 'dirttrack') {
          for (let i = 0; i < 14; i++) { const x = (i / 14) * TW + r() * 40; wrap(x, (px) => pine(ctx, px, GY + 2, 0.75 + r() * 0.45, '#388e4d')); }
        } else {
          // Sandy dune grass clumps like the hill-climb screenshot!
          for (let i = 0; i < 24; i++) {
            const x = (i / 24) * TW + r() * 30;
            wrap(x, (px) => {
              for (let k = -2; k <= 2; k++) G.line(ctx, px + k * 4, GY + 4, px + k * 8 + 6, GY - 24 - Math.abs(k) * 4, '#d9d48b', 3);
            });
          }
        }
        // colourful race bunting & flags
        for (let x = 60; x < TW; x += 260) {
          wrap(x, (px) => {
            G.fillRR(ctx, px - 3, GY - 95, 6, 95, 2, '#eee');
            const fc = ['#ff4d6d', '#ffd23f', '#2f80ed', '#4cc93f'][Math.floor(px / 260) % 4];
            G.poly(ctx, [px + 3, GY - 95, px + 44, GY - 82, px + 3, GY - 68], fc);
          });
        }
        break;
      }
      case 'jurassic': {
        // Giant tropical palms, giant ferns & peeking friendly Brachiosaurus!
        for (let i = 0; i < 16; i++) {
          const x = (i / 16) * TW + r() * 40;
          wrap(x, (px) => {
            ctx.beginPath(); ctx.moveTo(px, GY + 4); ctx.quadraticCurveTo(px + 14, GY - 65, px + 6, GY - 125); ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 10; ctx.stroke();
            for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(px + 6, GY - 125); ctx.rotate(-2.6 + k * 0.65); G.ell(ctx, 30, 0, 34, 9, '#2d9348'); ctx.restore(); }
          });
        }
        // Friendly long-neck Brachiosaurus peeking above the ferns!
        [440, 1240].forEach((dx) => {
          wrap(dx, (px) => {
            G.ell(ctx, px, GY - 24, 52, 28, '#5bbf6a');
            ctx.beginPath(); ctx.moveTo(px + 26, GY - 34); ctx.quadraticCurveTo(px + 54, GY - 105, px + 70, GY - 146);
            ctx.strokeStyle = '#5bbf6a'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
            G.ell(ctx, px + 80, GY - 148, 18, 11, '#5bbf6a');
            G.circ(ctx, px + 85, GY - 151, 3, '#2b2b38');
          });
        });
        break;
      }
      case 'safari': {
        // Iconic flat-topped African Acacia trees & distant giraffe silhouettes
        for (let i = 0; i < 10; i++) {
          const x = (i / 10) * TW + r() * 60;
          wrap(x, (px) => {
            G.fillRR(ctx, px - 6, GY - 76, 12, 78, 3, '#7a4a22');
            G.line(ctx, px, GY - 54, px - 36, GY - 82, '#7a4a22', 6);
            G.line(ctx, px, GY - 56, px + 38, GY - 84, '#7a4a22', 6);
            G.ell(ctx, px, GY - 90, 68, 16, '#5c913b');
            G.ell(ctx, px - 32, GY - 86, 36, 12, '#6ca347');
            G.ell(ctx, px + 34, GY - 86, 36, 12, '#6ca347');
          });
        }
        break;
      }
      case 'sky': {
        // Cheerful hot air balloons floating in the sky!
        const bcols = ['#ff595e', '#ffd23f', '#9b5de5', '#2ec4b6'];
        for (let i = 0; i < 5; i++) {
          const x = 160 + i * 310, y = 210 + (i % 2) * 55, c = bcols[i % bcols.length];
          wrap(x, (px) => {
            G.circ(ctx, px, y, 36, c);
            G.ell(ctx, px, y, 16, 36, 'rgba(255,255,255,0.32)');
            G.line(ctx, px - 10, y + 34, px - 8, y + 52, '#8a5a2b', 2);
            G.line(ctx, px + 10, y + 34, px + 8, y + 52, '#8a5a2b', 2);
            G.fillRR(ctx, px - 11, y + 50, 22, 16, 3, '#c88a48');
          });
        }
        break;
      }
      case 'space': {
        // Little moon craters & glowing crystal spires along the lunar horizon
        for (let i = 0; i < 12; i++) {
          const x = (i / 12) * TW + r() * 50;
          wrap(x, (px) => {
            G.ell(ctx, px, GY - 6, 30, 10, '#493c78');
            if (i % 3 === 0) G.poly(ctx, [px - 8, GY - 8, px, GY - 54, px + 10, GY - 8], '#6cf4ff');
          });
        }
        break;
      }
      case 'monsterhills': {
        for (let i = 0; i < 9; i++) { const x = (i / 9) * TW + r() * 70; wrap(x, (px) => cactus(ctx, px, GY + 6, 0.75 + r() * 0.5)); }
        for (let i = 0; i < 7; i++) {
          const x = r() * TW;
          wrap(x, (px) => G.poly(ctx, [px - 34, GY + 4, px - 14, GY - 38, px + 18, GY - 28, px + 36, GY + 4], '#c97e48'));
        }
        break;
      }
      case 'snow':
        for (let i = 0; i < 26; i++) { const x = (i / 26) * TW + r() * 40; wrap(x, (px) => pine(ctx, px, GY + 2, 0.8 + r() * 0.7, '#2e6b4f', true)); }
        [[400, '#c0392b'], [1200, '#2f80ed']].forEach(([x, c]) => {
          G.fillRR(ctx, x, GY - 70, 100, 70, 3, '#8a5a2b', OUT, 3);
          G.poly(ctx, [x - 14, GY - 70, x + 50, GY - 120, x + 114, GY - 70], c, OUT, 3);
          G.poly(ctx, [x - 14, GY - 70, x + 50, GY - 120, x + 114, GY - 70, x + 100, GY - 66, x + 50, GY - 108, x, GY - 66], '#fff');
          G.fillRR(ctx, x + 38, GY - 40, 24, 40, 2, '#5a3a1a', OUT, 2);
          G.fillRR(ctx, x + 10, GY - 56, 18, 16, 2, '#ffe28a', OUT, 2);
        });
        break;
      case 'beach':
        for (let i = 0; i < 7; i++) {
          const x = (i / 7) * TW + r() * 80;
          wrap(x, (px) => {
            ctx.beginPath(); ctx.moveTo(px, GY); ctx.quadraticCurveTo(px + 20, GY - 70, px + 10, GY - 140); ctx.strokeStyle = '#a0703a'; ctx.lineWidth = 10; ctx.stroke();
            for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(px + 10, GY - 140); ctx.rotate(-2.6 + k * 0.7); G.ell(ctx, 32, 0, 36, 10, '#3fa34d'); ctx.restore(); }
          });
        }
        [[250, '#ff6b6b'], [650, '#4dabf7'], [1350, '#ffd43b']].forEach(([x, c]) => {
          G.fillRR(ctx, x, GY - 60, 60, 60, 3, '#fff', OUT, 2.5);
          for (let k = 0; k < 3; k++) G.fillRR(ctx, x + 6 + k * 18, GY - 60, 10, 60, 0, c);
          G.poly(ctx, [x - 8, GY - 60, x + 30, GY - 86, x + 68, GY - 60], c, OUT, 2.5);
        });
        break;
      case 'site': {
        [[300, 220], [1100, 260]].forEach(([x, h]) => {
          ctx.strokeStyle = '#f2b600'; ctx.lineWidth = 4;
          ctx.strokeRect(x - 10, GY - h, 20, h);
          for (let y = GY - h; y < GY; y += 20) { G.line(ctx, x - 10, y, x + 10, y + 20, '#f2b600', 3); }
          G.fillRR(ctx, x - 60, GY - h - 12, 220, 12, 2, '#f2b600', OUT, 2);
          G.fillRR(ctx, x - 70, GY - h - 4, 30, 20, 2, '#555');
          G.line(ctx, x + 120, GY - h, x + 120, GY - h + 90, OUT, 2);
          G.fillRR(ctx, x + 105, GY - h + 90, 30, 18, 2, '#c4532f', OUT, 2);
        });
        const bx = 650;
        G.fillRR(ctx, bx, GY - 150, 180, 150, 2, '#d8c3a5', OUT, 2.5);
        for (let y = GY - 140; y < GY; y += 30) for (let x = bx + 12; x < bx + 170; x += 34) G.fillRR(ctx, x, y, 20, 16, 2, '#7d8a99');
        for (let x = bx - 10; x <= bx + 190; x += 40) G.line(ctx, x, GY, x, GY - 170, '#8a939f', 3);
        for (let y = GY - 160; y < GY; y += 40) G.line(ctx, bx - 10, y, bx + 190, y, '#8a939f', 3);
        for (let i = 0; i < 6; i++) { const x = r() * TW; wrap(x, (px) => G.ell(ctx, px, GY, 60, 26, '#b08250')); }
        break;
      }
      case 'river': {
        // lighthouse & trees along the riverbank
        const lx = 520;
        G.poly(ctx, [lx - 26, GY, lx - 16, GY - 150, lx + 16, GY - 150, lx + 26, GY], '#ffffff');
        for (let s = 0; s < 3; s++) G.fillRR(ctx, lx - 22 + s * 2, GY - 40 - s * 44, 44 - s * 4, 18, 2, '#e63946');
        G.fillRR(ctx, lx - 20, GY - 168, 40, 20, 4, '#ffd23f');
        G.poly(ctx, [lx - 24, GY - 168, lx, GY - 188, lx + 24, GY - 168], '#e63946');
        for (let i = 0; i < 12; i++) { const x = (i / 12) * TW + r() * 50; if (Math.abs(x - lx) > 80) wrap(x, (px) => tree(ctx, px, GY, 0.75 + r() * 0.4)); }
        break;
      }
      case 'undersea': {
        // coral formations & swaying kelp silhouettes
        const cols = ['#ff6fae', '#ff8c1a', '#9b5de5', '#2ec4b6', '#ffd23f'];
        for (let i = 0; i < 20; i++) {
          const x = (i / 20) * TW + r() * 40, h = 45 + r() * 80, c = cols[i % cols.length];
          wrap(x, (px) => {
            if (i % 2 === 0) {
              for (let k = -1; k <= 1; k++) G.fillRR(ctx, px + k * 12 - 5, GY - h + Math.abs(k) * 18, 10, h - Math.abs(k) * 18, 5, c);
            } else {
              G.ell(ctx, px, GY - h * 0.4, 24, h * 0.45, '#1b9e77');
            }
          });
        }
        // sunken galleon silhouette in mid-distance
        const sx = 950;
        G.poly(ctx, [sx - 90, GY - 34, sx + 95, GY - 44, sx + 72, GY + 4, sx - 76, GY + 4], '#36587a');
        G.line(ctx, sx - 10, GY - 38, sx - 16, GY - 135, '#36587a', 7);
        G.line(ctx, sx + 42, GY - 40, sx + 46, GY - 110, '#36587a', 6);
        break;
      }
    }
  }

  // ---------- Per-frame drawing ----------
  W.drawSky = function (ctx, camX) {
    const b = W.bg;
    if (W.tileS !== G.S) W.buildTiles();
    const g = ctx.createLinearGradient(0, 0, 0, 490);
    g.addColorStop(0, b.sky[0]); g.addColorStop(1, b.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, G.W, G.H);

    if (b.undersea) {
      // Shimmering underwater sunbeams & rising bubbles
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 290 - camX * 0.08) % (G.W + 300) + (G.W + 300)) % (G.W + 300) - 150;
        ctx.globalAlpha = 0.08 + Math.sin(G.time * 1.4 + i) * 0.03;
        G.poly(ctx, [bx, 0, bx + 90, 0, bx + 220, 470, bx + 40, 470], '#b8f2ff');
      }
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 22; i++) {
        const ux = ((G.hash(i * 19) * 1800 - camX * 0.2) % G.W + G.W) % G.W;
        const uy = 440 - ((G.time * (25 + (i % 5) * 10) + i * 67) % 430);
        G.circ(ctx, ux, uy, 3 + (i % 4) * 2, null, '#d8f6ff', 1.8);
      }
      ctx.restore();
      drawTile(ctx, W.tiles.far, camX * 0.15);
      drawTile(ctx, W.tiles.mid, camX * 0.45);
      return;
    }

    if (b.stars) {
      for (let i = 0; i < 26; i++) {
        const sx = (G.hash(i * 7) * 2400 - camX * 0.02) % G.W, sy = G.hash(i * 13) * 200 + 10, ss = 2 + G.hash(i) * 3;
        ctx.globalAlpha = 0.5 + Math.sin(G.time * 2 + i) * 0.3;
        G.starPath(ctx, (sx + G.W) % G.W, sy, ss * 1.6, ss * 0.6, 4); ctx.fillStyle = '#fff'; ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (b.sun) {
      const sx = G.W - 170, sy = 110;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(G.time * 0.2);
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); G.fillRR(ctx, 52, -5, 22, 10, 5, b.pale ? 'rgba(255,250,210,0.6)' : '#ffe066'); }
      ctx.restore();
      G.circ(ctx, sx, sy, 44, b.pale ? '#fffbe0' : '#ffd43b');
      G.circ(ctx, sx - 14, sy - 6, 5, '#7a5a00'); G.circ(ctx, sx + 14, sy - 6, 5, '#7a5a00');
      ctx.beginPath(); ctx.arc(sx, sy + 6, 16, 0.2, Math.PI - 0.2); ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
    }
    if (!b.spaceMode) for (const c of W.clouds) {
      c.x += c.v * (1 / 60);
      const x = ((c.x - camX * 0.06) % 2400 + 2400) % 2400 - 200;
      if (x > G.W + 200) continue;
      const s = c.s;
      ctx.fillStyle = W.bgId === 'mud' ? '#f0f3f5' : '#fff';
      G.ell(ctx, x, c.y, 60 * s, 24 * s, ctx.fillStyle);
      G.circ(ctx, x - 25 * s, c.y - 12 * s, 26 * s, ctx.fillStyle);
      G.circ(ctx, x + 15 * s, c.y - 20 * s, 32 * s, ctx.fillStyle);
    }
    drawTile(ctx, W.tiles.far, camX * 0.15);
    drawTile(ctx, W.tiles.mid, camX * 0.45);
  };
  function drawTile(ctx, tile, off) {
    let x = -(((off % TW) + TW) % TW);
    for (; x < G.W; x += TW) ctx.drawImage(tile, x, TY0, TW, TY1 - TY0);
  }

  function fillRibbon(ctx, x0, x1, yTopOff, yBotOff, col) {
    if (!W.bg || !W.bg.hills) {
      ctx.fillStyle = col;
      ctx.fillRect(x0, yTopOff, x1 - x0, yBotOff - yTopOff);
      return;
    }
    ctx.beginPath();
    const step = 20;
    ctx.moveTo(x0, yTopOff + W.elevAt(x0));
    for (let x = x0 + step; x < x1; x += step) ctx.lineTo(x, yTopOff + W.elevAt(x));
    ctx.lineTo(x1, yTopOff + W.elevAt(x1));
    ctx.lineTo(x1, yBotOff + W.elevAt(x1));
    for (let x = x1 - step; x > x0; x -= step) ctx.lineTo(x, yBotOff + W.elevAt(x));
    ctx.lineTo(x0, yBotOff + W.elevAt(x0));
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  }

  // Draw High Street shops & biome sub-area signposts!
  function drawHighStreetShop(ctx, x, y, idx) {
    const shops = [
      { name: 'BAKERY', body: '#fff1d6', roof: '#e63946', stripe: '#ffffff' },
      { name: 'TOY SHOP', body: '#e3f4ff', roof: '#7b5cd6', stripe: '#ffd23f' },
      { name: 'ICE CREAM', body: '#ffe4f0', roof: '#ff6fae', stripe: '#ffffff' },
      { name: 'BOOK SHOP', body: '#e4fae8', roof: '#2fb34a', stripe: '#fff6d6' }
    ];
    const sh = shops[idx % shops.length];
    G.fillRR(ctx, x, y - 128, 134, 128, 6, sh.body);
    G.fillRR(ctx, x - 4, y - 138, 142, 26, 6, sh.roof);
    G.txt(ctx, sh.name, x + 67, y - 124, 15, '#ffffff');
    // striped awning
    for (let k = 0; k < 7; k++) {
      G.fillRR(ctx, x + 3 + k * 18.5, y - 88, 18.5, 18, 4, k % 2 ? sh.stripe : sh.roof);
    }
    // shop window & door
    G.fillRR(ctx, x + 12, y - 62, 66, 44, 5, '#bfe6ff');
    G.fillRR(ctx, x + 90, y - 64, 32, 64, 4, sh.roof);
    G.circ(ctx, x + 116, y - 30, 3, '#ffd23f');
  }

  W.areaAt = function (x, startX, endX) {
    const list = W.AREAS[W.bgId] || ['EXPLORE'];
    const span = Math.max(1000, (endX || 8000) - (startX || 300));
    const t = G.clamp((x - (startX || 300)) / span, 0, 0.999);
    return list[Math.floor(t * list.length)];
  };

  // Verge (grass/pavement strip behind the road) – world space
  W.drawVerge = function (ctx, camX, levelInfo) {
    const b = W.bg, x0 = camX - 30, x1 = camX + G.W + 30;
    // Deep earth fill under hills so lifting hills never exposes sky underneath
    if (b.hills) fillRibbon(ctx, x0, x1, W.VERGE_TOP, G.H + 120, b.fg);
    fillRibbon(ctx, x0, x1, W.VERGE_TOP, G.ROAD_TOP, b.vergeTop);
    fillRibbon(ctx, x0, x1, W.VERGE_TOP + 14, G.ROAD_TOP, b.verge);

    const sX = (levelInfo && levelInfo.startX) || 300;
    const eX = (levelInfo && levelInfo.turnX) || (levelInfo && levelInfo.finishX) || 8000;
    const areas = W.AREAS[W.bgId] || [];

    // Sub-area roadside welcome signposts!
    for (let ai = 0; ai < areas.length; ai++) {
      const sx = sX + 260 + ((eX - sX - 400) * ai) / Math.max(1, areas.length);
      if (sx > x0 - 140 && sx < x1 + 140) {
        const ey = W.elevAt(sx);
        const py = W.VERGE_TOP + 12 + ey;
        if (W.bgId === 'jurassic' && ai === 0) {
          // Iconic Dino Park Entrance Arch with glowing torches!
          G.fillRR(ctx, sx - 96, py - 150, 22, 160, 5, '#6b4226');
          G.fillRR(ctx, sx + 74, py - 150, 22, 160, 5, '#6b4226');
          G.fillRR(ctx, sx - 108, py - 168, 216, 44, 12, '#8a5a2b', '#ffd23f', 3);
          G.txt(ctx, 'DINO PARK', sx, py - 145, 24, '#ffd23f');
          for (const tx of [sx - 85, sx + 85]) {
            G.circ(ctx, tx, py - 178, 13, '#ff6b1a');
            G.circ(ctx, tx, py - 180 + Math.sin(G.time * 12) * 2, 7, '#fff6a0');
          }
        } else {
          G.fillRR(ctx, sx - 5, py - 68, 10, 74, 3, '#8a5a2b');
          G.fillRR(ctx, sx - 82, py - 92, 164, 36, 12, '#fff9e6', '#ffb400', 3);
          G.txt(ctx, areas[ai], sx, py - 73, 16, '#5a3fa0');
        }
      }
    }

    const step = 120;
    for (let x = Math.floor(x0 / step) * step; x < x1; x += step) {
      const h = G.hash(x);
      const ey = W.elevAt(x);
      const vy = W.VERGE_TOP + ey;
      switch (W.bgId) {
        case 'town': {
          const area = W.areaAt(x, sX, eX);
          if (area === 'HIGH STREET') {
            if (((x / step) | 0) % 2 === 0) drawHighStreetShop(ctx, x - 10, vy + 14, (x / 240) | 0);
            else if (h < 0.45) {
              // Classic red British post box!
              G.fillRR(ctx, x + 30, vy - 26, 22, 44, 8, '#e63946');
              G.fillRR(ctx, x + 28, vy - 28, 26, 7, 3, '#c92a37');
              G.fillRR(ctx, x + 35, vy - 16, 12, 4, 1, '#222');
            }
          } else if (h < 0.5) {
            G.line(ctx, x, vy + 30, x, vy - 60, '#5b6370', 5);
            G.fillRR(ctx, x - 4, vy - 70, 22, 8, 3, '#5b6370');
            G.circ(ctx, x + 14, vy - 60, 6, '#fff7b0');
          }
          for (let k = 0; k < 4; k++) G.line(ctx, x + k * 30, vy + 16, x + k * 30, G.ROAD_TOP + ey, 'rgba(0,0,0,0.12)', 2);
          break;
        }
        case 'farm':
          G.fillRR(ctx, x - 4, vy - 30, 8, 46, 2, '#a0703a', OUT, 1.5);
          G.line(ctx, x, vy - 22, x + step, W.VERGE_TOP + W.elevAt(x + step) - 22, '#a0703a', 5);
          G.line(ctx, x, vy - 6, x + step, W.VERGE_TOP + W.elevAt(x + step) - 6, '#a0703a', 5);
          if (h > 0.6) flower(ctx, x + 60, vy + 20, h);
          break;
        case 'dirttrack':
          if (h < 0.55) {
            // red/white track hay/tyre stack marker
            G.fillRR(ctx, x + 20, vy - 8, 44, 24, 6, ((x / step) | 0) % 2 ? '#e63946' : '#ffffff');
          }
          break;
        case 'monsterhills':
          if (h > 0.62) cactus(ctx, x + 45, vy + 16, 0.55);
          break;
        case 'snow':
          G.ell(ctx, x + h * 60, vy + 4, 40, 14, '#fff');
          break;
        case 'beach':
        case 'river':
          if (h > 0.7) G.ell(ctx, x + 40, vy + 22, 10, 6, '#ffb3c1', OUT, 1.5);
          if (h < 0.25) { G.starPath(ctx, x + 80, vy + 24, 9, 4, 5); ctx.fillStyle = '#ff9f43'; ctx.fill(); }
          break;
        case 'undersea':
          if (h > 0.45) {
            const sway = Math.sin(G.time * 2 + x * 0.02) * 8;
            for (let k = 0; k < 3; k++) {
              ctx.beginPath(); ctx.moveTo(x + 20 + k * 10, vy + 26);
              ctx.quadraticCurveTo(x + 20 + k * 10 + sway, vy - 10, x + 20 + k * 10 - sway * 0.5, vy - 44 - k * 8);
              ctx.strokeStyle = '#25a87a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
            }
          }
          break;
        case 'site':
          if (h < 0.6) {
            G.line(ctx, x + 4, vy + 10, x + 4, vy - 30, '#888', 4);
            G.line(ctx, x + 96, vy + 10, x + 96, vy - 30, '#888', 4);
            for (let k = 0; k < 5; k++) G.fillRR(ctx, x + 4 + k * 18, vy - 26, 18, 12, 0, k % 2 ? '#fff' : '#e63946');
          }
          break;
        case 'sky':
          G.circ(ctx, x + h * 40, vy + 18, 22 + h * 14, 'rgba(255,255,255,0.85)');
          G.circ(ctx, x + h * 40 + 24, vy + 22, 16 + h * 8, 'rgba(255,255,255,0.85)');
          break;
        case 'space':
          if (h > 0.55) G.ell(ctx, x + 36, vy + 18, 20, 7, '#4c3e82');
          if (h < 0.3) G.starPath(ctx, x + 76, vy + 14, 7, 3, 4), (ctx.fillStyle = '#6cf4ff'), ctx.fill();
          break;
        default:
          if (h > 0.5) bush(ctx, x + h * 50, vy + 10, W.bgId === 'mud' ? '#6f8a3a' : '#3e8f3a');
          if (h < 0.3) flower(ctx, x + 90, vy + 22, h);
      }
    }
  };
  function flower(ctx, x, y, h) {
    const c = ['#ff6b6b', '#ffd43b', '#f783ac', '#fff'][Math.floor(h * 4) % 4];
    G.line(ctx, x, y, x, y - 12, '#3a8f3a', 2);
    for (let i = 0; i < 5; i++) G.circ(ctx, x + Math.cos(i * 1.26) * 5, y - 14 + Math.sin(i * 1.26) * 5, 3.5, c);
    G.circ(ctx, x, y - 14, 3, '#ffb300');
  }
  function bush(ctx, x, y, c) {
    G.circ(ctx, x - 16, y, 16, c); G.circ(ctx, x + 14, y, 18, c); G.circ(ctx, x, y - 10, 20, G.shade(c, 0.1));
  }

  // Road / Water / Seabed surface – world space
  W.drawRoad = function (ctx, camX, segments) {
    const x0 = camX - 40, x1 = camX + G.W + 40;
    const T = G.ROAD_TOP, B = G.ROAD_BOT, mid = (T + B) / 2;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      const a = Math.max(s.x0, x0), b2 = Math.min(s.x1, x1);
      if (a >= b2) continue;
      const t = TERR[s.terrain] || TERR.road;
      fillRibbon(ctx, a, b2, T, B, t.base);
      fillRibbon(ctx, a, b2, T, T + 8, t.edge);
      fillRibbon(ctx, a, b2, B - 6, B, t.edge);
      switch (s.terrain) {
        case 'road': {
          fillRibbon(ctx, a, b2, T + 16, T + 20, '#fff');
          fillRibbon(ctx, a, b2, B - 18, B - 14, '#fff');
          for (let x = Math.floor(a / 120) * 120; x < b2; x += 120) {
            const xa = Math.max(x, a), xb = Math.min(x + 60, b2);
            if (xb > xa) fillRibbon(ctx, xa, xb, mid - 4, mid + 4, '#ffd43b');
          }
          break;
        }
        case 'dirt':
          fillRibbon(ctx, a, b2, T + 40, T + 66, 'rgba(90,55,25,0.18)');
          fillRibbon(ctx, a, b2, B - 70, B - 44, 'rgba(90,55,25,0.18)');
          pebbles(ctx, a, b2, '#8d6440', 50);
          break;
        case 'water': {
          fillRibbon(ctx, a, b2, T + 24, B - 24, '#1e86d4');
          for (let x = Math.floor(a / 90) * 90; x < b2; x += 90) {
            const h = G.hash(x * 3);
            const drift = Math.sin(G.time * 2.4 + h * 6) * 16;
            const wy = T + 26 + h * (B - T - 52);
            G.line(ctx, x + drift, wy, x + 34 + drift, wy, 'rgba(255,255,255,0.52)', 3.5);
          }
          break;
        }
        case 'seabed': {
          ctx.strokeStyle = 'rgba(165,125,55,0.38)'; ctx.lineWidth = 3;
          for (let x = Math.floor(a / 75) * 75; x < b2; x += 75) {
            const h = G.hash(x * 5);
            ctx.beginPath(); ctx.arc(x, T + 36 + h * 145, 22, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
            if (h > 0.72) { G.starPath(ctx, x + 28, T + 30 + h * 150, 10, 4.5, 5); ctx.fillStyle = '#ff7b54'; ctx.fill(); }
          }
          break;
        }
        case 'snow':
          fillRibbon(ctx, a, b2, T + 50, T + 66, 'rgba(150,175,200,0.35)');
          fillRibbon(ctx, a, b2, B - 66, B - 50, 'rgba(150,175,200,0.35)');
          for (let x = Math.floor(a / 40) * 40; x < b2; x += 40) { const h = G.hash(x * 3); if (h > 0.6) G.circ(ctx, x, T + 20 + h * 170 + W.elevAt(x), 2, '#fff'); }
          break;
        case 'mud': case 'deepmud': {
          const deep = s.terrain === 'deepmud';
          for (let x = Math.floor(a / 90) * 90; x < b2; x += 90) {
            const h = G.hash(x * 7), ey = W.elevAt(x);
            G.ell(ctx, x + 30, T + 30 + h * 150 + ey, 34 + h * 20, 10 + h * 6, deep ? '#3a240f' : '#553517');
            G.ell(ctx, x + 20, T + 27 + h * 150 + ey, 12, 3, 'rgba(255,255,255,0.18)');
            if (deep) { const bb = (G.time * 0.8 + h) % 1; G.circ(ctx, x + 60, T + 100 + h * 60 + ey, 4 + bb * 6, null, 'rgba(255,255,255,' + (0.3 * (1 - bb)) + ')', 2); }
          }
          break;
        }
        case 'sand':
          ctx.strokeStyle = 'rgba(190,150,80,0.45)'; ctx.lineWidth = 3;
          for (let x = Math.floor(a / 70) * 70; x < b2; x += 70) { const h = G.hash(x * 5); ctx.beginPath(); ctx.arc(x, T + 40 + h * 140 + W.elevAt(x), 20, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
          break;
        case 'ford': {
          // Shallow sparkling river ford with visible smooth riverbed stones!
          fillRibbon(ctx, a, b2, T + 18, B - 18, 'rgba(72,188,248,0.82)');
          for (let x = Math.floor(a / 75) * 75; x < b2; x += 75) {
            const h = G.hash(x * 9), ey = W.elevAt(x);
            G.ell(ctx, x + 20, T + 34 + h * 140 + ey, 16, 8, 'rgba(130,115,92,0.55)');
            const dr = Math.sin(G.time * 3 + h * 6) * 14;
            G.line(ctx, x + dr, T + 26 + h * 150 + ey, x + 28 + dr, T + 26 + h * 150 + ey, 'rgba(255,255,255,0.65)', 3);
          }
          break;
        }
        case 'rocks': {
          // Chunky boulder-strewn rock-crawling terrain!
          for (let x = Math.floor(a / 65) * 65; x < b2; x += 65) {
            const h = G.hash(x * 13), ey = W.elevAt(x);
            const ry = T + 30 + h * 145 + ey;
            G.ell(ctx, x + 24, ry, 24 + h * 12, 13 + h * 6, '#949ca6', '#5e656e', 2.5);
            G.ell(ctx, x + 18, ry - 4, 10, 5, 'rgba(255,255,255,0.22)');
          }
          break;
        }
        case 'quicksand': {
          // Swirling bubbling golden quicksand!
          for (let x = Math.floor(a / 95) * 95; x < b2; x += 95) {
            const h = G.hash(x * 17), ey = W.elevAt(x);
            const qx = x + 36, qy = T + 38 + h * 135 + ey;
            const pul = (G.time * 0.9 + h) % 1;
            G.ell(ctx, qx, qy, 34, 13, '#bd892c');
            G.ell(ctx, qx, qy, 20, 7, '#a3711f');
            G.circ(ctx, qx + (h - 0.5) * 26, qy - pul * 8, 4 + pul * 7, null, 'rgba(255,240,180,' + (0.65 * (1 - pul)) + ')', 2.5);
          }
          break;
        }
        case 'sky': {
          for (let x = Math.floor(a / 130) * 130; x < b2; x += 130) {
            const h = G.hash(x * 7);
            const sx = x - ((G.time * 70) % 130);
            G.line(ctx, sx, T + 34 + h * 150, sx + 48, T + 34 + h * 150, 'rgba(255,255,255,0.55)', 3.5);
          }
          break;
        }
        case 'space': {
          for (let x = Math.floor(a / 80) * 80; x < b2; x += 80) {
            const h = G.hash(x * 11);
            G.circ(ctx, x + h * 40, T + 24 + h * 165, 2 + (h > 0.7 ? 2 : 0), h > 0.5 ? '#ffe680' : '#a8e8ff');
          }
          break;
        }
      }
      if (i > 0 && s.x0 >= x0 && s.x0 <= x1) {
        const ey = W.elevAt(s.x0);
        for (let y = T; y < B; y += 22) G.circ(ctx, s.x0, y + 11 + ey, 14 + G.hash(y + s.x0) * 8, t.base);
      }
    }
  };
  function pebbles(ctx, a, b, col, step) {
    for (let x = Math.floor(a / step) * step; x < b; x += step) {
      const h = G.hash(x * 11);
      G.ell(ctx, x + h * 30, G.ROAD_TOP + 20 + h * 180 + W.elevAt(x), 4 + h * 3, 3, col);
    }
  }

  W.drawForeground = function (ctx, camX) {
    const b = W.bg, x0 = camX - 30, x1 = camX + G.W + 30;
    fillRibbon(ctx, x0, x1, G.ROAD_BOT, G.H + 130, b.fg);
    fillRibbon(ctx, x0, x1, G.ROAD_BOT, G.ROAD_BOT + 6, G.shade(b.fg, -0.12));
    for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) {
      const h = G.hash(x * 13), ey = W.elevAt(x);
      if (W.bgId === 'undersea') {
        if (h > 0.55) G.circ(ctx, x + 20, G.ROAD_BOT + 24 + ey, 12, ['#ff6fae', '#ffd23f', '#2ec4b6'][(x / 60) % 3 | 0]);
        continue;
      }
      if (W.bgId === 'sky') {
        G.circ(ctx, x + 20, G.ROAD_BOT + 26 + ey, 22 + h * 12, 'rgba(255,255,255,0.9)');
        continue;
      }
      if (W.bgId === 'space') {
        if (h > 0.5) G.ell(ctx, x + 22, G.ROAD_BOT + 26 + ey, 16, 6, '#504578');
        continue;
      }
      if (W.bgId === 'snow' || W.bgId === 'beach' || W.bgId === 'site' || W.bgId === 'monsterhills') {
        if (h > 0.7) G.ell(ctx, x, G.ROAD_BOT + 26 + h * 20 + ey, 10, 4, G.shade(b.fg, -0.08));
        continue;
      }
      if (h > 0.4) { for (let k = -1; k <= 1; k++) G.line(ctx, x + k * 5, G.ROAD_BOT + 30 + h * 10 + ey, x + k * 8, G.ROAD_BOT + 16 + h * 10 + ey, G.shade(b.fg, -0.2), 3); }
      if (h > 0.85) flower(ctx, x + 20, G.ROAD_BOT + 40 + ey, h);
    }
  };

  // River / chasm gap across the road – world space
  W.drawGap = function (ctx, gp) {
    const top = W.VERGE_TOP, bot = G.H;
    const x0 = gp.x0, x1 = gp.x1;
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x0 - 10, top, 14, bot - top); ctx.fillRect(x1 - 4, top, 14, bot - top);
    const g = ctx.createLinearGradient(0, top, 0, bot);
    const icy = gp.icy;
    g.addColorStop(0, icy ? '#bfe7ff' : '#4fb3f6'); g.addColorStop(1, icy ? '#7ac4ef' : '#1e78c8');
    ctx.fillStyle = g; ctx.fillRect(x0 + 4, top, x1 - x0 - 8, bot - top);
    for (let i = 0; i < 10; i++) {
      const y = top + 20 + i * 30, off = ((G.time * 40 + i * 37) % (x1 - x0 - 40));
      G.line(ctx, x0 + 14 + off, y, x0 + 34 + off, y, 'rgba(255,255,255,0.55)', 3);
    }
    if (icy) for (let i = 0; i < 5; i++) G.ell(ctx, x0 + 30 + ((i * 53) % (x1 - x0 - 60)), top + 40 + i * 55, 22, 8, 'rgba(255,255,255,0.8)');
    ctx.fillStyle = W.bg.vergeTop;
    ctx.fillRect(x0 - 14, top - 4, 10, bot - top + 4); ctx.fillRect(x1 + 4, top - 4, 10, bot - top + 4);
  };
})();
