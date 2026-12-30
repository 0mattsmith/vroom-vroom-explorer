/* Vroom Vroom Explorer - art: kids, animals, icons and obstacles (all drawn with code) */
(function () {
  'use strict';
  const A = G.Art = {};
  const OUT = '#2b2b38'; // outline colour

  // ---------------- Kids ----------------
  function hairBack(ctx, x, y, r, look) {
    ctx.fillStyle = look.hair;
    if (look.style === 'long') { G.fillRR(ctx, x - r * 1.08, y - r * 0.4, r * 2.16, r * 1.7, r * 0.6, look.hair); }
    else if (look.style === 'bob') { G.fillRR(ctx, x - r * 1.12, y - r * 0.35, r * 2.24, r * 1.25, r * 0.55, look.hair); }
    else if (look.style === 'ponytail') {
      G.ell(ctx, x - r * 1.18, y - r * 0.15, r * 0.42, r * 0.68, look.hair, null, 0, 0.45);
      G.circ(ctx, x - r * 0.95, y - r * 0.45, r * 0.18, look.shirt || '#ff6fae');
    }
    else if (look.style === 'bunches') { G.circ(ctx, x - r * 1.05, y + r * 0.1, r * 0.45, look.hair); G.circ(ctx, x + r * 1.05, y + r * 0.1, r * 0.45, look.hair); }
    else if (look.style === 'puffs') { G.circ(ctx, x - r * 0.8, y - r * 0.85, r * 0.55, look.hair); G.circ(ctx, x + r * 0.8, y - r * 0.85, r * 0.55, look.hair); }
  }
  function hairFront(ctx, x, y, r, look) {
    const h = look.hair;
    ctx.fillStyle = h;
    switch (look.style) {
      case 'buzz':
        ctx.beginPath(); ctx.arc(x, y - r * 0.08, r * 1.01, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill();
        break;
      case 'spiky':
        ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.15);
        for (let i = 0; i <= 6; i++) { const px = x - r + (i * 2 * r) / 6; ctx.lineTo(px, y - r * (i % 2 ? 1.45 : 0.75)); }
        ctx.lineTo(x + r, y - r * 0.15); ctx.arc(x, y, r, 0, Math.PI, true); ctx.closePath(); ctx.fill();
        G.ell(ctx, x, y - r * 0.55, r * 0.98, r * 0.5, h);
        break;
      case 'curly':
        for (let i = 0; i < 7; i++) { const a = Math.PI + (i * Math.PI) / 6; G.circ(ctx, x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.85, r * 0.36, h); }
        G.ell(ctx, x, y - r * 0.55, r * 0.9, r * 0.45, h);
        break;
      default: // short / bob / long / ponytail / bunches / puffs share a cap with a fringe
        ctx.beginPath(); ctx.arc(x, y - r * 0.05, r * 1.04, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
        G.ell(ctx, x - r * 0.3, y - r * 0.5, r * 0.55, r * 0.32, h, null, 0, -0.3);
        G.ell(ctx, x + r * 0.35, y - r * 0.55, r * 0.5, r * 0.28, h, null, 0, 0.3);
    }
  }
  // Front-facing head. o: {helmet: colour, blink, mouth:'smile'|'o'|'sad'}
  A.kidHead = function (ctx, x, y, r, look, o) {
    o = o || {};
    if (!o.helmet) hairBack(ctx, x, y, r, look);
    G.circ(ctx, x, y, r, look.skin, OUT, Math.max(1.5, r * 0.08));
    if (!o.helmet) hairFront(ctx, x, y, r, look);
    // face
    const blink = o.blink || (Math.sin(G.time * 1.3 + x * 0.01) > 0.985);
    if (blink) { G.line(ctx, x - r * 0.48, y + r * 0.05, x - r * 0.22, y + r * 0.05, '#3a2a3a', r * 0.1); G.line(ctx, x + r * 0.22, y + r * 0.05, x + r * 0.48, y + r * 0.05, '#3a2a3a', r * 0.1); }
    else { G.circ(ctx, x - r * 0.35, y + r * 0.05, r * 0.14, OUT); G.circ(ctx, x + r * 0.35, y + r * 0.05, r * 0.14, OUT); G.circ(ctx, x - r * 0.31, y, r * 0.05, '#fff'); G.circ(ctx, x + r * 0.39, y, r * 0.05, '#fff'); }
    if (look.glasses) {
      const gw = Math.max(1.5, r * 0.11);
      G.circ(ctx, x - r * 0.36, y + r * 0.06, r * 0.29, null, '#3a2d54', gw);
      G.circ(ctx, x + r * 0.36, y + r * 0.06, r * 0.29, null, '#3a2d54', gw);
      G.line(ctx, x - r * 0.07, y + r * 0.06, x + r * 0.07, y + r * 0.06, '#3a2d54', gw);
    }
    G.circ(ctx, x - r * 0.6, y + r * 0.35, r * 0.16, 'rgba(255,110,110,0.45)');
    G.circ(ctx, x + r * 0.6, y + r * 0.35, r * 0.16, 'rgba(255,110,110,0.45)');
    ctx.beginPath();
    if (o.mouth === 'o') { G.ell(ctx, x, y + r * 0.45, r * 0.15, r * 0.2, '#7a2630'); }
    else if (o.mouth === 'sad') { ctx.arc(x, y + r * 0.65, r * 0.3, Math.PI * 1.2, Math.PI * 1.8); ctx.strokeStyle = '#5a2a3a'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round'; ctx.stroke(); }
    else { ctx.arc(x, y + r * 0.25, r * 0.35, Math.PI * 0.15, Math.PI * 0.85); ctx.strokeStyle = '#5a2a3a'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round'; ctx.stroke(); }
    if (o.helmet) A.helmetOn(ctx, x, y, r, o.helmet);
  };
  A.helmetOn = function (ctx, x, y, r, col) {
    ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 1.22, Math.PI * 0.98, Math.PI * 2.02); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.stroke();
    // stripe and shine
    ctx.save(); ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 1.22, Math.PI, Math.PI * 2); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#fff'; ctx.fillRect(x - r * 0.18, y - r * 1.4, r * 0.36, r * 1.3);
    G.ell(ctx, x - r * 0.55, y - r * 0.8, r * 0.3, r * 0.15, 'rgba(255,255,255,0.6)', null, 0, -0.5);
    ctx.restore();
    // peak
    G.fillRR(ctx, x - r * 1.3, y - r * 0.2, r * 2.6, r * 0.28, r * 0.12, G.shade(col, -0.3));
    // chin strap
    ctx.beginPath(); ctx.moveTo(x - r * 0.95, y - r * 0.05); ctx.quadraticCurveTo(x, y + r * 1.35, x + r * 0.95, y - r * 0.05);
    ctx.strokeStyle = '#333'; ctx.lineWidth = r * 0.09; ctx.stroke();
  };

  // Standing kid, feet at (x,y). pose: 'stand' | 'wave' | 'cheer'
  A.kid = function (ctx, x, y, s, look, pose, o) {
    o = o || {};
    const pants = look.pants || '#3d5a99';
    const outfit = look.outfit || 'jeans';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.shadow(ctx, 0, 0, 20, 6);
    const step = o.walk ? Math.sin(G.time * 10) * 5 : 0;
    // legs & bottoms
    if (outfit === 'shorts') {
      G.fillRR(ctx, -10 + step * 0.3, -18, 8, 16, 3, look.skin, OUT, 1.5);
      G.fillRR(ctx, 2 - step * 0.3, -18, 8, 16, 3, look.skin, OUT, 1.5);
      G.fillRR(ctx, -12 + step * 0.2, -27, 11, 13, 4, pants, OUT, 2);
      G.fillRR(ctx, 1 - step * 0.2, -27, 11, 13, 4, pants, OUT, 2);
    } else if (outfit === 'dress') {
      G.fillRR(ctx, -10 + step * 0.3, -24, 8, 22, 3, pants, OUT, 1.5);
      G.fillRR(ctx, 2 - step * 0.3, -24, 8, 22, 3, pants, OUT, 1.5);
    } else {
      G.fillRR(ctx, -11 + step * 0.3, -26, 9, 26, 4, pants, OUT, 2);
      G.fillRR(ctx, 2 - step * 0.3, -26, 9, 26, 4, pants, OUT, 2);
    }
    G.fillRR(ctx, -14 + step * 0.3, -6, 13, 7, 3, '#e8e8e8', OUT, 2);
    G.fillRR(ctx, 1 - step * 0.3, -6, 13, 7, 3, '#e8e8e8', OUT, 2);
    // arms
    const wave = Math.sin(G.time * 8) * 0.5;
    ctx.lineCap = 'round';
    const arm = (ax, ay, ang, len) => {
      const ex = ax + Math.cos(ang) * len, ey = ay + Math.sin(ang) * len;
      G.line(ctx, ax, ay, ex, ey, OUT, 9); G.line(ctx, ax, ay, ex, ey, look.shirt, 6);
      G.circ(ctx, ex, ey, 4.5, look.skin, OUT, 1.5);
    };
    if (pose === 'wave') { arm(-12, -46, Math.PI * 0.62, 18); arm(12, -46, -Math.PI * 0.35 + wave, 20); }
    else if (pose === 'cheer') { arm(-12, -46, -Math.PI * 0.7 + wave * 0.3, 20); arm(12, -46, -Math.PI * 0.3 - wave * 0.3, 20); }
    else if (pose === 'reach') { arm(-12, -46, -Math.PI * 0.75, 20); arm(12, -46, -Math.PI * 0.25, 20); }
    else { arm(-12, -46, Math.PI * 0.62, 18); arm(12, -46, Math.PI * 0.38, 18); }
    // torso & outfit
    if (outfit === 'dress') {
      G.poly(ctx, [-13, -52, 13, -52, 20, -18, -20, -18], look.shirt, OUT, 2.5);
      G.circ(ctx, 0, -40, 3, 'rgba(255,255,255,0.7)');
    } else {
      G.fillRR(ctx, -14, -52, 28, 30, 9, look.shirt, OUT, 2.5);
      if (outfit === 'dungarees') {
        G.fillRR(ctx, -13, -38, 26, 17, 6, pants);
        G.fillRR(ctx, -10, -52, 5, 18, 2, pants);
        G.fillRR(ctx, 5, -52, 5, 18, 2, pants);
        G.circ(ctx, -7.5, -39, 2.2, '#ffd23f');
        G.circ(ctx, 7.5, -39, 2.2, '#ffd23f');
      } else {
        G.circ(ctx, 0, -40, 3, 'rgba(255,255,255,0.7)');
      }
    }
    if (o.lifejacket) A.lifejacketOn(ctx, 0, -37, 1);
    A.kidHead(ctx, 0, -68, 17, look, { helmet: o.helmet, mouth: o.mouth });
    ctx.restore();
  };

  A.lifejacketOn = function (ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.fillRR(ctx, -16, -15, 32, 28, 8, '#ff7a1a', OUT, 2);
    G.fillRR(ctx, -4, -15, 8, 28, 2, '#ffd23f');
    G.fillRR(ctx, -16, -5, 32, 5, 2, '#2b2b38');
    G.fillRR(ctx, -4, -6, 8, 7, 2, '#c5ccd6');
    ctx.restore();
  };

  // A kid sitting on a bike/quad/jet ski: hip at (0,0) in local space, facing right
  A.rider = function (ctx, look, o) {
    o = o || {};
    const pants = look.pants || '#3d5a99';
    const hx = o.handX || 30, hy = o.handY || -40, fx = o.footX || 14, fy = o.footY || 22;
    // leg
    G.line(ctx, 0, 0, fx + 4, fy - 14, OUT, 12); G.line(ctx, 0, 0, fx + 4, fy - 14, pants, 9);
    G.line(ctx, fx + 4, fy - 14, fx, fy, OUT, 11); G.line(ctx, fx + 4, fy - 14, fx, fy, look.outfit === 'shorts' ? look.skin : pants, 8);
    G.fillRR(ctx, fx - 4, fy - 3, 14, 7, 3, '#e8e8e8', OUT, 2);
    // torso (leaning forward slightly)
    ctx.save(); ctx.translate(2, -2); ctx.rotate(0.12);
    G.fillRR(ctx, -11, -32, 22, 34, 8, look.shirt, OUT, 2.5);
    if (o.lifejacket) A.lifejacketOn(ctx, 0, -16, 0.85);
    ctx.restore();
    // arm to handlebar
    G.line(ctx, 6, -26, hx, hy, OUT, 9); G.line(ctx, 6, -26, hx, hy, look.shirt, 6);
    G.circ(ctx, hx, hy, 4.5, look.skin, OUT, 1.5);
    A.kidHead(ctx, 8, -46, 15, look, { helmet: o.helmet });
  };

  // ---------------- Coins & stars ----------------
  A.coin = function (ctx, x, y, r) {
    G.circ(ctx, x, y + r * 0.1, r, '#e0a000');
    G.circ(ctx, x, y, r, '#ffd02a');
    G.circ(ctx, x, y, r * 0.74, '#f5b800');
    // heart in the middle
    ctx.save(); ctx.translate(x, y + r * 0.05); const k = r / 26; ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-16, -2, -9, -16, 0, -7); ctx.bezierCurveTo(9, -16, 16, -2, 0, 10);
    ctx.fillStyle = '#ffe680'; ctx.fill(); ctx.restore();
    G.ell(ctx, x - r * 0.42, y - r * 0.42, r * 0.22, r * 0.12, 'rgba(255,255,255,0.8)', null, 0, -0.7);
  };
  // Big friendly cartoon eye for vehicles (looks forward, blinks now and then)
  A.vehEye = function (ctx, x, y, r, lash) {
    const blink = (G.time * 0.9 + x * 0.003) % 4 > 3.88;
    if (blink) { G.line(ctx, x - r * 0.8, y + r * 0.1, x + r * 0.8, y + r * 0.1, '#2b2340', r * 0.28); return; }
    G.ell(ctx, x, y, r * 0.82, r, '#ffffff');
    G.ell(ctx, x + r * 0.22, y + r * 0.1, r * 0.48, r * 0.6, '#2b2340');
    G.circ(ctx, x + r * 0.36, y - r * 0.16, r * 0.17, '#ffffff');
    if (lash) { G.line(ctx, x + r * 0.5, y - r * 0.9, x + r * 0.85, y - r * 1.2, '#2b2340', r * 0.16); G.line(ctx, x + r * 0.15, y - r * 1.0, x + r * 0.3, y - r * 1.35, '#2b2340', r * 0.16); }
  };
  A.star = function (ctx, x, y, r, col) {
    G.starPath(ctx, x, y, r, r * 0.48, 5); ctx.fillStyle = col || '#ffd23f'; ctx.fill();
    ctx.strokeStyle = '#d18b00'; ctx.lineWidth = Math.max(2, r * 0.1); ctx.lineJoin = 'round'; ctx.stroke();
  };

  // ---------------- Tyres (used in garage/pit-stop/icons) ----------------
  // Draw a wheel of radius r with tyre type. angle = rotation
  A.wheel = function (ctx, x, y, r, type, angle, o) {
    o = o || {};
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0);
    const flat = o.flat;
    if (flat) ctx.scale(1.12, 0.78);
    const tyreCol = '#26262e';
    if (type === 'mud') {
      // chunky tread blocks
      const n = 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.save(); ctx.rotate(a);
        G.fillRR(ctx, -r * 0.2, -r * 1.1, r * 0.4, r * 0.3, r * 0.06, tyreCol);
        ctx.restore();
      }
      G.circ(ctx, 0, 0, r * 0.95, tyreCol);
    } else if (type === 'snow') {
      G.circ(ctx, 0, 0, r, tyreCol);
      ctx.strokeStyle = '#8fa3b8'; ctx.lineWidth = Math.max(1, r * 0.06);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
        ctx.lineTo(Math.cos(a + 0.12) * r * 0.9, Math.sin(a + 0.12) * r * 0.9);
        ctx.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
        ctx.stroke();
      }
    } else {
      G.circ(ctx, 0, 0, r, tyreCol);
      G.circ(ctx, 0, 0, r * 0.86, null, '#3b3b46', Math.max(1, r * 0.05));
    }
    // rim
    const rimR = r * 0.55;
    G.circ(ctx, 0, 0, rimR, o.rim || '#c9ced6', '#7d8590', Math.max(1, r * 0.06));
    ctx.strokeStyle = '#8a929e'; ctx.lineWidth = Math.max(1.5, r * 0.08);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rimR * 0.9, Math.sin(a) * rimR * 0.9); ctx.stroke();
    }
    G.circ(ctx, 0, 0, rimR * 0.3, type === 'snow' ? '#5fb6ff' : type === 'mud' ? '#a0662b' : '#6f7782');
    ctx.restore();
  };

  // ---------------- Icons ----------------
  A.icon = function (ctx, name, x, y, size, o) {
    o = o || {};
    const s = size / 100;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (name) {
      case 'axe':
        ctx.rotate(-0.5);
        G.fillRR(ctx, -7, -40, 14, 90, 6, '#b5763a', OUT, 4);
        ctx.beginPath(); ctx.moveTo(4, -38); ctx.lineTo(40, -50); ctx.quadraticCurveTo(50, -22, 40, 4); ctx.lineTo(4, -10); ctx.closePath();
        ctx.fillStyle = '#c7d0db'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 4; ctx.stroke();
        G.line(ctx, 38, -46, 44, -2, '#fff', 4);
        break;
      case 'hammer':
        ctx.rotate(-0.5);
        G.fillRR(ctx, -7, -30, 14, 80, 6, '#d39a52', OUT, 4);
        G.fillRR(ctx, -32, -48, 64, 28, 6, '#8d96a3', OUT, 4);
        G.fillRR(ctx, -28, -45, 56, 8, 4, 'rgba(255,255,255,0.35)');
        break;
      case 'shovel':
        ctx.rotate(-0.5);
        G.fillRR(ctx, -5, -50, 10, 70, 5, '#b5763a', OUT, 4);
        G.fillRR(ctx, -16, -56, 32, 10, 5, '#b5763a', OUT, 4);
        ctx.beginPath(); ctx.moveTo(-22, 16); ctx.lineTo(22, 16); ctx.lineTo(22, 40); ctx.quadraticCurveTo(0, 62, -22, 40); ctx.closePath();
        ctx.fillStyle = '#e04b3a'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 4; ctx.stroke();
        break;
      case 'key':
        ctx.rotate(-0.6);
        G.circ(ctx, 0, -28, 20, null, OUT, 16); G.circ(ctx, 0, -28, 20, null, '#ffcc29', 10);
        G.fillRR(ctx, -6, -8, 12, 58, 4, '#ffcc29', OUT, 4);
        G.fillRR(ctx, 4, 30, 16, 9, 2, '#ffcc29', OUT, 3); G.fillRR(ctx, 4, 42, 12, 8, 2, '#ffcc29', OUT, 3);
        break;
      case 'helmet':
        A.helmetOn(ctx, 0, 10, 36, o.color || '#e63946');
        break;
      case 'lifejacket':
        A.lifejacketOn(ctx, 0, 0, 2.2);
        break;
      case 'coin': A.coin(ctx, 0, 0, 40); break;
      case 'star': A.star(ctx, 0, 0, 44); break;
      case 'tyre': A.wheel(ctx, 0, 0, 44, o.type || 'road', 0); break;
      case 'snow':
      case 'snowflake':
        ctx.strokeStyle = '#5fb6ff'; ctx.lineWidth = 9;
        for (let i = 0; i < 6; i++) {
          ctx.save(); ctx.rotate((i * Math.PI) / 3);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -42); ctx.moveTo(0, -26); ctx.lineTo(-12, -36); ctx.moveTo(0, -26); ctx.lineTo(12, -36); ctx.stroke();
          ctx.restore();
        }
        break;
      case 'mud':
        ctx.fillStyle = '#7a4a22';
        ctx.beginPath();
        for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 26 : 42; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fill();
        G.circ(ctx, -10, -8, 10, '#9a6332'); G.circ(ctx, 46, 30, 8, '#7a4a22'); G.circ(ctx, -44, 28, 6, '#7a4a22');
        break;
      case 'road':
        G.fillRR(ctx, -46, -30, 92, 60, 12, '#555a63', OUT, 4);
        for (let i = -1; i <= 1; i++) G.fillRR(ctx, i * 30 - 9, -4, 18, 8, 3, '#fff');
        break;
      case 'sand':
        G.ell(ctx, 0, 14, 48, 26, '#f2d28b', '#c9a35c', 4);
        G.ell(ctx, -10, 6, 30, 14, '#f7e0a8');
        break;
      case 'lightbulb':
        G.circ(ctx, 0, -10, 34, o.on ? '#fff36b' : '#fff9c4', OUT, 4);
        G.fillRR(ctx, -16, 20, 32, 24, 5, '#9aa3ae', OUT, 4);
        G.line(ctx, -14, 30, 14, 30, OUT, 3);
        if (o.on) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 6; for (let i = 0; i < 7; i++) { const a = -Math.PI + (i * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, -10 + Math.sin(a) * 44); ctx.lineTo(Math.cos(a) * 56, -10 + Math.sin(a) * 56); ctx.stroke(); } }
        break;
      case 'home':
        G.poly(ctx, [-40, -2, 0, -40, 40, -2], '#fff', OUT, 5);
        G.fillRR(ctx, -28, -6, 56, 42, 4, '#fff', OUT, 5);
        G.fillRR(ctx, -9, 12, 18, 24, 3, '#e63946');
        break;
      case 'play':
        G.poly(ctx, [-24, -36, 36, 0, -24, 36], '#fff', null);
        break;
      case 'back':
        G.poly(ctx, [24, -36, -36, 0, 24, 36], '#fff', null);
        break;
      case 'wrench':
        ctx.rotate(0.7);
        G.fillRR(ctx, -8, -20, 16, 64, 7, '#c5ccd6', OUT, 4);
        G.circ(ctx, 0, -30, 22, '#c5ccd6', OUT, 4);
        G.fillRR(ctx, -7, -56, 14, 26, 3, o.bg || '#ff8c1a');
        break;
      case 'paint':
        G.fillRR(ctx, -30, -20, 60, 56, 8, '#dfe5ec', OUT, 4);
        G.ell(ctx, 0, -20, 30, 10, '#e63946', OUT, 4);
        G.fillRR(ctx, 8, -26, 12, 34, 6, '#e63946');
        ctx.beginPath(); ctx.arc(0, -24, 38, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 4; ctx.stroke();
        break;
      case 'skin':
        // Bright hero shield & star badge for vehicle skins tab
        G.circ(ctx, 0, 0, 42, '#d92631', OUT, 4);
        G.circ(ctx, 0, 0, 31, '#ffffff');
        G.circ(ctx, 0, 0, 21, '#1c4fb8');
        G.starPath(ctx, 0, 1, 15, 6.5, 5); ctx.fillStyle = '#ffd23f'; ctx.fill();
        break;
      case 'engine':
        G.fillRR(ctx, -38, -18, 76, 44, 8, '#8d96a3', OUT, 4);
        for (let i = 0; i < 3; i++) G.fillRR(ctx, -30 + i * 22, -38, 16, 22, 4, '#b0b8c3', OUT, 3);
        G.fillRR(ctx, -46, -4, 10, 18, 3, '#6b7480', OUT, 3);
        G.circ(ctx, 18, 4, 9, '#e63946');
        break;
      case 'horn':
        ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(10, -14); ctx.lineTo(40, -38); ctx.lineTo(40, 38); ctx.lineTo(10, 14); ctx.lineTo(-40, 10); ctx.closePath();
        ctx.fillStyle = '#ffcc29'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 4; ctx.stroke();
        G.circ(ctx, -42, 0, 12, '#e63946', OUT, 4);
        break;
      case 'car':
        G.fillRR(ctx, -46, -14, 92, 28, 12, o.color || '#e63946', OUT, 4);
        G.fillRR(ctx, -26, -36, 50, 26, 10, o.color || '#e63946', OUT, 4);
        G.fillRR(ctx, -18, -30, 16, 14, 4, '#bfe6ff'); G.fillRR(ctx, 2, -30, 16, 14, 4, '#bfe6ff');
        A.wheel(ctx, -24, 16, 13, 'road', 0); A.wheel(ctx, 24, 16, 13, 'road', 0);
        break;
      case 'boat':
        G.poly(ctx, [-46, -2, 48, -2, 30, 26, -36, 26], o.color || '#2f80ed', OUT, 4);
        G.line(ctx, -8, -2, -8, -38, '#8a5a2b', 5);
        G.poly(ctx, [-5, -36, 26, -12, -5, -12], '#ffd23f', OUT, 3);
        ctx.beginPath(); ctx.moveTo(-48, 28); ctx.quadraticCurveTo(-24, 20, 0, 28); ctx.quadraticCurveTo(24, 36, 48, 28);
        ctx.strokeStyle = '#4fb3f6'; ctx.lineWidth = 7; ctx.stroke();
        break;
      case 'plane':
        // Bright cartoon aeroplane + little star for Air & Space garage tab!
        G.poly(ctx, [-40, 2, -26, -22, -14, 2], '#e63946', OUT, 3);
        G.ell(ctx, 4, 4, 40, 14, o.color || '#2f80ed', OUT, 3);
        G.poly(ctx, [-8, 2, 16, -34, 28, -34, 14, 2], '#ffd23f', OUT, 3);
        G.poly(ctx, [-6, 12, 12, 32, 22, 32, 14, 12], '#ffd23f', OUT, 3);
        G.circ(ctx, 22, 2, 7, '#bfe6ff');
        break;
      case 'spacehelmet':
        G.circ(ctx, 0, 2, 38, '#ffffff', '#cfd8e3', 5);
        G.ell(ctx, 6, 2, 24, 20, '#3da8f0', '#2b2b38', 3);
        G.ell(ctx, 0, -6, 10, 6, 'rgba(255,255,255,0.65)', null, 0, -0.4);
        G.fillRR(ctx, -28, 30, 56, 12, 5, '#ff8c1a');
        break;
      case 'fuel':
        G.fillRR(ctx, -26, -40, 44, 80, 8, '#e63946', OUT, 4);
        G.fillRR(ctx, -18, -30, 28, 20, 4, '#fff');
        ctx.beginPath(); ctx.moveTo(18, -20); ctx.lineTo(34, -6); ctx.lineTo(34, 24); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 6; ctx.stroke();
        break;
      case 'belt':
        G.fillRR(ctx, -40, -12, 44, 24, 6, '#555', OUT, 4);
        G.fillRR(ctx, 0, -18, 40, 36, 6, '#c5ccd6', OUT, 4);
        G.fillRR(ctx, 10, -6, 20, 12, 3, '#e63946');
        break;
      case 'tick':
        ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-10, 26); ctx.lineTo(36, -26);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.stroke();
        break;
      case 'lock':
        ctx.beginPath(); ctx.arc(0, -14, 20, Math.PI, 0); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 12; ctx.stroke();
        ctx.strokeStyle = '#9aa3ae'; ctx.lineWidth = 7; ctx.stroke();
        G.fillRR(ctx, -30, -14, 60, 46, 8, '#ffcc29', OUT, 4);
        G.circ(ctx, 0, 6, 7, OUT);
        break;
      case 'map':
        G.poly(ctx, [-44, -30, -14, -40, 14, -30, 44, -40, 44, 34, 14, 44, -14, 34, -44, 44], '#f6e7b4', OUT, 4);
        G.line(ctx, -14, -40, -14, 34, '#c9b37a', 3); G.line(ctx, 14, -30, 14, 44, '#c9b37a', 3);
        ctx.setLineDash([6, 6]); G.line(ctx, -34, 24, 30, -20, '#e63946', 5); ctx.setLineDash([]);
        G.circ(ctx, 30, -20, 7, '#e63946');
        break;
      case 'gear':
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate((i * Math.PI) / 4); ctx.fillRect(-9, -44, 18, 20); ctx.restore(); }
        G.circ(ctx, 0, 0, 30, '#fff'); G.circ(ctx, 0, 0, 12, o.bg || '#777');
        break;
    }
    ctx.restore();
  };

  // ---------------- Obstacles ----------------
  // Each has: name (spoken), w/h (hit box), draw(ctx) at ground origin (0,0)
  const O = G.OBST = {};
  function def(id, name, w, h, draw) { O[id] = { id, name, w, h, draw }; }

  def('cone', 'Cone', 44, 62, (ctx) => {
    G.fillRR(ctx, -24, -8, 48, 9, 3, '#e8571e', OUT, 3);
    G.poly(ctx, [-17, -8, 17, -8, 4, -62, -4, -62], '#ff7a2e', OUT, 3);
    G.poly(ctx, [-12, -26, 12, -26, 9, -38, -9, -38], '#fff');
    G.poly(ctx, [-7, -48, 7, -48, 5, -55, -5, -55], '#fff');
  });
  def('stopSign', 'Stop sign', 54, 118, (ctx) => {
    G.fillRR(ctx, -4, -80, 8, 80, 3, '#9aa3ae', OUT, 2.5);
    ctx.save(); ctx.translate(0, -88);
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30); } ctx.closePath();
    ctx.fillStyle = '#d7263d'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 1.5; ctx.stroke();
    G.txt(ctx, 'STOP', 0, 1, 15, '#fff');
    ctx.restore();
  });
  def('giveWay', 'Give way sign', 60, 112, (ctx) => {
    G.fillRR(ctx, -4, -74, 8, 74, 3, '#9aa3ae', OUT, 2.5);
    G.poly(ctx, [-32, -112, 32, -112, 0, -60], '#d7263d', OUT, 3);
    G.poly(ctx, [-20, -105, 20, -105, 0, -72], '#fff');
  });
  def('speedSign', 'Speed sign', 56, 116, (ctx) => {
    G.fillRR(ctx, -4, -80, 8, 80, 3, '#9aa3ae', OUT, 2.5);
    G.circ(ctx, 0, -88, 28, '#fff', '#d7263d', 7);
    G.circ(ctx, 0, -88, 31, null, OUT, 1.5);
    G.txt(ctx, '20', 0, -87, 22, '#222');
  });
  def('barrel', 'Barrel', 46, 64, (ctx) => {
    G.fillRR(ctx, -22, -62, 44, 62, 8, '#2f80ed', OUT, 3);
    G.fillRR(ctx, -22, -48, 44, 6, 2, '#1d5fbf'); G.fillRR(ctx, -22, -18, 44, 6, 2, '#1d5fbf');
    G.fillRR(ctx, -14, -58, 7, 52, 3, 'rgba(255,255,255,0.3)');
  });
  def('box', 'Box', 52, 50, (ctx) => {
    G.fillRR(ctx, -26, -50, 52, 50, 4, '#d9a15b', OUT, 3);
    G.fillRR(ctx, -6, -50, 12, 50, 0, '#c58a44');
    G.line(ctx, -26, -50, 26, -50, OUT, 3);
  });
  def('crate', 'Crate', 54, 52, (ctx) => {
    G.fillRR(ctx, -27, -52, 54, 52, 3, '#c88a48', OUT, 3);
    G.line(ctx, -24, -49, 24, -3, '#9a6430', 6); G.line(ctx, -24, -3, 24, -49, '#9a6430', 6);
    G.fillRR(ctx, -27, -52, 54, 52, 3, null, OUT, 3);
    G.fillRR(ctx, -27, -52, 54, 8, 2, '#a86d34', OUT, 2); G.fillRR(ctx, -27, -8, 54, 8, 2, '#a86d34', OUT, 2);
  });
  def('hay', 'Hay bale', 70, 52, (ctx) => {
    G.fillRR(ctx, -35, -52, 70, 52, 10, '#f1c94b', OUT, 3);
    ctx.strokeStyle = '#d4a52a'; ctx.lineWidth = 2;
    for (let i = -28; i < 30; i += 9) { ctx.beginPath(); ctx.moveTo(i, -48); ctx.lineTo(i + 5, -6); ctx.stroke(); }
    G.fillRR(ctx, -35, -38, 70, 5, 2, '#b5492b'); G.fillRR(ctx, -35, -18, 70, 5, 2, '#b5492b');
  });
  def('pumpkin', 'Pumpkin', 54, 48, (ctx) => {
    G.ell(ctx, -12, -22, 16, 21, '#f2861f', OUT, 3); G.ell(ctx, 12, -22, 16, 21, '#f2861f', OUT, 3);
    G.ell(ctx, 0, -22, 16, 22, '#ff9a2e', OUT, 3);
    G.fillRR(ctx, -3, -50, 7, 10, 3, '#5a8f2a', OUT, 2);
  });
  def('churn', 'Milk churn', 40, 64, (ctx) => {
    G.fillRR(ctx, -18, -50, 36, 50, 8, '#cfd6de', OUT, 3);
    G.fillRR(ctx, -11, -62, 22, 14, 4, '#b9c1cb', OUT, 3);
    G.fillRR(ctx, -18, -30, 36, 6, 2, '#a8b0ba');
    G.txt(ctx, 'MILK', 0, -14, 10, '#2f80ed');
  });
  def('mushroom', 'Mushroom', 52, 54, (ctx) => {
    G.fillRR(ctx, -10, -30, 20, 30, 8, '#f6ead2', OUT, 3);
    ctx.beginPath(); ctx.arc(0, -28, 26, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#e8343f'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    G.circ(ctx, -10, -40, 5, '#fff'); G.circ(ctx, 9, -44, 4, '#fff'); G.circ(ctx, 14, -33, 3, '#fff');
  });
  def('log', 'Log', 78, 34, (ctx) => {
    G.fillRR(ctx, -38, -32, 72, 32, 14, '#9b6331', OUT, 3);
    G.ell(ctx, 34, -16, 10, 16, '#e3b77a', OUT, 3); G.ell(ctx, 34, -16, 5, 8, null, '#b88447', 2);
    G.line(ctx, -26, -22, 10, -22, '#7a4a22', 2); G.line(ctx, -20, -10, 18, -10, '#7a4a22', 2);
  });
  def('pinecone', 'Pine cone', 40, 52, (ctx) => {
    G.ell(ctx, 0, -24, 17, 24, '#8a5a2b', OUT, 3);
    ctx.strokeStyle = '#5e3a18'; ctx.lineWidth = 2;
    for (let i = -16; i < 0; i += 7) { ctx.beginPath(); ctx.arc(0, -24 + i + 10, 15, 0.3, Math.PI - 0.3); ctx.stroke(); }
  });
  def('tyre', 'Old tyre', 56, 56, (ctx) => {
    A.wheel(ctx, 0, -28, 27, 'road', 0, { rim: '#888' });
  });
  def('snowman', 'Snowman', 58, 96, (ctx) => {
    G.circ(ctx, 0, -26, 26, '#fff', '#9db3c9', 3);
    G.circ(ctx, 0, -66, 19, '#fff', '#9db3c9', 3);
    G.circ(ctx, -6, -70, 2.5, OUT); G.circ(ctx, 6, -70, 2.5, OUT);
    G.poly(ctx, [0, -64, 14, -61, 0, -60], '#ff8c1a');
    G.fillRR(ctx, -16, -86, 32, 6, 2, '#333'); G.fillRR(ctx, -10, -104, 20, 20, 3, '#333');
    G.fillRR(ctx, -20, -50, 40, 7, 3, '#e63946');
    G.circ(ctx, 0, -34, 3, OUT); G.circ(ctx, 0, -22, 3, OUT);
  });
  def('present', 'Present', 50, 54, (ctx) => {
    G.fillRR(ctx, -24, -46, 48, 46, 4, '#2fb34a', OUT, 3);
    G.fillRR(ctx, -5, -46, 10, 46, 0, '#ffd23f');
    G.fillRR(ctx, -24, -28, 48, 9, 0, '#ffd23f');
    G.ell(ctx, -9, -51, 10, 6, '#ffd23f', OUT, 2, -0.4); G.ell(ctx, 9, -51, 10, 6, '#ffd23f', OUT, 2, 0.4);
  });
  def('ice', 'Ice block', 54, 50, (ctx) => {
    G.fillRR(ctx, -27, -50, 54, 50, 6, 'rgba(170,225,255,0.9)', '#6fb6e6', 3);
    G.line(ctx, -16, -40, -2, -40, '#fff', 4); G.line(ctx, -18, -30, -12, -30, '#fff', 4);
  });
  def('sandcastle', 'Sandcastle', 66, 64, (ctx) => {
    G.fillRR(ctx, -32, -34, 64, 34, 3, '#f0cf86', '#c9a35c', 3);
    G.fillRR(ctx, -14, -58, 28, 26, 2, '#f0cf86', '#c9a35c', 3);
    for (let i = -32; i < 32; i += 12) G.fillRR(ctx, i, -40, 7, 7, 1, '#f0cf86', '#c9a35c', 2);
    G.line(ctx, 0, -58, 0, -78, OUT, 2); G.poly(ctx, [0, -78, 16, -72, 0, -66], '#e63946');
  });
  def('beachball', 'Beach ball', 52, 52, (ctx) => {
    G.circ(ctx, 0, -26, 26, '#fff', OUT, 3);
    ctx.save(); ctx.beginPath(); ctx.arc(0, -26, 26, 0, Math.PI * 2); ctx.clip();
    const cols = ['#e63946', '#ffd23f', '#2f80ed'];
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(0, -26); ctx.arc(0, -26, 28, i * 2.1, i * 2.1 + 1.05); ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill(); }
    ctx.restore(); G.circ(ctx, 0, -26, 26, null, OUT, 3); G.circ(ctx, 0, -26, 5, '#fff');
  });
  def('bucket', 'Bucket', 46, 52, (ctx) => {
    G.poly(ctx, [-20, -42, 20, -42, 15, 0, -15, 0], '#ff6fae', OUT, 3);
    ctx.beginPath(); ctx.arc(0, -42, 20, Math.PI, 0); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
    G.fillRR(ctx, -20, -44, 40, 6, 3, '#ff8fc2', OUT, 2);
  });
  def('roadworks', 'Road works sign', 62, 92, (ctx) => {
    G.line(ctx, -18, 0, 0, -50, OUT, 4); G.line(ctx, 18, 0, 0, -50, OUT, 4);
    G.poly(ctx, [-30, -44, 30, -44, 0, -92], '#d7263d', OUT, 3);
    G.poly(ctx, [-19, -50, 19, -50, 0, -80], '#fff');
    G.circ(ctx, 0, -64, 5, OUT); G.line(ctx, -2, -58, -8, -52, OUT, 3);
  });
  def('bricks', 'Bricks', 64, 44, (ctx) => {
    const c = '#c4532f';
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r === 2 ? 1 : 0); i++) {
      const off = r === 1 ? -10 : r === 2 ? 0 : -20;
      G.fillRR(ctx, off + i * 20 - 10 + (r === 2 ? -10 : 0), -14 - r * 14, 20, 14, 2, c, OUT, 2);
    }
  });
  def('buoy', 'Buoy', 48, 72, (ctx) => {
    G.ell(ctx, 0, -10, 24, 10, '#e63946', OUT, 2.5);
    G.poly(ctx, [-16, -12, 16, -12, 7, -56, -7, -56], '#ffffff', OUT, 2.5);
    G.poly(ctx, [-12, -26, 12, -26, 9, -40, -9, -40], '#e63946');
    G.circ(ctx, 0, -62, 6, '#ffd23f');
  });
  def('driftwood', 'Floating log', 76, 30, (ctx) => {
    G.fillRR(ctx, -38, -22, 76, 20, 10, '#9b6331', OUT, 2.5);
    G.line(ctx, -26, -2, 26, -2, 'rgba(255,255,255,0.65)', 3);
  });
  def('rubberduck', 'Rubber duck', 48, 48, (ctx) => {
    G.ell(ctx, 0, -14, 20, 13, '#ffd93b', OUT, 2.5);
    G.circ(ctx, 11, -30, 11, '#ffd93b', OUT, 2.5);
    G.circ(ctx, 15, -32, 2.2, OUT);
    G.poly(ctx, [20, -30, 29, -28, 20, -25], '#ff8c1a');
  });
  def('lifering', 'Life ring', 54, 40, (ctx) => {
    G.ell(ctx, 0, -14, 26, 14, '#ffffff', OUT, 2.5);
    G.fillRR(ctx, -26, -17, 10, 6, 2, '#e63946'); G.fillRR(ctx, 16, -17, 10, 6, 2, '#e63946');
    G.ell(ctx, 0, -14, 12, 6, '#2898e8');
  });
  def('coral', 'Coral', 58, 62, (ctx) => {
    G.fillRR(ctx, -6, -54, 12, 54, 6, '#ff6fae');
    G.fillRR(ctx, -22, -40, 11, 28, 5, '#ff6fae'); G.fillRR(ctx, -18, -18, 16, 10, 4, '#ff6fae');
    G.fillRR(ctx, 11, -44, 11, 30, 5, '#ff6fae'); G.fillRR(ctx, 4, -20, 16, 10, 4, '#ff6fae');
  });
  def('clam', 'Giant clam', 56, 44, (ctx) => {
    G.ell(ctx, 0, -10, 26, 12, '#d484b8', OUT, 2.5);
    ctx.save(); ctx.translate(-18, -14); ctx.rotate(-0.45);
    G.ell(ctx, 18, -8, 25, 12, '#e59bc9', OUT, 2.5);
    ctx.restore();
    G.circ(ctx, 2, -16, 8, '#fff7e6');
  });
  def('seaweed', 'Seaweed', 46, 68, (ctx) => {
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(k * 10, 0);
      ctx.quadraticCurveTo(k * 10 + 8, -28, k * 10 - 4, -56 - Math.abs(k) * 6);
      ctx.strokeStyle = k === 0 ? '#2ec4b6' : '#25a87a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    }
  });
  def('dinoegg', 'Dino egg', 46, 56, (ctx) => {
    G.ell(ctx, 0, -26, 21, 27, '#fff3d1', OUT, 2.5);
    G.circ(ctx, -8, -32, 6, '#4cc93f'); G.circ(ctx, 9, -20, 5, '#4cc93f'); G.circ(ctx, 4, -40, 4, '#2fb34a');
  });
  def('fern', 'Jungle fern', 58, 52, (ctx) => {
    for (let k = -2; k <= 2; k++) {
      ctx.save(); ctx.translate(0, -4); ctx.rotate(k * 0.42);
      G.ell(ctx, 0, -24, 9, 24, k % 2 ? '#3fa64a' : '#2d8a3e');
      ctx.restore();
    }
  });
  def('amber', 'Amber stone', 48, 48, (ctx) => {
    G.poly(ctx, [-20, 0, -24, -26, -6, -46, 18, -38, 22, -10, 14, 0], '#ff9f1c', '#b5630a', 2.5);
    G.ell(ctx, -6, -28, 7, 4, 'rgba(255,255,255,0.55)', null, 0, -0.5);
  });
  def('acacia', 'Savannah bush', 60, 46, (ctx) => {
    G.circ(ctx, -16, -16, 16, '#6ca347'); G.circ(ctx, 16, -16, 16, '#6ca347'); G.circ(ctx, 0, -24, 20, '#7cb854');
    G.circ(ctx, -8, -26, 4, '#ffd23f'); G.circ(ctx, 10, -18, 4, '#ff6b6b');
  });
  def('drum', 'Bongo drum', 46, 54, (ctx) => {
    G.poly(ctx, [-18, -48, 18, -48, 13, 0, -13, 0], '#c87a38', OUT, 2.5);
    G.ell(ctx, 0, -48, 18, 6, '#fff3d6', OUT, 2);
    G.line(ctx, -15, -32, 15, -32, '#e63946', 4);
    G.line(ctx, -14, -18, 14, -18, '#ffd23f', 4);
  });
  def('cloud', 'Fluffy cloud', 68, 44, (ctx) => {
    G.ell(ctx, 0, -16, 30, 14, '#ffffff');
    G.circ(ctx, -14, -22, 15, '#ffffff'); G.circ(ctx, 10, -26, 18, '#ffffff');
    G.circ(ctx, -6, -20, 2.5, OUT); G.circ(ctx, 8, -20, 2.5, OUT);
  });
  def('balloon', 'Balloon', 44, 72, (ctx) => {
    G.line(ctx, 0, -24, 0, 0, '#ffffff', 2.5);
    G.ell(ctx, 0, -46, 20, 24, '#ff595e', OUT, 2.5);
    G.ell(ctx, -6, -54, 6, 4, 'rgba(255,255,255,0.55)', null, 0, -0.5);
  });
  def('asteroid', 'Space rock', 54, 52, (ctx) => {
    G.circ(ctx, 0, -26, 24, '#8d96a3', OUT, 2.5);
    G.circ(ctx, -8, -32, 6, '#6b7480'); G.circ(ctx, 10, -20, 5, '#6b7480'); G.circ(ctx, -2, -14, 4, '#6b7480');
  });
  def('starorb', 'Shooting star', 54, 54, (ctx) => {
    G.starPath(ctx, 0, -26, 26, 12, 5); ctx.fillStyle = '#ffd23f'; ctx.fill();
    G.circ(ctx, -6, -28, 2.5, OUT); G.circ(ctx, 6, -28, 2.5, OUT);
  });

  // ---------------- Animals ----------------
  // all drawn facing right at ground (0,0); t = animation clock; dir 1 right / -1 left
  A.animal = function (ctx, kind, x, y, s, t, dir, walking) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (dir || 1), s);
    const leg = walking ? Math.sin(t * 12) * 5 : 0;
    G.shadow(ctx, 0, 0, kind === 'cow' ? 40 : 26, 6);
    switch (kind) {
      case 'sheep': {
        G.line(ctx, -14, -16, -14 + leg, 0, OUT, 6); G.line(ctx, 14, -16, 14 - leg, 0, OUT, 6);
        G.line(ctx, -6, -16, -6 - leg, 0, '#555', 6); G.line(ctx, 6, -16, 6 + leg, 0, '#555', 6);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; G.circ(ctx, Math.cos(a) * 20, -30 + Math.sin(a) * 11, 11, '#f6f6f6', '#cfcfcf', 2); }
        G.ell(ctx, 0, -30, 24, 15, '#fff');
        G.ell(ctx, 26, -36, 10, 12, '#3a3a44');
        G.ell(ctx, 20, -42, 7, 4, '#3a3a44', null, 0, -0.6);
        G.circ(ctx, 29, -38, 2.5, '#fff'); G.circ(ctx, 29.5, -38, 1.3, OUT);
        G.circ(ctx, 21, -46, 7, '#fff');
        break;
      }
      case 'cow': {
        G.line(ctx, -24, -24, -24 + leg, 0, OUT, 8); G.line(ctx, 22, -24, 22 - leg, 0, OUT, 8);
        G.line(ctx, -14, -24, -14 - leg, 0, '#555', 8); G.line(ctx, 12, -24, 12 + leg, 0, '#555', 8);
        G.fillRR(ctx, -36, -56, 70, 36, 16, '#fff', OUT, 3);
        G.ell(ctx, -16, -44, 10, 8, OUT); G.ell(ctx, 10, -48, 8, 6, OUT); G.ell(ctx, -2, -30, 7, 5, OUT);
        G.fillRR(ctx, 28, -70, 26, 30, 10, '#fff', OUT, 3);
        G.ell(ctx, 44, -44, 14, 9, '#ffb3c1', OUT, 2);
        G.circ(ctx, 40, -44, 2, OUT); G.circ(ctx, 48, -44, 2, OUT);
        G.circ(ctx, 38, -60, 3, OUT); G.circ(ctx, 48, -60, 3, OUT);
        G.poly(ctx, [30, -70, 26, -82, 36, -72], '#f0e0c0', OUT, 2); G.poly(ctx, [50, -70, 56, -82, 46, -72], '#f0e0c0', OUT, 2);
        G.line(ctx, -36, -50, -44, -30, OUT, 3);
        G.ell(ctx, 0, -22, 8, 5, '#ffb3c1');
        break;
      }
      case 'duck': case 'duckling': {
        const big = kind === 'duck';
        const body = big ? '#f5f5f0' : '#ffd93b';
        G.line(ctx, -3, -8, -3 + leg * 0.5, 0, '#ff8c1a', 3); G.line(ctx, 4, -8, 4 - leg * 0.5, 0, '#ff8c1a', 3);
        G.ell(ctx, 0, -16, big ? 18 : 12, big ? 12 : 9, body, OUT, 2.5);
        G.poly(ctx, [big ? -16 : -10, -18, big ? -26 : -17, -24, big ? -14 : -9, -10], body, OUT, 2);
        G.circ(ctx, big ? 12 : 8, big ? -32 : -26, big ? 10 : 8, big ? '#2f8f4a' : body, OUT, 2.5);
        G.circ(ctx, big ? 15 : 10, big ? -34 : -28, 2, OUT);
        G.poly(ctx, [big ? 20 : 14, big ? -32 : -27, big ? 30 : 22, big ? -30 : -25, big ? 20 : 14, big ? -27 : -23], '#ff9a1a', OUT, 1.5);
        G.ell(ctx, -2, -17, big ? 9 : 6, big ? 5 : 4, G.shade(body, -0.1), null, 0, 0.2);
        break;
      }
      case 'penguin': {
        G.ell(ctx, -5, 0, 7, 3, '#ff9a1a'); G.ell(ctx, 7, 0, 7, 3, '#ff9a1a');
        const wob = walking ? Math.sin(t * 12) * 0.12 : 0;
        ctx.rotate(wob);
        G.ell(ctx, 0, -24, 16, 24, '#24262e', OUT, 2);
        G.ell(ctx, 4, -22, 10, 18, '#fff');
        G.circ(ctx, 2, -48, 12, '#24262e');
        G.circ(ctx, 6, -50, 3.5, '#fff'); G.circ(ctx, 7, -50, 1.8, OUT);
        G.poly(ctx, [12, -48, 20, -45, 12, -43], '#ff9a1a');
        G.ell(ctx, -12, -24, 4, 13, '#24262e', null, 0, 0.3);
        break;
      }
      case 'crab': {
        ctx.strokeStyle = '#c0302a'; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const k = walking ? Math.sin(t * 16 + i) * 3 : 0;
          ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-20 - i * 3, -6 + k); ctx.lineTo(-24 - i * 3, 0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(20 + i * 3, -6 - k); ctx.lineTo(24 + i * 3, 0); ctx.stroke();
        }
        G.ell(ctx, 0, -12, 18, 10, '#e8463c', OUT, 2.5);
        G.circ(ctx, -22, -26, 7, '#e8463c', OUT, 2); G.circ(ctx, 22, -26, 7, '#e8463c', OUT, 2);
        G.line(ctx, -14, -16, -20, -22, OUT, 3); G.line(ctx, 14, -16, 20, -22, OUT, 3);
        G.line(ctx, -5, -20, -6, -28, OUT, 2); G.line(ctx, 5, -20, 6, -28, OUT, 2);
        G.circ(ctx, -6, -30, 4, '#fff', OUT, 1.5); G.circ(ctx, 6, -30, 4, '#fff', OUT, 1.5);
        G.circ(ctx, -6, -30, 1.8, OUT); G.circ(ctx, 6, -30, 1.8, OUT);
        break;
      }
      case 'dolphin': {
        const hop = Math.sin(t * 7) * 8;
        ctx.translate(0, -14 + hop);
        ctx.rotate(Math.cos(t * 7) * 0.18);
        G.ell(ctx, 0, -12, 30, 13, '#56b4e9');
        G.ell(ctx, 3, -8, 22, 7, '#e4f6ff');
        G.poly(ctx, [-4, -22, 4, -36, 10, -22], '#3f9cd6');
        G.poly(ctx, [-28, -12, -40, -22, -36, -12, -40, -2], '#3f9cd6');
        G.ell(ctx, 28, -10, 9, 4, '#56b4e9');
        G.circ(ctx, 20, -15, 2.5, OUT);
        break;
      }
      case 'turtle': {
        G.ell(ctx, -14, -6 + leg * 0.3, 9, 5, '#48a860', null, 0, 0.4);
        G.ell(ctx, 14, -6 - leg * 0.3, 9, 5, '#48a860', null, 0, -0.4);
        G.ell(ctx, 0, -14, 22, 13, '#2d8a4e', OUT, 2);
        G.ell(ctx, 0, -15, 15, 8, '#3da35d');
        G.circ(ctx, 25, -16, 8, '#5cc070', OUT, 2);
        G.circ(ctx, 28, -18, 2.2, OUT);
        break;
      }
      case 'octopus': {
        const bob = Math.sin(t * 6) * 4;
        ctx.translate(0, -10 + bob);
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath(); ctx.moveTo(i * 5, -10);
          ctx.quadraticCurveTo(i * 8, 2, i * 9 + Math.sin(t * 8 + i) * 4, 8);
          ctx.strokeStyle = '#ff6fae'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
        }
        G.circ(ctx, 0, -22, 18, '#ff6fae');
        G.circ(ctx, -6, -22, 4.5, '#fff'); G.circ(ctx, 6, -22, 4.5, '#fff');
        G.circ(ctx, -5, -22, 2.2, OUT); G.circ(ctx, 7, -22, 2.2, OUT);
        break;
      }
      case 'fish': {
        const bob = Math.sin(t * 9) * 4;
        ctx.translate(0, -14 + bob);
        G.poly(ctx, [-16, -10, -28, -20, -25, -10, -28, 0], '#ff8c1a');
        G.ell(ctx, 0, -10, 18, 11, '#ffd23f');
        G.fillRR(ctx, -4, -20, 6, 20, 2, '#ff8c1a');
        G.circ(ctx, 10, -12, 3, '#fff'); G.circ(ctx, 11, -12, 1.6, OUT);
        break;
      }
      case 'brachio': {
        // Friendly long-neck Brachiosaurus!
        G.line(ctx, -18, -22, -18 + leg, 0, '#4bb55e', 10); G.line(ctx, 16, -22, 16 - leg, 0, '#4bb55e', 10);
        G.poly(ctx, [-26, -26, -54, -18, -22, -16], '#4bb55e');
        G.ell(ctx, 0, -32, 32, 20, '#5cc96e', OUT, 2.5);
        ctx.beginPath(); ctx.moveTo(18, -36); ctx.quadraticCurveTo(32, -74, 40, -96);
        ctx.strokeStyle = '#5cc96e'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();
        G.ell(ctx, 48, -98, 14, 9, '#5cc96e', OUT, 2);
        G.circ(ctx, 52, -100, 2.5, OUT);
        break;
      }
      case 'triceratops': {
        G.line(ctx, -18, -18, -18 + leg, 0, '#2b9e8f', 9); G.line(ctx, 16, -18, 16 - leg, 0, '#2b9e8f', 9);
        G.ell(ctx, -2, -28, 30, 18, '#36b5a5', OUT, 2.5);
        G.circ(ctx, 26, -38, 17, '#289486', OUT, 2.5); // frill
        G.ell(ctx, 34, -32, 16, 12, '#36b5a5', OUT, 2.5);
        G.poly(ctx, [36, -42, 54, -50, 40, -36], '#fff4d6'); G.poly(ctx, [46, -34, 58, -38, 46, -28], '#fff4d6');
        G.circ(ctx, 38, -36, 2.5, OUT);
        break;
      }
      case 'stego': {
        G.line(ctx, -16, -16, -16 + leg, 0, '#e07a24', 9); G.line(ctx, 14, -16, 14 - leg, 0, '#e07a24', 9);
        for (let i = -2; i <= 2; i++) G.poly(ctx, [i * 11 - 6, -40, i * 11, -58 + Math.abs(i) * 4, i * 11 + 6, -40], '#ffd23f', OUT, 2);
        G.ell(ctx, 0, -28, 30, 17, '#f29038', OUT, 2.5);
        G.poly(ctx, [-26, -28, -50, -22, -24, -18], '#f29038');
        G.ell(ctx, 34, -26, 12, 9, '#f29038', OUT, 2); G.circ(ctx, 38, -28, 2.2, OUT);
        break;
      }
      case 'trex': {
        // Cheeky friendly smiling Baby T-Rex!
        G.line(ctx, -4, -18, -8 + leg, 0, '#3f9b38', 10); G.line(ctx, 8, -18, 12 - leg, 0, '#3f9b38', 10);
        G.poly(ctx, [-14, -30, -48, -20, -12, -16], '#4fb846');
        G.ell(ctx, 4, -34, 22, 18, '#4fb846', OUT, 2.5);
        G.ell(ctx, 26, -54, 19, 14, '#4fb846', OUT, 2.5);
        G.circ(ctx, 30, -58, 3, '#fff'); G.circ(ctx, 31, -58, 1.8, OUT);
        G.line(ctx, 24, -46, 42, -46, '#fff', 3); // cheerful smile!
        break;
      }
      case 'giraffe': {
        G.line(ctx, -14, -24, -14 + leg, 0, '#f4b942', 6); G.line(ctx, 12, -24, 12 - leg, 0, '#f4b942', 6);
        G.ell(ctx, 0, -34, 22, 13, '#f7c852', OUT, 2);
        G.line(ctx, 14, -40, 26, -92, '#f7c852', 11);
        G.ell(ctx, 32, -94, 12, 8, '#f7c852', OUT, 2);
        G.line(ctx, 26, -100, 24, -110, '#8a5a2b', 3); G.line(ctx, 32, -100, 34, -110, '#8a5a2b', 3);
        G.circ(ctx, -6, -34, 4, '#a86428'); G.circ(ctx, 6, -36, 3.5, '#a86428'); G.circ(ctx, 20, -64, 3.5, '#a86428');
        G.circ(ctx, 36, -96, 2, OUT);
        break;
      }
      case 'elephant': {
        G.line(ctx, -18, -20, -18 + leg, 0, '#8d96a3', 11); G.line(ctx, 14, -20, 14 - leg, 0, '#8d96a3', 11);
        G.ell(ctx, 0, -34, 32, 22, '#9aa3b0', OUT, 2.5);
        G.circ(ctx, 28, -42, 16, '#9aa3b0', OUT, 2.5);
        G.ell(ctx, 16, -42, 12, 16, '#7f8996', OUT, 2); // big floppy ear!
        ctx.beginPath(); ctx.moveTo(42, -38); ctx.quadraticCurveTo(56, -26, 48, -14);
        ctx.strokeStyle = '#9aa3b0'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
        G.circ(ctx, 34, -46, 2.5, OUT);
        break;
      }
      case 'zebra': {
        G.line(ctx, -16, -20, -16 + leg, 0, '#ffffff', 6); G.line(ctx, 14, -20, 14 - leg, 0, '#ffffff', 6);
        G.ell(ctx, 0, -32, 26, 14, '#ffffff', OUT, 2.5);
        for (let sx = -14; sx <= 14; sx += 7) G.line(ctx, sx, -44, sx - 2, -20, '#26262e', 3.5);
        G.line(ctx, 16, -36, 26, -54, '#ffffff', 12);
        G.ell(ctx, 32, -56, 12, 8, '#ffffff', OUT, 2);
        G.circ(ctx, 36, -58, 2, OUT);
        break;
      }
      case 'lion': {
        G.line(ctx, -14, -18, -14 + leg, 0, '#e8a838', 7); G.line(ctx, 14, -18, 14 - leg, 0, '#e8a838', 7);
        G.ell(ctx, 0, -28, 24, 14, '#f2b844', OUT, 2.5);
        G.circ(ctx, 24, -36, 18, '#b85d19'); // fluffy mane!
        G.circ(ctx, 26, -36, 12, '#f7c852');
        G.circ(ctx, 29, -39, 2.2, OUT);
        G.poly(ctx, [34, -34, 38, -32, 34, -30], '#6b3e1f');
        break;
      }
      case 'rhino': {
        G.line(ctx, -16, -18, -16 + leg, 0, '#7c8591', 10); G.line(ctx, 16, -18, 16 - leg, 0, '#7c8591', 10);
        G.ell(ctx, 0, -30, 30, 18, '#8d96a3', OUT, 2.5);
        G.ell(ctx, 30, -32, 16, 12, '#8d96a3', OUT, 2.5);
        G.poly(ctx, [40, -38, 52, -52, 46, -32], '#e8e2d0', OUT, 2); // horn!
        G.circ(ctx, 32, -36, 2.2, OUT);
        break;
      }
      case 'bird': {
        const flap = Math.sin(t * 14) * 14;
        ctx.translate(0, -22 + Math.sin(t * 6) * 5);
        G.ell(ctx, 0, 0, 18, 11, '#2f80ed');
        G.poly(ctx, [-4, -4, -14, -22 + flap, 10, -6], '#56ccf2');
        G.circ(ctx, 16, -4, 9, '#2f80ed');
        G.poly(ctx, [23, -6, 33, -3, 23, 0], '#ffd23f');
        G.circ(ctx, 19, -6, 2.2, '#fff'); G.circ(ctx, 20, -6, 1.2, OUT);
        break;
      }
      case 'alien': {
        const bob = Math.sin(t * 7) * 5;
        ctx.translate(0, -14 + bob);
        G.line(ctx, -6, -34, -10, -48, '#4cc93f', 3); G.circ(ctx, -10, -50, 4, '#ffd23f');
        G.line(ctx, 6, -34, 10, -48, '#4cc93f', 3); G.circ(ctx, 10, -50, 4, '#ffd23f');
        G.fillRR(ctx, -12, -20, 24, 22, 8, '#7b5cd6');
        G.ell(ctx, 0, -28, 16, 13, '#5ae04a', OUT, 2);
        G.circ(ctx, -6, -30, 4.5, '#fff'); G.circ(ctx, 0, -32, 4.5, '#fff'); G.circ(ctx, 6, -30, 4.5, '#fff');
        G.circ(ctx, -6, -30, 2, OUT); G.circ(ctx, 0, -32, 2, OUT); G.circ(ctx, 6, -30, 2, OUT);
        break;
      }
    }
    ctx.restore();
  };
})();
