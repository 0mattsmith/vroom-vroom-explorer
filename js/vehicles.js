/* Vroom Vroom Explorer - vehicles: geometry (for touch targets) and drawing */
(function () {
  'use strict';
  const OUT = '#2b2b38';
  const GLASS = '#bfe6ff';

  // ---------- Geometry ----------
  // Returns positions in local space: origin = ground under vehicle centre, facing right, y negative = up.
  G.vehGeo = function (vid, sizeIdx) {
    const mul = G.SIZES[sizeIdx || 0].mul;
    let g;
    switch (vid) {
      case 'car': {
        const R = 20 * mul, ay = -R;
        g = { R, wheels: [{ x: -52, r: R }, { x: 54, r: R }], back: -92, front: 94, top: ay - 76,
          driver: { x: 6, y: ay - 52 }, seats: [{ x: -26, y: ay - 52 }, { x: -44, y: ay - 50 }],
          fuel: { x: -66, y: ay - 26 }, light: { x: 84, y: ay - 22 }, body: { x0: -86, x1: 88, y0: ay - 36, y1: ay + 6 } };
        break;
      }
      case 'jeep': {
        const R = 23 * mul, ay = -R;
        g = { R, wheels: [{ x: -56, r: R }, { x: 58, r: R }], back: -104, front: 96, top: ay - 84,
          driver: { x: 4, y: ay - 56 }, seats: [{ x: -26, y: ay - 56 }, { x: -52, y: ay - 56 }, { x: -76, y: ay - 56 }],
          fuel: { x: -74, y: ay - 26 }, light: { x: 88, y: ay - 26 }, body: { x0: -92, x1: 92, y0: ay - 40, y1: ay + 8 } };
        break;
      }
      case 'tractor': {
        const Rr = 34 * mul, Rf = 19 * mul;
        const ch = -Rr - 8;
        g = { R: Rr, Rf, wheels: [{ x: -30, r: Rr }, { x: 64, r: Rf }], trailerWheel: { x: -168, r: 16 * mul }, back: -226, front: 96, top: ch - 104,
          ch, driver: { x: -22, y: ch - 60 }, seats: [{ x: -196, y: -16 * mul * 2 - 52 }, { x: -168, y: -16 * mul * 2 - 52 }, { x: -140, y: -16 * mul * 2 - 52 }],
          fuel: { x: 30, y: ch - 14 }, light: { x: 90, y: ch - 16 }, body: { x0: -60, x1: 90, y0: ch - 30, y1: ch + 10 } };
        break;
      }
      case 'dirtbike': {
        const R = 21 * mul, ay = -R;
        g = { R, wheels: [{ x: -44, r: R }, { x: 46, r: R }], back: -66, front: 70, top: ay - 100,
          hip: { x: -8, y: ay - 44 }, driver: { x: 0, y: ay - 90 }, seats: [{ x: -34, y: ay - 42 }],
          fuel: { x: 6, y: ay - 46 }, light: { x: 52, y: ay - 52 }, body: { x0: -40, x1: 40, y0: ay - 50, y1: ay - 10 } };
        break;
      }
      case 'roadbike': {
        const R = 19 * mul, ay = -R;
        g = { R, wheels: [{ x: -46, r: R }, { x: 48, r: R }], back: -70, front: 74, top: ay - 92,
          hip: { x: -10, y: ay - 36 }, driver: { x: -2, y: ay - 82 }, seats: [{ x: -36, y: ay - 34 }],
          fuel: { x: 6, y: ay - 44 }, light: { x: 60, y: ay - 36 }, body: { x0: -44, x1: 60, y0: ay - 46, y1: ay - 6 } };
        break;
      }
      case 'quad': {
        const R = 20 * mul, ay = -R;
        g = { R, wheels: [{ x: -42, r: R }, { x: 44, r: R }], back: -72, front: 74, top: ay - 96,
          hip: { x: -6, y: ay - 38 }, driver: { x: 2, y: ay - 84 }, seats: [{ x: -30, y: ay - 36 }],
          fuel: { x: 12, y: ay - 40 }, light: { x: 66, y: ay - 26 }, body: { x0: -66, x1: 68, y0: ay - 36, y1: ay - 4 } };
        break;
      }
      case 'atv': {
        const R = 23 * mul, ay = -R;
        g = { R, wheels: [{ x: -56, r: R }, { x: 58, r: R }], back: -94, front: 96, top: ay - 96,
          driver: { x: 8, y: ay - 58 }, seats: [{ x: -20, y: ay - 58 }],
          fuel: { x: -66, y: ay - 26 }, light: { x: 86, y: ay - 26 }, body: { x0: -88, x1: 90, y0: ay - 36, y1: ay + 4 } };
        break;
      }
      case 'bmx': {
        const R = 19 * mul, ay = -R;
        g = { R, wheels: [{ x: -40, r: R }, { x: 42, r: R }], back: -62, front: 66, top: ay - 96,
          hip: { x: -8, y: ay - 40 }, driver: { x: 0, y: ay - 86 }, seats: [{ x: -32, y: ay - 38 }],
          fuel: { x: 4, y: ay - 32 }, light: { x: 44, y: ay - 52 }, body: { x0: -40, x1: 42, y0: ay - 44, y1: ay - 10 } };
        break;
      }
      case 'crawler': {
        const R = 28 * mul, ay = -R, by = ay - 18;
        g = { R, wheels: [{ x: -62, r: R }, { x: 64, r: R }], back: -108, front: 112, top: by - 82, by,
          driver: { x: 10, y: by - 54 }, seats: [{ x: -20, y: by - 54 }, { x: -48, y: by - 54 }, { x: -74, y: by - 54 }],
          fuel: { x: -80, y: by - 24 }, light: { x: 102, y: by - 24 }, winch: { x: 108, y: by - 8 },
          body: { x0: -98, x1: 100, y0: by - 38, y1: by + 6 } };
        break;
      }
      case 'monster': {
        const R = 36 * mul, ay = -R, by = ay - 30;
        g = { R, wheels: [{ x: -62, r: R }, { x: 64, r: R }], back: -112, front: 112, top: by - 80, by,
          driver: { x: 18, y: by - 52 }, seats: [{ x: -8, y: by - 52 }],
          fuel: { x: -80, y: by - 22 }, light: { x: 100, y: by - 20 }, body: { x0: -106, x1: 106, y0: by - 38, y1: by + 6 } };
        break;
      }
      case 'raft': {
        g = { R: 22, wheels: [], back: -96, front: 96, top: -98,
          driver: { x: 18, y: -56 }, seats: [{ x: -18, y: -56 }, { x: -50, y: -56 }],
          fuel: { x: -70, y: -14 }, light: { x: 82, y: -18 }, body: { x0: -92, x1: 92, y0: -26, y1: 4 } };
        break;
      }
      case 'rowboat': {
        g = { R: 22, wheels: [], back: -96, front: 102, top: -90,
          driver: { x: 10, y: -58 }, seats: [{ x: -26, y: -56 }, { x: -56, y: -56 }],
          fuel: { x: -70, y: -18 }, light: { x: 92, y: -30 }, body: { x0: -92, x1: 98, y0: -38, y1: 4 } };
        break;
      }
      case 'canoe': {
        g = { R: 22, wheels: [], back: -106, front: 108, top: -88,
          driver: { x: 16, y: -56 }, seats: [{ x: -24, y: -56 }, { x: -58, y: -56 }],
          fuel: { x: -74, y: -18 }, light: { x: 96, y: -34 }, body: { x0: -102, x1: 104, y0: -36, y1: 4 } };
        break;
      }
      case 'kayak': {
        g = { R: 22, wheels: [], back: -98, front: 102, top: -86,
          driver: { x: 4, y: -54 }, seats: [{ x: -34, y: -54 }],
          fuel: { x: -64, y: -16 }, light: { x: 90, y: -20 }, body: { x0: -94, x1: 98, y0: -28, y1: 4 } };
        break;
      }
      case 'jetski': {
        g = { R: 22, wheels: [], back: -84, front: 92, top: -104,
          hip: { x: -12, y: -40 }, driver: { x: -4, y: -86 }, seats: [{ x: -38, y: -38 }],
          fuel: { x: 14, y: -38 }, light: { x: 76, y: -30 }, body: { x0: -80, x1: 88, y0: -42, y1: 4 } };
        break;
      }
      case 'speedboat': {
        g = { R: 24, wheels: [], back: -110, front: 112, top: -92,
          driver: { x: 14, y: -58 }, seats: [{ x: -20, y: -58 }, { x: -52, y: -58 }],
          fuel: { x: -82, y: -28 }, light: { x: 100, y: -32 }, body: { x0: -102, x1: 108, y0: -42, y1: 4 } };
        break;
      }
      case 'submarine': {
        g = { R: 26, wheels: [], back: -116, front: 108, top: -118,
          driver: { x: 34, y: -52 }, seats: [{ x: -6, y: -52 }, { x: -42, y: -52 }],
          fuel: { x: -78, y: -48 }, light: { x: 102, y: -44 }, body: { x0: -106, x1: 104, y0: -82, y1: -4 } };
        break;
      }
      case 'biplane': {
        g = { R: 22, wheels: [], back: -104, front: 106, top: -104,
          driver: { x: 8, y: -64 }, seats: [{ x: -26, y: -64 }],
          fuel: { x: -64, y: -42 }, light: { x: 96, y: -44 }, body: { x0: -88, x1: 88, y0: -60, y1: -22 } };
        break;
      }
      case 'propplane': {
        g = { R: 22, wheels: [], back: -108, front: 110, top: -98,
          driver: { x: 16, y: -58 }, seats: [{ x: -18, y: -58 }],
          fuel: { x: -62, y: -40 }, light: { x: 98, y: -40 }, body: { x0: -92, x1: 94, y0: -60, y1: -20 } };
        break;
      }
      case 'helicopter': {
        g = { R: 24, wheels: [], back: -114, front: 102, top: -116,
          driver: { x: 24, y: -58 }, seats: [{ x: -10, y: -58 }],
          fuel: { x: -56, y: -42 }, light: { x: 92, y: -42 }, body: { x0: -52, x1: 92, y0: -76, y1: -20 } };
        break;
      }
      case 'jet': {
        g = { R: 22, wheels: [], back: -112, front: 114, top: -94,
          driver: { x: 14, y: -60 }, seats: [{ x: -18, y: -58 }],
          fuel: { x: -66, y: -42 }, light: { x: 104, y: -38 }, body: { x0: -96, x1: 104, y0: -58, y1: -22 } };
        break;
      }
      case 'rocket': {
        g = { R: 24, wheels: [], back: -114, front: 114, top: -96,
          driver: { x: 28, y: -50 }, seats: [{ x: -8, y: -50 }],
          fuel: { x: -68, y: -48 }, light: { x: 106, y: -48 }, body: { x0: -88, x1: 98, y0: -78, y1: -18 } };
        break;
      }
      case 'shuttle': {
        g = { R: 24, wheels: [], back: -114, front: 116, top: -104,
          driver: { x: 36, y: -56 }, seats: [{ x: 2, y: -54 }],
          fuel: { x: -72, y: -42 }, light: { x: 108, y: -42 }, body: { x0: -94, x1: 104, y0: -72, y1: -20 } };
        break;
      }
      case 'ufo': {
        g = { R: 24, wheels: [], back: -106, front: 106, top: -108,
          driver: { x: 14, y: -74 }, seats: [{ x: -20, y: -74 }],
          fuel: { x: -64, y: -44 }, light: { x: 96, y: -44 }, body: { x0: -98, x1: 98, y0: -58, y1: -22 } };
        break;
      }
      case 'starfighter': {
        g = { R: 24, wheels: [], back: -116, front: 118, top: -98,
          driver: { x: 16, y: -58 }, seats: [{ x: -18, y: -58 }],
          fuel: { x: -72, y: -42 }, light: { x: 110, y: -40 }, body: { x0: -96, x1: 108, y0: -62, y1: -20 } };
        break;
      }
    }
    const EYES = {
      car: [62, -24, 11], jeep: [68, -30, 11], tractor: [62, 0, 10], bmx: [36, -54, 7],
      dirtbike: [38, -58, 7], roadbike: [42, -32, 8], quad: [44, -28, 8], atv: [68, -18, 9],
      crawler: [78, 0, 11], monster: [80, 0, 12],
      raft: [76, -14, 9], rowboat: [76, -24, 10], canoe: [80, -22, 9], kayak: [72, -14, 8],
      jetski: [64, -24, 9], speedboat: [82, -26, 10], submarine: [84, -56, 11],
      biplane: [70, -44, 10], propplane: [74, -44, 10], helicopter: [72, -48, 10], jet: [78, -42, 10],
      rocket: [78, -50, 10], shuttle: [82, -44, 10], ufo: [74, -42, 9], starfighter: [82, -44, 10]
    };
    const e = EYES[vid];
    const nonLand = G.VEHICLES[vid].kind !== 'land';
    g.eye = { x: e[0], y: vid === 'tractor' ? g.ch - 18 : (vid === 'monster' || vid === 'crawler') ? g.by - 22 : nonLand ? e[1] : -g.R + e[1], r: e[2] };
    g.vid = vid;
    g.kind = G.VEHICLES[vid].kind;
    g.helmet = G.VEHICLES[vid].helmet;
    g.lifejacket = !!G.VEHICLES[vid].lifejacket;
    g.astronaut = !!G.VEHICLES[vid].astronaut;
    return g;
  };

  // Mud spots for dirty vehicles (local coords inside the body box)
  G.makeDirtSpots = function (geo, n) {
    const b = geo.body, out = [];
    for (let i = 0; i < n; i++) {
      out.push({ x: G.rnd(b.x0 + 8, b.x1 - 8), y: G.rnd(b.y0 + 4, b.y1 - 2), r: G.rnd(7, 15), a: 1, seed: Math.random() * 1000 });
    }
    return out;
  };

  // ---------- Occupants ----------
  function headInWindow(ctx, x, y, r, look, belt, helmet, lifejacket) {
    // shoulders
    G.fillRR(ctx, x - r * 1.2, y + r * 0.8, r * 2.4, r * 2, r * 0.6, look.shirt, OUT, 2);
    if (lifejacket) {
      G.Art.lifejacketOn(ctx, x, y + r * 1.75, (r / 13) * 0.88);
    } else if (belt) { // seat belt strap across the chest
      G.line(ctx, x + r * 0.9, y + r * 0.85, x - r * 0.7, y + r * 2.6, '#3a3a3a', r * 0.32);
      G.fillRR(ctx, x - r * 0.4, y + r * 1.75, r * 0.5, r * 0.36, 2, '#c5ccd6');
    }
    G.Art.kidHead(ctx, x, y, r, look, { helmet: helmet });
  }

  function drawWheels(ctx, g, st) {
    g.wheels.forEach((w, i) => {
      const flat = st.flat && i === g.wheels.length - 1;
      const wy = flat ? -w.r * 0.78 : -w.r;
      G.Art.wheel(ctx, w.x, wy, w.r, st.tyre, st.wheelA * (g.R / w.r), { flat });
    });
  }

  function drawDirt(ctx, st) {
    if (!st.dirtSpots) return;
    for (const d of st.dirtSpots) {
      if (d.a <= 0.02) continue;
      ctx.globalAlpha = d.a;
      G.circ(ctx, d.x, d.y, d.r, '#6b4120');
      G.circ(ctx, d.x + d.r * 0.7, d.y - d.r * 0.4, d.r * 0.45, '#6b4120');
      G.circ(ctx, d.x - d.r * 0.6, d.y + d.r * 0.5, d.r * 0.35, '#7a4a22');
      ctx.globalAlpha = 1;
    }
  }

  function headlight(ctx, x, y, on) {
    G.ell(ctx, x, y, 7, 9, on ? '#fff9b0' : '#ffe98a', OUT, 2);
    if (on) G.circ(ctx, x, y, 16, 'rgba(255,245,170,0.45)');
  }

  // ---------- Vehicle drawing ----------
  const DRAW = {};

  DRAW.car = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.25), ay = -g.R;
    // cabin
    ctx.beginPath();
    ctx.moveTo(-64, ay - 32); ctx.lineTo(-52, ay - 70); ctx.quadraticCurveTo(-48, ay - 77, -38, ay - 77);
    ctx.lineTo(16, ay - 77); ctx.quadraticCurveTo(24, ay - 77, 30, ay - 70); ctx.lineTo(54, ay - 32); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    // windows
    const rearWin = () => { ctx.beginPath(); ctx.moveTo(-54, ay - 36); ctx.lineTo(-45, ay - 68); ctx.lineTo(-12, ay - 68); ctx.lineTo(-12, ay - 36); ctx.closePath(); };
    const frontWin = () => { ctx.beginPath(); ctx.moveTo(-5, ay - 36); ctx.lineTo(-5, ay - 68); ctx.lineTo(20, ay - 68); ctx.lineTo(42, ay - 36); ctx.closePath(); };
    rearWin(); ctx.fillStyle = GLASS; ctx.fill(); frontWin(); ctx.fill();
    // occupants (clipped to the windows)
    ctx.save(); ctx.beginPath();
    ctx.moveTo(-54, ay - 36); ctx.lineTo(-45, ay - 68); ctx.lineTo(-12, ay - 68); ctx.lineTo(-12, ay - 36); ctx.closePath();
    ctx.moveTo(-5, ay - 36); ctx.lineTo(-5, ay - 68); ctx.lineTo(20, ay - 68); ctx.lineTo(42, ay - 36); ctx.closePath();
    ctx.clip();
    (st.passengers || []).slice(0, 2).forEach((p, i) => { const s = g.seats[i]; headInWindow(ctx, s.x, s.y, i === 0 ? 12 : 10.5, p.look, p.belt, false); });
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 12.5, st.look, st.belt, false);
    ctx.restore();
    rearWin(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke(); frontWin(); ctx.stroke();
    G.line(ctx, -40, ay - 64, -30, ay - 64, 'rgba(255,255,255,0.7)', 3);
    // lower body
    G.fillRR(ctx, -86, ay - 36, 174, 42, 16, c, OUT, 3);
    G.fillRR(ctx, -80, ay - 33, 160, 8, 4, 'rgba(255,255,255,0.25)');
    // wheel arches
    g.wheels.forEach((w) => { ctx.beginPath(); ctx.arc(w.x, ay, w.r + 5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#3a3a44'; ctx.fill(); });
    // door + handle
    G.line(ctx, -8, ay - 34, -8, ay + 2, dk, 2.5);
    G.fillRR(ctx, 2, ay - 26, 12, 4, 2, dk);
    // lights, bumpers, exhaust, fuel cap, mirror
    headlight(ctx, 82, ay - 22, st.lights);
    G.fillRR(ctx, -88, ay - 28, 8, 12, 3, '#e8343f', OUT, 2);
    G.fillRR(ctx, 74, ay - 4, 20, 9, 4, '#9aa3ae', OUT, 2);
    G.fillRR(ctx, -94, ay - 4, 20, 9, 4, '#9aa3ae', OUT, 2);
    G.fillRR(ctx, -100, ay + 2, 12, 5, 2, '#777', OUT, 1.5);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, dk, OUT, 1.5);
    G.fillRR(ctx, 36, ay - 44, 10, 8, 3, dk, OUT, 2);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
  };

  DRAW.jeep = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.25), ay = -g.R;
    // roll bar (behind people)
    ctx.lineCap = 'round';
    G.line(ctx, -84, ay - 40, -78, ay - 86, OUT, 9); G.line(ctx, -84, ay - 40, -78, ay - 86, '#555', 5);
    G.line(ctx, -78, ay - 86, -36, ay - 86, OUT, 9); G.line(ctx, -78, ay - 86, -36, ay - 86, '#555', 5);
    G.line(ctx, -36, ay - 86, -30, ay - 40, OUT, 9); G.line(ctx, -36, ay - 86, -30, ay - 40, '#555', 5);
    // spare tyre on the back
    G.fillRR(ctx, -108, ay - 52, 14, 46, 6, '#26262e', OUT, 2);
    // occupants
    (st.passengers || []).slice(0, 3).forEach((p, i) => { const s = g.seats[i]; headInWindow(ctx, s.x, s.y, 12, p.look, p.belt, false); });
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 13, st.look, st.belt, false);
    // windscreen
    ctx.beginPath(); ctx.moveTo(32, ay - 40); ctx.lineTo(22, ay - 82); ctx.lineTo(30, ay - 82); ctx.lineTo(42, ay - 40); ctx.closePath();
    ctx.fillStyle = 'rgba(191,230,255,0.8)'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    // body
    G.fillRR(ctx, -96, ay - 42, 190, 48, 8, c, OUT, 3);
    G.fillRR(ctx, 40, ay - 52, 54, 14, 6, c, OUT, 3);
    G.fillRR(ctx, -90, ay - 38, 176, 7, 3, 'rgba(255,255,255,0.25)');
    g.wheels.forEach((w) => { ctx.beginPath(); ctx.arc(w.x, ay, w.r + 6, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#3a3a44'; ctx.fill(); });
    // grille, light, step
    for (let i = 0; i < 3; i++) G.fillRR(ctx, 86, ay - 40 + i * 9, 8, 5, 2, dk);
    headlight(ctx, 88, ay - 46, st.lights);
    G.fillRR(ctx, -98, ay - 32, 7, 12, 2, '#e8343f', OUT, 2);
    G.fillRR(ctx, -20, ay + 2, 50, 7, 3, '#555', OUT, 2);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, dk, OUT, 1.5);
    G.line(ctx, -2, ay - 40, -2, ay + 2, dk, 2.5);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
  };

  DRAW.tractor = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.25), ch = g.ch;
    const tw = g.trailerWheel;
    // trailer
    const ty = -tw.r * 2 - 6;
    G.line(ctx, -112, ty + 8, -60, ch + 6, OUT, 6);
    (st.passengers || []).slice(0, 3).forEach((p, i) => {
      const s = g.seats[i];
      G.fillRR(ctx, s.x - 12, s.y + 10, 24, 26, 7, p.look.shirt, OUT, 2);
      G.Art.kidHead(ctx, s.x, s.y, 12, p.look, {});
    });
    G.fillRR(ctx, -222, ty - 34, 112, 36, 5, '#c0392b', OUT, 3);
    for (let i = 0; i < 4; i++) G.line(ctx, -212 + i * 30, ty - 30, -212 + i * 30, ty - 2, '#962d22', 3);
    G.fillRR(ctx, -226, ty - 38, 120, 8, 3, '#d35400', OUT, 2);
    G.Art.wheel(ctx, tw.x, -tw.r, tw.r, st.tyre, st.wheelA * (g.R / tw.r));
    // cab
    G.fillRR(ctx, -60, ch - 104, 72, 10, 4, dk, OUT, 3);
    G.line(ctx, -54, ch - 96, -54, ch - 10, OUT, 7); G.line(ctx, 6, ch - 96, 6, ch - 10, OUT, 7);
    G.line(ctx, -54, ch - 96, -54, ch - 10, dk, 4); G.line(ctx, 6, ch - 96, 6, ch - 10, dk, 4);
    G.fillRR(ctx, -50, ch - 94, 52, 50, 4, 'rgba(191,230,255,0.75)');
    ctx.save(); G.rr(ctx, -50, ch - 94, 52, 84, 4); ctx.clip();
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 13, st.look, st.belt, false);
    ctx.restore();
    // hood / engine
    G.fillRR(ctx, 0, ch - 32, 90, 34, 10, c, OUT, 3);
    for (let i = 0; i < 4; i++) G.line(ctx, 64 + i * 6, ch - 26, 64 + i * 6, ch - 6, dk, 2.5);
    G.fillRR(ctx, 50, ch - 66, 9, 36, 3, '#555', OUT, 2);
    G.fillRR(ctx, 47, ch - 70, 15, 7, 2, '#444', OUT, 2);
    headlight(ctx, 90, ch - 16, st.lights);
    G.fillRR(ctx, -62, ch - 14, 70, 24, 6, c, OUT, 3);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, dk, OUT, 1.5);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
    // rear mudguard
    const rw = g.wheels[0];
    ctx.beginPath(); ctx.arc(rw.x, -rw.r, rw.r + 7, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke();
  };

  function bikeRider(ctx, g, st, hand, foot) {
    const hip = g.hip;
    // passenger behind the rider
    (st.passengers || []).slice(0, 1).forEach((p) => {
      ctx.save(); ctx.translate(g.seats[0].x, g.seats[0].y);
      G.Art.rider(ctx, p.look, { helmet: p.helmet ? '#2fb34a' : null, handX: 14, handY: -24, footX: 10, footY: 22 });
      ctx.restore();
    });
    if (st.driverVisible !== false) {
      ctx.save(); ctx.translate(hip.x, hip.y);
      G.Art.rider(ctx, st.look, { helmet: st.helmet ? st.helmetColor : null, handX: hand.x - hip.x, handY: hand.y - hip.y, footX: foot.x - hip.x, footY: foot.y - hip.y });
      ctx.restore();
    }
  }

  DRAW.dirtbike = function (ctx, g, st) {
    const c = st.color, ay = -g.R;
    const rw = g.wheels[0], fw = g.wheels[1];
    // frame & swingarm
    G.line(ctx, rw.x, ay, 0, ay - 14, OUT, 7); G.line(ctx, rw.x, ay, 0, ay - 14, '#666', 4);
    G.line(ctx, fw.x, ay, 30, ay - 58, OUT, 8); G.line(ctx, fw.x, ay, 30, ay - 58, '#bbb', 5);
    // engine
    G.fillRR(ctx, -14, ay - 30, 30, 24, 5, '#5b6370', OUT, 2.5);
    G.circ(ctx, 0, ay - 16, 6, '#8a939f');
    // exhaust
    G.line(ctx, 10, ay - 12, -40, ay - 38, OUT, 7); G.line(ctx, 10, ay - 12, -40, ay - 38, '#9aa3ae', 4);
    // seat + tank + side panel
    G.fillRR(ctx, -46, ay - 50, 50, 10, 5, '#2b2b38');
    ctx.beginPath(); ctx.moveTo(-4, ay - 48); ctx.lineTo(28, ay - 52); ctx.lineTo(22, ay - 34); ctx.lineTo(-6, ay - 32); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-46, ay - 42); ctx.lineTo(-8, ay - 40); ctx.lineTo(-14, ay - 24); ctx.lineTo(-40, ay - 30); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    G.fillRR(ctx, -36, ay - 40, 18, 12, 3, '#fff', OUT, 1.5);
    G.txt(ctx, '1', -27, ay - 34, 11, '#222');
    // fenders
    ctx.beginPath(); ctx.moveTo(-50, ay - 44); ctx.quadraticCurveTo(-70, ay - 46, -76, ay - 34); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, ay - 36); ctx.quadraticCurveTo(52, ay - 44, 66, ay - 34); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
    // number board & light
    G.fillRR(ctx, 30, ay - 66, 16, 18, 5, c, OUT, 2);
    headlight(ctx, 50, ay - 54, st.lights);
    // handlebars
    G.line(ctx, 30, ay - 58, 24, ay - 66, OUT, 5);
    drawWheels(ctx, g, st);
    bikeRider(ctx, g, st, { x: 24, y: ay - 64 }, { x: 4, y: ay - 18 });
    drawDirt(ctx, st);
  };

  DRAW.roadbike = function (ctx, g, st) {
    const c = st.color, ay = -g.R;
    const rw = g.wheels[0], fw = g.wheels[1];
    G.line(ctx, rw.x, ay, 0, ay - 10, OUT, 7); G.line(ctx, rw.x, ay, 0, ay - 10, '#666', 4);
    G.line(ctx, fw.x, ay, 34, ay - 46, OUT, 8); G.line(ctx, fw.x, ay, 34, ay - 46, '#bbb', 5);
    G.fillRR(ctx, -16, ay - 26, 34, 22, 5, '#5b6370', OUT, 2.5);
    G.line(ctx, 6, ay - 6, -54, ay - 14, OUT, 7); G.line(ctx, 6, ay - 6, -54, ay - 14, '#c9ced6', 4);
    // tail + seat
    ctx.beginPath(); ctx.moveTo(-60, ay - 46); ctx.lineTo(-10, ay - 40); ctx.lineTo(-14, ay - 26); ctx.lineTo(-48, ay - 32); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke();
    G.fillRR(ctx, -40, ay - 46, 34, 8, 4, '#2b2b38');
    // tank + fairing
    ctx.beginPath(); ctx.moveTo(-8, ay - 40); ctx.quadraticCurveTo(10, ay - 56, 30, ay - 48); ctx.lineTo(62, ay - 40);
    ctx.quadraticCurveTo(66, ay - 26, 52, ay - 18); ctx.lineTo(20, ay - 14); ctx.lineTo(-4, ay - 26); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.stroke();
    G.line(ctx, 10, ay - 30, 50, ay - 26, 'rgba(255,255,255,0.6)', 4);
    ctx.beginPath(); ctx.moveTo(34, ay - 50); ctx.lineTo(48, ay - 64); ctx.lineTo(54, ay - 46); ctx.closePath(); ctx.fillStyle = 'rgba(191,230,255,0.85)'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2; ctx.stroke();
    headlight(ctx, 60, ay - 36, st.lights);
    G.fillRR(ctx, -66, ay - 44, 7, 7, 2, '#e8343f');
    ctx.beginPath(); ctx.arc(fw.x, ay, fw.r + 5, Math.PI * 1.1, Math.PI * 1.7); ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.stroke();
    drawWheels(ctx, g, st);
    bikeRider(ctx, g, st, { x: 30, y: ay - 52 }, { x: 0, y: ay - 14 });
    drawDirt(ctx, st);
  };

  DRAW.quad = function (ctx, g, st) {
    const c = st.color, ay = -g.R;
    G.fillRR(ctx, -50, ay - 18, 100, 18, 6, '#4a4f58', OUT, 2.5);
    drawWheels(ctx, g, st);
    // fenders
    g.wheels.forEach((w) => {
      ctx.beginPath(); ctx.moveTo(w.x - w.r - 12, ay - 4); ctx.quadraticCurveTo(w.x - w.r, ay - w.r - 20, w.x, ay - w.r - 18); ctx.quadraticCurveTo(w.x + w.r, ay - w.r - 20, w.x + w.r + 12, ay - 4);
      ctx.lineTo(w.x + w.r + 4, ay - 4); ctx.quadraticCurveTo(w.x, ay - w.r - 8, w.x - w.r - 4, ay - 4); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke();
    });
    // body + seat
    G.fillRR(ctx, -34, ay - 34, 70, 22, 8, c, OUT, 2.5);
    G.fillRR(ctx, -40, ay - 40, 46, 10, 5, '#2b2b38');
    // racks
    G.line(ctx, -72, ay - 30, -50, ay - 30, OUT, 4); G.line(ctx, 52, ay - 30, 72, ay - 30, OUT, 4);
    headlight(ctx, 66, ay - 22, st.lights);
    G.line(ctx, 24, ay - 34, 30, ay - 56, OUT, 5);
    G.line(ctx, 30, ay - 56, 22, ay - 58, OUT, 5);
    bikeRider(ctx, g, st, { x: 24, y: ay - 58 }, { x: 4, y: ay - 14 });
    drawDirt(ctx, st);
  };

  DRAW.atv = function (ctx, g, st) {
    const c = st.color, ay = -g.R;
    // occupants (seat) behind the cage
    G.fillRR(ctx, -34, ay - 70, 16, 40, 5, '#2b2b38');
    (st.passengers || []).slice(0, 1).forEach((p) => headInWindow(ctx, g.seats[0].x, g.seats[0].y, 12, p.look, false, p.helmet ? '#2fb34a' : null));
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 13, st.look, false, st.helmet ? st.helmetColor : null);
    // body
    ctx.beginPath(); ctx.moveTo(-90, ay - 34); ctx.lineTo(-40, ay - 36); ctx.lineTo(30, ay - 32); ctx.lineTo(90, ay - 22); ctx.lineTo(92, ay); ctx.lineTo(-90, ay + 2); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    g.wheels.forEach((w) => { ctx.beginPath(); ctx.arc(w.x, ay, w.r + 5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#3a3a44'; ctx.fill(); });
    // roll cage
    const cage = [[-46, ay - 34, -40, ay - 92], [-40, ay - 92, 26, ay - 92], [26, ay - 92, 52, ay - 30], [-40, ay - 92, -82, ay - 34]];
    cage.forEach((l) => { G.line(ctx, l[0], l[1], l[2], l[3], OUT, 8); G.line(ctx, l[0], l[1], l[2], l[3], '#3a3d45', 5); });
    G.fillRR(ctx, -88, ay - 46, 30, 12, 3, '#555', OUT, 2);
    headlight(ctx, 86, ay - 18, st.lights);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, G.shade(c, -0.25), OUT, 1.5);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
  };

  DRAW.monster = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.25), ay = -g.R, by = g.by;
    // suspension
    g.wheels.forEach((w) => {
      for (let i = 0; i < 4; i++) G.line(ctx, w.x - 8, ay - 4 - i * 7, w.x + 8, ay - 8 - i * 7, '#e63946', 4);
      G.line(ctx, w.x, ay, w.x, by + 4, OUT, 4);
    });
    G.fillRR(ctx, -90, ay - 10, 180, 12, 4, '#444', OUT, 2);
    // cab
    ctx.beginPath(); ctx.moveTo(-30, by - 34); ctx.lineTo(-22, by - 76); ctx.lineTo(36, by - 76); ctx.lineTo(58, by - 34); ctx.closePath();
    ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, by - 38); ctx.lineTo(-16, by - 70); ctx.lineTo(32, by - 70); ctx.lineTo(50, by - 38); ctx.closePath(); ctx.fillStyle = GLASS; ctx.fill();
    ctx.save(); ctx.clip();
    (st.passengers || []).slice(0, 1).forEach((p) => headInWindow(ctx, g.seats[0].x, g.seats[0].y, 12, p.look, p.belt, false));
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 13, st.look, st.belt, false);
    ctx.restore();
    ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke();
    // body
    G.fillRR(ctx, -108, by - 38, 216, 44, 10, c, OUT, 3);
    // flames! (only on plain paint so hero skins stay crisp)
    if (!st.skin) {
      ctx.beginPath(); ctx.moveTo(30, by - 10);
      for (let i = 0; i < 5; i++) { ctx.quadraticCurveTo(10 - i * 22, by - 34, -2 - i * 22, by - 18); ctx.quadraticCurveTo(-8 - i * 22, by - 6, -14 - i * 22, by - 10); }
      ctx.lineTo(30, by - 4); ctx.closePath(); ctx.fillStyle = '#ffb627'; ctx.fill();
    }
    G.fillRR(ctx, -100, by - 34, 196, 6, 3, 'rgba(255,255,255,0.3)');
    headlight(ctx, 102, by - 22, st.lights);
    G.fillRR(ctx, -110, by - 30, 7, 12, 2, '#e8343f', OUT, 2);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, dk, OUT, 1.5);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
  };

  // ---------- Watercraft & Submarine ----------
  function boatOccupants(ctx, g, st, maxSeats) {
    (st.passengers || []).slice(0, maxSeats).forEach((p, i) => {
      const s = g.seats[i];
      headInWindow(ctx, s.x, s.y, 12, p.look, false, false, !!(p.helmet || st.helmet));
    });
    if (st.driverVisible !== false) {
      headInWindow(ctx, g.driver.x, g.driver.y, 13, st.look, false, false, !!st.helmet);
    }
  }

  DRAW.raft = function (ctx, g, st) {
    const c = st.color;
    // mast & sail flag behind people
    G.fillRR(ctx, -64, -104, 7, 92, 3, '#8a5a2b');
    G.poly(ctx, [-57, -102, -6, -84, -57, -66], c);
    boatOccupants(ctx, g, st, 2);
    // wooden logs lashed together
    for (let i = 0; i < 5; i++) {
      const lx = -86 + i * 38;
      G.fillRR(ctx, lx, -22, 40, 22, 10, i % 2 ? '#a96e38' : '#b97c44', OUT, 2);
    }
    G.fillRR(ctx, -92, -16, 184, 14, 7, '#c88a48', OUT, 2);
    // rope lashings
    for (const rx of [-60, 0, 58]) G.fillRR(ctx, rx - 4, -23, 8, 23, 3, '#e6cf9c');
    headlight(ctx, 84, -16, st.lights);
  };

  DRAW.rowboat = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    boatOccupants(ctx, g, st, 2);
    // clinker hull
    ctx.beginPath();
    ctx.moveTo(-94, -36); ctx.lineTo(100, -40); ctx.quadraticCurveTo(88, 2, 62, 4);
    ctx.lineTo(-72, 4); ctx.quadraticCurveTo(-92, 0, -94, -36); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    G.line(ctx, -84, -22, 86, -24, dk, 3);
    G.line(ctx, -78, -10, 74, -11, dk, 3);
    G.fillRR(ctx, -96, -40, 198, 7, 3.5, '#c88a48');
    // animated rowing oar
    const oarA = Math.sin(st.wheelA * 0.9) * 0.48;
    ctx.save(); ctx.translate(4, -36); ctx.rotate(oarA);
    G.circ(ctx, 0, 0, 5, '#8d96a3');
    G.line(ctx, -6, -12, 14, 34, '#b5763a', 5);
    G.fillRR(ctx, 9, 26, 11, 20, 4, '#d99b52');
    ctx.restore();
    headlight(ctx, 92, -30, st.lights);
  };

  DRAW.canoe = function (ctx, g, st) {
    const c = st.color;
    boatOccupants(ctx, g, st, 2);
    // upturned canoe ends
    ctx.beginPath();
    ctx.moveTo(-106, -48); ctx.quadraticCurveTo(-94, -34, -68, -32);
    ctx.lineTo(68, -32); ctx.quadraticCurveTo(96, -34, 108, -50);
    ctx.quadraticCurveTo(102, 2, 66, 4); ctx.lineTo(-66, 4);
    ctx.quadraticCurveTo(-100, 2, -106, -48); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    // decorative stripe & diamonds
    G.line(ctx, -86, -18, 88, -18, '#ffd23f', 5);
    G.fillRR(ctx, -92, -35, 184, 5, 2.5, '#b5763a');
    // animated single-blade paddle
    const padA = Math.sin(st.wheelA * 1.1) * 0.42;
    ctx.save(); ctx.translate(22, -36); ctx.rotate(padA);
    G.line(ctx, -6, -20, 12, 32, '#b5763a', 5);
    G.ell(ctx, 14, 36, 7, 14, '#e09f52', null, 0, -0.32);
    ctx.restore();
    headlight(ctx, 96, -32, st.lights);
  };

  DRAW.kayak = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.2);
    boatOccupants(ctx, g, st, 1);
    // sleek kayak deck
    ctx.beginPath();
    ctx.moveTo(-100, -14); ctx.quadraticCurveTo(-50, -32, 0, -30);
    ctx.quadraticCurveTo(56, -30, 104, -14);
    ctx.quadraticCurveTo(64, 4, 0, 4); ctx.quadraticCurveTo(-64, 4, -100, -14);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    G.ell(ctx, 2, -26, 26, 6, '#34373e');
    G.line(ctx, -78, -12, 82, -12, dk, 3);
    // double-ended kayak paddle!
    const ka = Math.sin(st.wheelA * 1.2) * 0.52;
    ctx.save(); ctx.translate(10, -36); ctx.rotate(ka);
    G.line(ctx, -38, 0, 38, 0, '#4a4f58', 4.5);
    G.ell(ctx, -42, 0, 11, 6, '#ffd23f');
    G.ell(ctx, 42, 0, 11, 6, '#ffd23f');
    ctx.restore();
    headlight(ctx, 90, -16, st.lights);
  };

  DRAW.jetski = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // passenger & rider with lifejacket + helmet
    (st.passengers || []).slice(0, 1).forEach((p) => {
      ctx.save(); ctx.translate(g.seats[0].x, g.seats[0].y);
      G.Art.rider(ctx, p.look, { helmet: p.helmet ? '#2fb34a' : null, lifejacket: !!(p.helmet || st.helmet), handX: 14, handY: -24, footX: 10, footY: 22 });
      ctx.restore();
    });
    if (st.driverVisible !== false) {
      ctx.save(); ctx.translate(g.hip.x, g.hip.y);
      G.Art.rider(ctx, st.look, { helmet: st.helmet ? st.helmetColor : null, lifejacket: !!st.helmet, handX: 36, handY: -18, footX: 12, footY: 22 });
      ctx.restore();
    }
    // hull & cowling
    ctx.beginPath();
    ctx.moveTo(-84, -14); ctx.lineTo(-56, -34); ctx.lineTo(14, -36);
    ctx.lineTo(42, -52); ctx.lineTo(92, -22); ctx.quadraticCurveTo(78, 4, 46, 4);
    ctx.lineTo(-74, 4); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    G.fillRR(ctx, -50, -40, 48, 10, 5, '#2b2b38'); // seat
    G.poly(ctx, [-74, -6, 78, -6, 66, 4, -74, 4], '#f4f6f9');
    G.line(ctx, -54, -20, 62, -20, dk, 4);
    // handlebars
    G.line(ctx, 30, -48, 22, -62, '#34373e', 6);
    G.circ(ctx, 22, -62, 5, '#e63946');
    // jet nozzle at rear
    G.fillRR(ctx, -90, -10, 12, 10, 3, '#5b6370');
    headlight(ctx, 80, -24, st.lights);
  };

  DRAW.speedboat = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // outboard motor at stern + spinning propeller
    G.fillRR(ctx, -116, -46, 22, 28, 6, '#34373e');
    G.fillRR(ctx, -110, -20, 10, 26, 3, '#5b6370');
    const propH = 4 + Math.abs(Math.sin(st.wheelA * 3)) * 10;
    G.ell(ctx, -115, 2, 4, propH, '#ffd23f');
    boatOccupants(ctx, g, st, 2);
    // raked windshield
    ctx.beginPath(); ctx.moveTo(24, -40); ctx.lineTo(44, -68); ctx.lineTo(54, -68); ctx.lineTo(44, -40); ctx.closePath();
    ctx.fillStyle = 'rgba(191,230,255,0.88)'; ctx.fill();
    // sleek hull
    ctx.beginPath();
    ctx.moveTo(-100, -40); ctx.lineTo(114, -42); ctx.quadraticCurveTo(96, 4, 58, 4);
    ctx.lineTo(-90, 4); ctx.quadraticCurveTo(-102, -4, -100, -40); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    G.poly(ctx, [-92, -12, 92, -14, 72, 2, -88, 2], '#ffffff');
    G.line(ctx, -94, -26, 98, -28, dk, 4);
    headlight(ctx, 102, -32, st.lights);
  };

  DRAW.submarine = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // tail fins & spinning brass propeller
    G.poly(ctx, [-108, -44, -88, -68, -76, -44], dk);
    G.poly(ctx, [-108, -44, -88, -20, -76, -44], dk);
    G.fillRR(ctx, -116, -49, 12, 10, 3, '#7d8590');
    const blade = 5 + Math.abs(Math.sin(st.wheelA * 3.5)) * 15;
    G.ell(ctx, -120, -44, 5, blade, '#ffcf2e');
    // conning tower & periscope
    G.fillRR(ctx, -20, -124, 9, 32, 4, dk);
    G.fillRR(ctx, -20, -126, 22, 9, 4, dk);
    G.circ(ctx, 2, -121.5, 4.5, GLASS);
    G.fillRR(ctx, -38, -100, 62, 26, 12, c);
    // main capsule body
    G.fillRR(ctx, -102, -82, 206, 76, 38, c);
    G.fillRR(ctx, -84, -76, 166, 10, 5, 'rgba(255,255,255,0.28)');
    if (st.skin) drawSkinOverlay(ctx, g, st);
    // side portholes & front glass dome with driver & friends inside!
    const ports = [g.driver, g.seats[0], g.seats[1]];
    ports.forEach((pt, idx) => {
      const pr = idx === 0 ? 22 : 17;
      const py = -44;
      G.circ(ctx, pt.x, py, pr + 3, dk);
      G.circ(ctx, pt.x, py, pr, GLASS);
      ctx.save(); ctx.beginPath(); ctx.arc(pt.x, py, pr - 1, 0, Math.PI * 2); ctx.clip();
      if (idx === 0 && st.driverVisible !== false) {
        headInWindow(ctx, pt.x, py - 2, 12, st.look, false, false, false);
      } else if (idx > 0 && st.passengers && st.passengers[idx - 1]) {
        headInWindow(ctx, pt.x, py - 2, 10.5, st.passengers[idx - 1].look, false, false, false);
      }
      ctx.restore();
      G.ell(ctx, pt.x - pr * 0.35, py - pr * 0.35, pr * 0.25, pr * 0.14, 'rgba(255,255,255,0.65)', null, 0, -0.5);
    });
    // underwater searchlight on the nose
    headlight(ctx, 102, -44, st.lights);
  };

  // ---------- BMX & Off-Road 4x4 Crawler ----------
  DRAW.bmx = function (ctx, g, st) {
    const c = st.color, ay = -g.R;
    // Trick axle pegs on both wheels!
    G.fillRR(ctx, -50, ay - 3, 20, 6, 3, '#c5ccd6');
    G.fillRR(ctx, 32, ay - 3, 20, 6, 3, '#c5ccd6');
    drawWheels(ctx, g, st);
    // Crisp BMX diamond stunt frame
    ctx.lineCap = 'round';
    G.line(ctx, -40, ay, -12, ay - 34, c, 6);
    G.line(ctx, -12, ay - 34, 24, ay - 40, c, 6);
    G.line(ctx, 24, ay - 40, 42, ay, '#34373e', 5.5);
    G.line(ctx, -40, ay, -2, ay - 4, c, 5);
    G.line(ctx, -12, ay - 34, -2, ay - 4, c, 5);
    G.line(ctx, 24, ay - 40, -2, ay - 4, c, 6);
    // Tall BMX crossbar handlebars
    G.line(ctx, 24, ay - 40, 22, ay - 62, '#34373e', 5);
    G.line(ctx, 15, ay - 56, 29, ay - 56, '#34373e', 4);
    G.circ(ctx, 22, ay - 62, 5, '#ffd23f');
    // Number plate on front fork
    G.fillRR(ctx, 26, ay - 56, 16, 16, 4, '#ffffff', OUT, 2);
    // Seat & chainring
    G.fillRR(ctx, -24, ay - 42, 22, 8, 4, '#2b2b38');
    G.circ(ctx, -2, ay - 4, 8, '#9aa3ae');
    // Rider with helmet!
    (st.passengers || []).slice(0, 1).forEach((p) => {
      ctx.save(); ctx.translate(g.seats[0].x, g.seats[0].y);
      G.Art.rider(ctx, p.look, { helmet: p.helmet ? '#2fb34a' : null, handX: 14, handY: -22, footX: 12, footY: 32 });
      ctx.restore();
    });
    if (st.driverVisible !== false) {
      ctx.save(); ctx.translate(g.hip.x, g.hip.y);
      G.Art.rider(ctx, st.look, { helmet: st.helmet ? st.helmetColor : null, handX: 30, handY: -20, footX: 10, footY: 36 });
      ctx.restore();
    }
  };

  DRAW.crawler = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22), ay = -g.R, by = g.by;
    // Lifted suspension struts & coils
    for (const w of g.wheels) {
      G.line(ctx, w.x, ay, w.x, by, '#555', 7);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const y = ay - 4 - i * ((ay - by - 4) / 4); ctx.moveTo(w.x - 8, y); ctx.lineTo(w.x + 8, y - 3); }
      ctx.stroke();
    }
    // Roof rack + 3 safari/expedition spotlights!
    G.fillRR(ctx, -84, by - 82, 118, 7, 3, '#34373e');
    for (const lx of [-66, -24, 16]) {
      G.fillRR(ctx, lx - 4, by - 90, 8, 8, 2, '#34373e');
      G.circ(ctx, lx + 4, by - 86, 5, st.lights ? '#fff9b0' : '#ffe98a');
    }
    // Snorkel pipe (for shallow river fords!)
    G.line(ctx, 42, by - 36, 46, by - 78, '#2b2b38', 6);
    G.fillRR(ctx, 40, by - 82, 12, 7, 3, '#2b2b38');
    // Sturdy Safari/Jurassic 4x4 roll-cage & open roof cab
    G.fillRR(ctx, -84, by - 78, 120, 44, 8, c);
    G.fillRR(ctx, -76, by - 72, 104, 34, 6, GLASS);
    ctx.save(); ctx.beginPath(); G.rr(ctx, -76, by - 72, 104, 34, 6); ctx.clip();
    (st.passengers || []).slice(0, 3).forEach((p, i) => { const s = g.seats[i]; headInWindow(ctx, s.x, s.y, 11, p.look, p.belt, false); });
    if (st.driverVisible !== false) headInWindow(ctx, g.driver.x, g.driver.y, 12.5, st.look, st.belt, false);
    ctx.restore();
    // Spare wheel mounted on back
    G.fillRR(ctx, -110, by - 46, 16, 40, 6, '#26262e');
    // Heavy-duty body & wheel arches
    G.fillRR(ctx, -98, by - 38, 198, 44, 10, c, OUT, 2.5);
    G.fillRR(ctx, -94, by - 20, 188, 7, 3, dk);
    // Front bullbar & silver winch hook!
    G.fillRR(ctx, 96, by - 22, 14, 24, 4, '#34373e');
    G.circ(ctx, 108, by - 8, 6, '#c5ccd6', OUT, 2);
    headlight(ctx, 98, by - 26, st.lights);
    G.circ(ctx, g.fuel.x, g.fuel.y, 5, dk);
    drawDirt(ctx, st);
    drawWheels(ctx, g, st);
  };

  // ---------- Sky Aircraft ----------
  function propSpin(ctx, x, y, a, h) {
    const ph = 8 + Math.abs(Math.sin(a * 4)) * (h || 24);
    G.ell(ctx, x, y, 4, ph, '#34373e');
    G.circ(ctx, x, y, 6, '#ffd23f');
  }
  function airOccupants(ctx, g, st, maxSeats, spaceBubble) {
    (st.passengers || []).slice(0, maxSeats).forEach((p, i) => {
      const s = g.seats[i];
      headInWindow(ctx, s.x, s.y, 11.5, p.look, p.belt, (p.helmet && !spaceBubble) ? '#2fb34a' : false);
      if (spaceBubble && (p.helmet || st.helmet)) G.circ(ctx, s.x, s.y - 2, 17, 'rgba(185,245,255,0.36)', '#e8f9ff', 2.5);
    });
    if (st.driverVisible !== false) {
      headInWindow(ctx, g.driver.x, g.driver.y, 12.5, st.look, st.belt, (st.helmet && !spaceBubble) ? st.helmetColor : false);
      if (spaceBubble && st.helmet) G.circ(ctx, g.driver.x, g.driver.y - 2, 18, 'rgba(185,245,255,0.36)', '#e8f9ff', 2.5);
    }
  }

  DRAW.biplane = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // Tail fin
    G.poly(ctx, [-96, -42, -88, -76, -64, -46], c);
    // Upper wing + struts
    G.line(ctx, -20, -48, -20, -88, '#8a5a2b', 4);
    G.line(ctx, 32, -48, 32, -88, '#8a5a2b', 4);
    airOccupants(ctx, g, st, 1, false);
    // Fuselage
    G.fillRR(ctx, -92, -58, 182, 34, 16, c);
    G.fillRR(ctx, -84, -44, 166, 7, 3, '#ffd23f');
    // Top & bottom wings
    G.fillRR(ctx, -44, -94, 108, 12, 6, dk);
    G.fillRR(ctx, -38, -28, 96, 12, 6, dk);
    // Landing gear wheels
    G.line(ctx, 18, -24, 24, -6, '#34373e', 4);
    G.circ(ctx, 24, -6, 9, '#26262e'); G.circ(ctx, 24, -6, 4, '#cfd8e3');
    propSpin(ctx, 94, -41, st.wheelA, 26);
    headlight(ctx, 88, -32, st.lights);
  };

  DRAW.propplane = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    G.poly(ctx, [-100, -42, -92, -80, -64, -46], dk);
    // Bubble canopy
    ctx.beginPath(); ctx.ellipse(0, -56, 44, 26, 0, Math.PI, 0); ctx.fillStyle = GLASS; ctx.fill();
    airOccupants(ctx, g, st, 1, false);
    // Sleek fuselage
    G.fillRR(ctx, -96, -58, 194, 36, 18, c);
    G.fillRR(ctx, -88, -42, 178, 6, 3, '#ffffff');
    // Mid wing
    G.poly(ctx, [-26, -34, 42, -34, 24, -14, -36, -18], dk);
    propSpin(ctx, 102, -40, st.wheelA, 28);
    headlight(ctx, 94, -30, st.lights);
  };

  DRAW.helicopter = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // Landing skids
    G.line(ctx, -18, -20, -24, -4, '#4a4f58', 5);
    G.line(ctx, 42, -20, 48, -4, '#4a4f58', 5);
    G.fillRR(ctx, -44, -6, 114, 7, 3.5, '#4a4f58');
    // Tail boom & tail rotor
    G.poly(ctx, [-36, -52, -104, -56, -104, -44, -36, -32], c);
    G.poly(ctx, [-108, -56, -100, -76, -86, -52], dk);
    const tr = 6 + Math.abs(Math.sin(st.wheelA * 5)) * 12;
    G.ell(ctx, -104, -52, 3.5, tr, '#ffd23f');
    // Main cabin & panoramic glass dome
    G.fillRR(ctx, -48, -76, 140, 56, 26, c);
    G.fillRR(ctx, -22, -70, 104, 34, 16, GLASS);
    ctx.save(); ctx.beginPath(); G.rr(ctx, -22, -70, 104, 34, 16); ctx.clip();
    airOccupants(ctx, g, st, 1, false);
    ctx.restore();
    // Overhead spinning main rotor blades!
    G.fillRR(ctx, 10, -96, 12, 22, 4, '#4a4f58');
    const rw = 36 + Math.abs(Math.sin(st.wheelA * 4.5)) * 66;
    G.fillRR(ctx, 16 - rw, -102, rw * 2, 8, 4, '#2b2b38');
    G.circ(ctx, 16, -98, 7, '#ffd23f');
    headlight(ctx, 90, -34, st.lights);
  };

  DRAW.jet = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // Fiery afterburner flame!
    const fl = 14 + Math.sin(G.time * 28) * 8;
    G.poly(ctx, [-96, -48, -112 - fl, -40, -96, -32], '#ff8c1a');
    G.poly(ctx, [-96, -44, -104 - fl * 0.6, -40, -96, -36], '#fff6b0');
    // Swept tail fin
    G.poly(ctx, [-92, -48, -102, -88, -62, -52], dk);
    // Canopy
    ctx.beginPath(); ctx.ellipse(10, -56, 38, 22, 0, Math.PI, 0); ctx.fillStyle = GLASS; ctx.fill();
    airOccupants(ctx, g, st, 1, false);
    // Pointed supersonic fuselage
    ctx.beginPath();
    ctx.moveTo(-98, -54); ctx.lineTo(66, -56); ctx.lineTo(116, -38); ctx.lineTo(64, -22); ctx.lineTo(-98, -26);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    // Swept delta wing
    G.poly(ctx, [-42, -34, 34, -34, -12, -12, -62, -14], dk);
    headlight(ctx, 96, -38, st.lights);
  };

  // ---------- Outer Space Spacecraft ----------
  function boosterFlame(ctx, x, y, r) {
    const fl = 16 + Math.sin(G.time * 26) * 9;
    G.poly(ctx, [x, y - r, x - fl - r, y, x, y + r], '#ff6b1a');
    G.poly(ctx, [x, y - r * 0.55, x - fl * 0.65 - r * 0.5, y, x, y + r * 0.55], '#fff6a0');
  }

  DRAW.rocket = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    boosterFlame(ctx, -90, -48, 16);
    // Upper & lower rocket fins
    G.poly(ctx, [-88, -72, -108, -94, -54, -72], dk);
    G.poly(ctx, [-88, -24, -108, -2, -54, -24], dk);
    // Rocket hull & pointed nose cone
    G.fillRR(ctx, -90, -76, 152, 56, 20, '#ffffff');
    G.poly(ctx, [50, -76, 114, -48, 50, -20], c);
    G.fillRR(ctx, -90, -76, 36, 56, 10, c);
    // Thruster nozzle
    G.fillRR(ctx, -98, -62, 12, 28, 4, '#4a4f58');
    if (st.skin) drawSkinOverlay(ctx, g, st);
    // Round space portholes with astronaut driver & friend!
    [g.driver, g.seats[0]].forEach((pt, idx) => {
      const pr = idx === 0 ? 20 : 16;
      G.circ(ctx, pt.x, -48, pr + 3, dk);
      G.circ(ctx, pt.x, -48, pr, GLASS);
      ctx.save(); ctx.beginPath(); ctx.arc(pt.x, -48, pr - 1, 0, Math.PI * 2); ctx.clip();
      if (idx === 0 && st.driverVisible !== false) headInWindow(ctx, pt.x, -50, 11.5, st.look, false, false);
      else if (idx === 1 && st.passengers && st.passengers[0]) headInWindow(ctx, pt.x, -50, 10, st.passengers[0].look, false, false);
      ctx.restore();
      if ((idx === 0 && st.helmet) || (idx === 1 && st.passengers && st.passengers[0] && st.passengers[0].helmet)) {
        G.circ(ctx, pt.x, -48, pr - 2, null, '#ffd23f', 2.5);
      }
    });
    headlight(ctx, 106, -48, st.lights);
  };

  DRAW.shuttle = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.2);
    boosterFlame(ctx, -96, -44, 14);
    G.poly(ctx, [-94, -64, -108, -102, -62, -64], '#2b2b38');
    G.fillRR(ctx, -96, -72, 168, 52, 22, c);
    G.poly(ctx, [58, -72, 116, -38, 62, -20], '#2b2b38');
    G.poly(ctx, [-60, -30, 56, -30, 18, -8, -84, -10], dk);
    if (st.skin) drawSkinOverlay(ctx, g, st);
    // Cockpit windshield
    G.fillRR(ctx, 14, -66, 48, 24, 10, GLASS);
    ctx.save(); ctx.beginPath(); G.rr(ctx, 14, -66, 48, 24, 10); ctx.clip();
    airOccupants(ctx, g, st, 1, true);
    ctx.restore();
    headlight(ctx, 106, -38, st.lights);
  };

  DRAW.ufo = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    // Soft glowing tractor beam shimmer underneath
    G.ell(ctx, 0, -14, 52, 9, 'rgba(120,255,220,0.35)');
    // Clear glass dome with occupants!
    ctx.beginPath(); ctx.ellipse(0, -56, 52, 42, 0, Math.PI, 0); ctx.fillStyle = 'rgba(190,245,255,0.72)'; ctx.fill();
    airOccupants(ctx, g, st, 1, false);
    ctx.beginPath(); ctx.ellipse(0, -56, 52, 42, 0, Math.PI, 0); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
    // Classic flying saucer disc!
    G.ell(ctx, 0, -40, 102, 22, c);
    G.ell(ctx, 0, -35, 86, 12, dk);
    if (st.skin) drawSkinOverlay(ctx, g, st);
    // Twinkling rainbow saucer lights!
    const lcols = ['#ff4d6d', '#ffd23f', '#4cc93f', '#6cf4ff', '#ff6fae'];
    for (let i = -2; i <= 2; i++) {
      const ci = (i + 2 + Math.floor(G.time * 6)) % lcols.length;
      G.circ(ctx, i * 34, -40, 6.5, lcols[ci]);
    }
    headlight(ctx, 96, -42, st.lights);
  };

  DRAW.starfighter = function (ctx, g, st) {
    const c = st.color, dk = G.shade(c, -0.22);
    boosterFlame(ctx, -98, -56, 9);
    boosterFlame(ctx, -98, -28, 9);
    G.fillRR(ctx, -98, -64, 34, 16, 6, '#34373e');
    G.fillRR(ctx, -98, -36, 34, 16, 6, '#34373e');
    // Futuristic canopy
    ctx.beginPath(); ctx.ellipse(6, -58, 44, 24, 0, Math.PI, 0); ctx.fillStyle = GLASS; ctx.fill();
    airOccupants(ctx, g, st, 1, true);
    // Sleek star cruiser hull & twin wings
    G.poly(ctx, [-90, -56, 68, -56, 118, -40, 68, -22, -90, -24], c);
    G.poly(ctx, [-44, -28, 36, -28, -8, -8, -68, -10], dk);
    G.line(ctx, -70, -40, 90, -40, '#6cf4ff', 4);
    headlight(ctx, 110, -40, st.lights);
  };

  // ---------- Superhero-inspired visual skins (colour-accurate with crisp cartoon lines) ----------
  function drawSkinOverlay(ctx, g, st) {
    const sk = st.skin;
    if (!sk || !g.body) return;
    const b = g.body;
    const x0 = b.x0 + 4, x1 = b.x1 - 4, y0 = b.y0 + 3, y1 = b.y1 - 3;
    const bw = x1 - x0, bh = y1 - y0;
    const cx = (x0 + x1) * 0.5, cy = (y0 + y1) * 0.5;
    const rBadge = Math.max(9, Math.min(15, bh * 0.39));

    ctx.save();
    if (sk === 'web') {
      // Red & Blue Arachnid Web: royal blue lower trim + black web lines + bold white mask eyes
      G.fillRR(ctx, x0, y1 - bh * 0.34, bw, bh * 0.34, 5, '#1e56c5');
      // Black cobweb spokes & arcs across the upper red body
      const ox = cx + bw * 0.06, oy = y0 + 2;
      ctx.strokeStyle = '#1c1d26'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = 0.25 + (i / 5) * (Math.PI - 0.5);
        ctx.beginPath(); ctx.moveTo(ox, oy);
        ctx.lineTo(ox + Math.cos(a) * bw * 0.44, Math.min(y1 - bh * 0.28, oy + Math.sin(a) * bh * 0.92));
        ctx.stroke();
      }
      for (let k = 1; k <= 3; k++) {
        const rr = k * (bh * 0.26);
        ctx.beginPath(); ctx.arc(ox, oy, rr, 0.2, Math.PI - 0.2); ctx.stroke();
      }
      // Two bold angled white mask eyes with thick black rims
      const ex = cx - bw * 0.02, ey = cy - bh * 0.06;
      ctx.save(); ctx.translate(ex, ey);
      G.poly(ctx, [-15, -6, -3, 0, -11, 6], '#ffffff', '#181822', 2.4);
      G.poly(ctx, [15, -6, 3, 0, 11, 6], '#ffffff', '#181822', 2.4);
      ctx.restore();
    } else if (sk === 'smash') {
      // Angry Green Man: jagged ripped purple shorts panel + chunky muscle highlight arcs + fierce brow
      ctx.beginPath();
      const ry = y1 - bh * 0.44;
      ctx.moveTo(x0, y1); ctx.lineTo(x0, ry);
      const teeth = 7;
      for (let i = 0; i < teeth; i++) {
        const tx = x0 + (bw * 0.68) * ((i + 0.5) / teeth);
        const tx2 = x0 + (bw * 0.68) * ((i + 1) / teeth);
        ctx.lineTo(tx, ry + (i % 2 ? -5 : 6));
        ctx.lineTo(tx2, ry + 2);
      }
      ctx.lineTo(x0 + bw * 0.72, y1); ctx.closePath();
      ctx.fillStyle = '#6d35a3'; ctx.fill();
      ctx.strokeStyle = '#4a1f73'; ctx.lineWidth = 2; ctx.stroke();
      // Bold green muscle contour lines on the upper side
      ctx.strokeStyle = '#2d7d1f'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx + bw * 0.14, cy - 2, bh * 0.28, -2.5, -0.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx - bw * 0.06, cy - 4, bh * 0.22, -2.6, -0.7); ctx.stroke();
      ctx.strokeStyle = '#82e663'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx + bw * 0.14, cy - 4, bh * 0.22, -2.4, -0.8); ctx.stroke();
    } else if (sk === 'iron') {
      // Red & Gold Jetpack Man: sleek gold armour panels + glowing cyan reactor core + thruster jet!
      G.fillRR(ctx, x0 + bw * 0.06, y0 + 2, bw * 0.86, bh * 0.24, 5, '#f4c430');
      G.fillRR(ctx, x0 + bw * 0.1, y1 - bh * 0.22, bw * 0.78, bh * 0.18, 4, '#f4c430');
      // Gold faceplate chevron near nose
      G.poly(ctx, [x1 - bw * 0.22, y0 + 2, x1 - 4, y0 + 2, x1 - 8, y1 - 4, x1 - bw * 0.18, y1 - 4], '#f4c430');
      // Glowing cyan chest reactor on side door
      const rx = cx - bw * 0.02, ry = cy;
      G.circ(ctx, rx, ry, rBadge + 3, 'rgba(110,245,255,0.45)');
      G.circ(ctx, rx, ry, rBadge, '#37404f');
      G.circ(ctx, rx, ry, rBadge * 0.78, '#6cf4ff');
      G.poly(ctx, [rx - rBadge * 0.48, ry - rBadge * 0.34, rx + rBadge * 0.48, ry - rBadge * 0.34, rx, ry + rBadge * 0.52], '#ffffff');
      // Little jetpack thruster glow at rear!
      const flick = Math.sin(G.time * 24) * 3;
      G.poly(ctx, [x0 - 2, cy - 6, x0 - 22 - flick, cy, x0 - 2, cy + 6], '#6cf4ff');
      G.poly(ctx, [x0 - 2, cy - 3, x0 - 13 - flick * 0.5, cy, x0 - 2, cy + 3], '#ffffff');
    } else if (sk === 'shield') {
      // Mr USA: patriotic royal blue + red & white horizontal stripes + iconic star shield roundel!
      const sh = bh * 0.15;
      G.fillRR(ctx, x0 + 2, y1 - sh * 3, bw - 4, sh, 2, '#d92631');
      G.fillRR(ctx, x0 + 2, y1 - sh * 2, bw - 4, sh, 2, '#ffffff');
      G.fillRR(ctx, x0 + 2, y1 - sh, bw - 4, sh, 2, '#d92631');
      // Silver wing slashes near front
      G.line(ctx, cx + bw * 0.18, cy - 6, cx + bw * 0.36, cy - 10, '#eef5ff', 3);
      G.line(ctx, cx + bw * 0.2, cy, cx + bw * 0.34, cy - 3, '#eef5ff', 2.5);
      // Concentric shield roundel with white 5-point star
      const sx = cx - bw * 0.04, sy = cy - 2;
      G.circ(ctx, sx, sy, rBadge + 1, '#d92631');
      G.circ(ctx, sx, sy, rBadge * 0.78, '#ffffff');
      G.circ(ctx, sx, sy, rBadge * 0.58, '#d92631');
      G.circ(ctx, sx, sy, rBadge * 0.4, '#1c4fb8');
      G.starPath(ctx, sx, sy, rBadge * 0.36, rBadge * 0.15, 5); ctx.fillStyle = '#ffffff'; ctx.fill();
    } else if (sk === 'merc') {
      // Red Copy-Cat Bulletproof Man: bold red & matte black panels + split eye emblem + silver X
      G.fillRR(ctx, x0 + 2, y0 + bh * 0.34, bw - 4, bh * 0.32, 4, '#22242c');
      G.fillRR(ctx, x0 + 2, y1 - bh * 0.2, bw * 0.32, bh * 0.18, 3, '#22242c');
      // Crossed silver accents at back
      const kx = x0 + bw * 0.16, ky = cy;
      G.line(ctx, kx - 9, ky - 9, kx + 9, ky + 9, '#d8dee8', 3);
      G.line(ctx, kx + 9, ky - 9, kx - 9, ky + 9, '#d8dee8', 3);
      // Split red/black circular mask icon with angled white eyes
      const mx = cx + bw * 0.04, my = cy;
      G.circ(ctx, mx, my, rBadge, '#cc1f2a', '#181920', 2.5);
      G.fillRR(ctx, mx - 2.5, my - rBadge, 5, rBadge * 2, 0, '#181920');
      G.poly(ctx, [mx - rBadge * 0.75, my - 3, mx - 3.5, my + 1, mx - rBadge * 0.55, my + 4.5], '#ffffff');
      G.poly(ctx, [mx + rBadge * 0.75, my - 3, mx + 3.5, my + 1, mx + rBadge * 0.55, my + 4.5], '#ffffff');
    } else if (sk === 'puma') {
      // Dark Puma Inspired: stealth black + glowing neon-violet energy lines + silver claw necklace!
      G.fillRR(ctx, x0 + 6, y0 + 2, bw - 12, bh * 0.22, 4, '#323648');
      // Glowing purple kinetic circuit lines
      ctx.strokeStyle = '#a24ef2'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 + 8, cy + 5); ctx.lineTo(cx - bw * 0.12, cy + 5);
      ctx.lineTo(cx, cy - 5); ctx.lineTo(cx + bw * 0.22, cy - 5); ctx.lineTo(x1 - 10, cy + 4);
      ctx.stroke();
      ctx.strokeStyle = '#e0b3ff'; ctx.lineWidth = 1.4; ctx.stroke();
      // Silver triangular claw-necklace motif across front fender
      for (let i = 0; i < 4; i++) {
        const nx = cx + bw * 0.08 + i * (bw * 0.09);
        const ny = y0 + bh * 0.18 + Math.abs(i - 1.5) * 1.5;
        G.poly(ctx, [nx - 4, ny, nx + 4, ny, nx, ny + 10], '#dce4ee');
      }
    }
    ctx.restore();
  }

  // st: {color, skin, tyre, size, wheelA, look, helmet, helmetColor, belt, passengers, lights, dirtSpots, flat, bounce, driverVisible, facing, tilt, airZ}
  G.drawVehicle = function (ctx, vid, x, y, st, scale) {
    const g = st.geo || G.vehGeo(vid, st.size || 0);
    const sc = scale || 1;
    const face = (st.facing == null ? 1 : st.facing) * (st.flipScale == null ? 1 : st.flipScale);
    const airZ = st.airZ || 0;
    ctx.save();
    ctx.translate(x, y);
    if (sc !== 1 || face !== 1) ctx.scale(sc * face, sc);
    if (g.kind !== 'sub') {
      const shScale = Math.max(0.45, 1 - airZ / 260);
      G.shadow(ctx, 0, 2, (g.front - g.back) * 0.5 * shScale, 9 * shScale, 0.24 * shScale);
    }
    if (airZ) ctx.translate(0, -airZ);
    if (st.bounce) ctx.translate(0, st.bounce);
    if (st.tilt) ctx.rotate(st.tilt);
    DRAW[vid](ctx, g, st);
    if (st.skin && vid !== 'submarine' && vid !== 'rocket' && vid !== 'shuttle' && vid !== 'ufo') {
      drawSkinOverlay(ctx, g, st);
      if (g.wheels && g.wheels.length) drawWheels(ctx, g, st);
    }
    if (g.eye) {
      G.Art.vehEye(ctx, g.eye.x, g.eye.y, g.eye.r, st.color === '#ff6fae' || st.color === '#8e44ad');
      if (st.skin === 'smash') {
        G.line(ctx, g.eye.x - g.eye.r, g.eye.y - g.eye.r * 0.85, g.eye.x + g.eye.r * 0.9, g.eye.y - g.eye.r * 0.3, '#235e18', 3.5);
      }
    }
    ctx.restore();
    return g;
  };

  // Labelled parts for the garage "tap the parts" learning game
  G.vehicleParts = function (vid, g) {
    const ay = -g.R;
    const wheels = g.wheels.map((w) => ({ name: 'Wheel', x: w.x, y: -w.r, r: w.r + 4 }));
    const common = [{ name: 'Headlight', x: g.light.x, y: g.light.y, r: 16 }];
    switch (vid) {
      case 'car': return wheels.concat(common, [
        { name: 'Window', x: 8, y: ay - 56, r: 18 }, { name: 'Door', x: 10, y: ay - 16, r: 18 },
        { name: 'Bonnet. The engine is under here!', x: 66, y: ay - 30, r: 16 }, { name: 'Exhaust pipe', x: -96, y: ay + 4, r: 12 },
        { name: 'Boot', x: -74, y: ay - 26, r: 14 }, { name: 'Mirror', x: 41, y: ay - 40, r: 10 }, { name: 'Roof', x: -16, y: ay - 76, r: 14 }]);
      case 'jeep': return wheels.concat(common, [
        { name: 'Spare wheel', x: -101, y: ay - 30, r: 16 }, { name: 'Roll bar. It keeps you safe!', x: -58, y: ay - 86, r: 16 },
        { name: 'Windscreen', x: 30, y: ay - 62, r: 12 }, { name: 'Bonnet. The engine is under here!', x: 66, y: ay - 46, r: 14 }, { name: 'Door', x: -2, y: ay - 18, r: 18 }]);
      case 'tractor': return wheels.concat(common, [
        { name: 'Trailer', x: -170, y: -16 * G.SIZES[0].mul * 2 - 24, r: 26 }, { name: 'Exhaust pipe', x: 55, y: g.ch - 56, r: 14 },
        { name: 'Cab', x: -24, y: g.ch - 70, r: 22 }, { name: 'Engine', x: 40, y: g.ch - 14, r: 18 }]);
      case 'dirtbike': case 'roadbike': return wheels.concat(common, [
        { name: 'Handlebars', x: 26, y: ay - 60, r: 12 }, { name: 'Seat', x: -26, y: ay - 46, r: 12 },
        { name: 'Engine', x: 0, y: ay - 18, r: 14 }, { name: 'Exhaust pipe', x: -36, y: ay - 26, r: 12 }, { name: 'Fuel tank', x: 14, y: ay - 44, r: 12 }]);
      case 'quad': return wheels.concat(common, [
        { name: 'Handlebars', x: 28, y: ay - 56, r: 12 }, { name: 'Seat', x: -18, y: ay - 38, r: 14 }, { name: 'Mudguard', x: g.wheels[1].x, y: ay - g.R - 14, r: 14 }]);
      case 'atv': return wheels.concat(common, [
        { name: 'Roll cage. It keeps you safe!', x: -6, y: ay - 92, r: 18 }, { name: 'Seat', x: -26, y: ay - 50, r: 14 }, { name: 'Bonnet', x: 66, y: ay - 22, r: 14 }]);
      case 'bmx': return wheels.concat([
        { name: 'Trick pegs! For awesome stunt jumps!', x: -42, y: ay, r: 14 },
        { name: 'Handlebars', x: 22, y: ay - 60, r: 14 },
        { name: 'Seat', x: -16, y: ay - 40, r: 14 },
        { name: 'Pedals! Push them fast to jump high!', x: -2, y: ay - 4, r: 14 }]);
      case 'crawler': return wheels.concat(common, [
        { name: 'Winch! It pulls you out of mud and quicksand!', x: 106, y: g.by - 8, r: 16 },
        { name: 'Snorkel! Helps the engine breathe in shallow rivers!', x: 44, y: g.by - 64, r: 14 },
        { name: 'Roof lights!', x: -24, y: g.by - 86, r: 18 },
        { name: 'Springs. They make it bouncy!', x: g.wheels[0].x, y: ay - 14, r: 14 }]);
      case 'monster': return wheels.concat(common, [
        { name: 'Giant wheel!', x: 0, y: 0, r: 0 }, { name: 'Springs. They make it bouncy!', x: g.wheels[0].x, y: ay - 16, r: 14 },
        { name: 'Window', x: 16, y: g.by - 54, r: 18 }, { name: 'Flames! Just for fun!', x: -40, y: g.by - 18, r: 20 }]);
      case 'raft': return common.concat([
        { name: 'Wooden logs. Wood floats on water!', x: 0, y: -12, r: 26 },
        { name: 'Rope. It ties the logs together!', x: -60, y: -12, r: 16 },
        { name: 'Flag! It blows in the wind!', x: -34, y: -84, r: 22 }]);
      case 'rowboat': return common.concat([
        { name: 'Oars! Pull them to row the boat!', x: 10, y: -10, r: 24 },
        { name: 'Hull. It keeps the water out!', x: -36, y: -20, r: 22 },
        { name: 'Bow. That is the front of a boat!', x: 82, y: -24, r: 18 }]);
      case 'canoe': return common.concat([
        { name: 'Paddle! Dip it in the water to move!', x: 26, y: -8, r: 22 },
        { name: 'Canoe hull. Long and pointy to glide smoothly!', x: -30, y: -18, r: 24 }]);
      case 'kayak': return common.concat([
        { name: 'Double paddle! It has a blade on both ends!', x: 10, y: -36, r: 26 },
        { name: 'Cockpit. You sit right inside here!', x: 2, y: -26, r: 18 }]);
      case 'jetski': return common.concat([
        { name: 'Handlebars! Turn them to steer on the waves!', x: 24, y: -56, r: 16 },
        { name: 'Water jet! It shoots water out to zoom forward!', x: -84, y: -6, r: 16 },
        { name: 'Seat', x: -26, y: -36, r: 16 }]);
      case 'speedboat': return common.concat([
        { name: 'Outboard engine! It powers the speedboat!', x: -105, y: -32, r: 20 },
        { name: 'Propeller! It spins fast under the water!', x: -114, y: 0, r: 16 },
        { name: 'Windscreen! It stops water splashing your face!', x: 40, y: -54, r: 18 }]);
      case 'submarine': return [
        { name: 'Searchlight! For seeing deep under the sea!', x: g.light.x, y: g.light.y, r: 18 },
        { name: 'Periscope! For peeking up above the waves!', x: -12, y: -116, r: 20 },
        { name: 'Propeller! It spins to push the submarine through the water!', x: -118, y: -44, r: 18 },
        { name: 'Porthole window! Look, you are inside!', x: 34, y: -44, r: 22 },
        { name: 'Conning tower', x: -8, y: -90, r: 18 }];
      case 'biplane': case 'propplane': return [
        { name: 'Wings! They lift the plane up into the sky!', x: 10, y: -86, r: 24 },
        { name: 'Propeller! It spins super fast to pull the plane forward!', x: 96, y: -40, r: 20 },
        { name: 'Tail fin! It helps the plane steer straight!', x: -84, y: -62, r: 18 },
        { name: 'Cockpit. You sit right inside here!', x: 10, y: -60, r: 20 }];
      case 'helicopter': return [
        { name: 'Rotor blades! They spin fast to lift straight up!', x: 16, y: -98, r: 28 },
        { name: 'Tail rotor! It keeps the helicopter steady!', x: -102, y: -54, r: 18 },
        { name: 'Landing skids! For gentle touchdowns!', x: 12, y: -6, r: 20 },
        { name: 'Cockpit. You sit right inside here!', x: 24, y: -56, r: 20 }];
      case 'jet': return [
        { name: 'Jet engine! Roaring power for supersonic speed!', x: -104, y: -40, r: 22 },
        { name: 'Swept wings! Built for super fast flying!', x: -10, y: -22, r: 22 },
        { name: 'Tail fin! It helps the plane steer straight!', x: -84, y: -74, r: 18 },
        { name: 'Cockpit. You sit right inside here!', x: 14, y: -58, r: 20 }];
      case 'rocket': case 'shuttle': case 'starfighter': return [
        { name: 'Rocket boosters! Blast off into outer space!', x: -102, y: -46, r: 24 },
        { name: 'Nose cone! Pointy for zooming through the sky!', x: 94, y: -46, r: 20 },
        { name: 'Porthole window! Look, you are inside!', x: 28, y: -50, r: 22 },
        { name: 'Tail fins!', x: -82, y: -82, r: 20 }];
      case 'ufo': return [
        { name: 'Glass dome! Great view of all the stars!', x: 0, y: -78, r: 26 },
        { name: 'Rainbow lights! Glowing all around the saucer!', x: 0, y: -40, r: 24 },
        { name: 'Hover beam! Makes the saucer float smoothly!', x: 0, y: -14, r: 22 }];
    }
    return wheels.concat(common);
  };
})();
