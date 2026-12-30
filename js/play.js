/* Vroom Vroom Explorer - the driving scene: car physics, obstacles, HUD, pit stop, finish */
(function () {
  'use strict';
  const P = G.Play = {};
  const BIKE_LIKE = ['bmx', 'dirtbike', 'roadbike', 'quad', 'jetski'];

  P.pickVehicleForScene = function (def) {
    if (G.DEBUG && G.DEBUG.get('veh') && G.VEHICLES[G.DEBUG.get('veh')]) return G.DEBUG.get('veh');
    const cur = G.VEHICLES[G.save.vehicle];
    if (def.mode === 'water') return (cur && cur.kind === 'water') ? G.save.vehicle : (G.save.waterVehicle || 'raft');
    if (def.mode === 'sub') return 'submarine';
    if (def.mode === 'air') return (cur && cur.kind === 'air') ? G.save.vehicle : (G.save.airVehicle || 'biplane');
    if (def.mode === 'space') return (cur && cur.kind === 'space') ? G.save.vehicle : (G.save.spaceVehicle || 'rocket');
    if (def.prefVeh && G.VEHICLES[def.prefVeh]) {
      if (def.anyOffroad && cur && (cur.id === 'jeep' || cur.id === 'crawler' || cur.id === 'monster' || cur.id === 'atv')) return cur.id;
      return def.prefVeh;
    }
    return (cur && cur.kind === 'land') ? G.save.vehicle : (G.save.landVehicle || 'car');
  };

  // ---------- Setup ----------
  P.enter = function (sceneId) {
    const def = G.sceneById(sceneId) || G.SCENES[0];
    P.def = def; G.save.lastScene = def.id; G.persist();
    P.isWater = def.mode === 'water';
    P.isSub = def.mode === 'sub';
    P.isAir = def.mode === 'air';
    P.isSpace = def.mode === 'space';
    P.leg = 1;
    G.World.init(def.bg);
    P.vid = P.pickVehicleForScene(def);
    P.geo = G.vehGeo(P.vid, G.save.size);
    P.car = {
      x: 300, y: 575, ty: 575, v: 0, wheelA: 0, helmet: false, belt: false, passengers: [], followers: [],
      lights: false, dirtSpots: [], flat: false, color: G.vehicleColour(P.vid), helmetColor: '#ffd23f',
      look: G.PLAYER_LOOK, stuckNeed: null, bounce: 0, forcedY: null,
      facing: 1, flipScale: 1, tilt: 0, airZ: 0, vz: 0, prevSlope: 0
    };
    P.parts = new G.Particles(); P.uiParts = new G.Particles();
    P.tools = []; P.toolDrag = null; P.toolFly = [];
    P.flyers = []; P.coinShown = G.save.coins; P.earned = 0;
    P.level = { segments: [], gaps: [], events: [], bridgeEvents: [], obstacles: [] };
    P.promptObj = null; P.idle = 0; P.pit = null; P.finished = null;
    P.lightsNeeded = false; P.fuelShow = false; P.fuelLevel = 1; P.cruise = 0; P.shake = 0;
    P.goHint = 0; P.nudgeT = 0; P.spinT = 0; P.dirtT = 0; P.wakeT = 0; P.airTime = 0; P.airPeak = 0; P.stuckPrompted = false; P.coinSndT = 0; P.jumpSayT = 0;
    P.pcKey = null; P.pcKeyPid = null;
    P.build(def);
    P.camX = P.car.x - G.W * 0.3;
    P.flakes = [];
    if (def.bg === 'snow') for (let i = 0; i < 70; i++) P.flakes.push({ x: Math.random() * 2000, y: Math.random() * 720, r: G.rnd(2, 5), v: G.rnd(30, 80), w: G.rnd(0, 6) });
    P.ui = new G.UI(); P.finUI = new G.UI();
    P.makeButtons();
    G.audio.startEngine(G.VEHICLES[P.vid].pitch);
    // debug helpers: ?x=4000 jumps ahead, ?auto=1 holds the go button
    const D = G.DEBUG;
    if (D && D.get('ev')) {
      const list = P.level.events.filter((e) => !e.isSafety && e.blocks);
      const t = list[Math.min(list.length - 1, +D.get('ev'))];
      D.set('x', String(Math.round(t.blockX - P.geo.front - 120)));
    }
    if (D && D.get('x')) {
      const jx = +D.get('x');
      P.car.x = jx; P.camX = jx - G.W * 0.3; P.car.helmet = true; P.car.belt = true;
      for (const ev of P.level.events) if (ev.blockX < jx + P.geo.front - 2) { ev.done = true; if (ev.tool) P.tools.push(ev.tool); }
    }
  };
  P.exit = function () { G.audio.stopEngine(); };

  P.build = function (def) {
    const L = P.level, car = P.car;
    const start = car.x;
    L.startX = start;
    L.returnFinishX = start + 260;
    const safetyEv = new G.EVENTS.safety(P, start + P.geo.front + 1);
    L.events.push(safetyEv);
    G.World.flatZones.push([start - 180, start + 360]);
    let x = start + 1050;
    let terrain = def.terrain, segStart = -3000;
    const seq = G.buildOutSeq ? G.buildOutSeq(def) : (def.seq || []);
    for (const it of seq) {
      if (it.t === 'terrain') {
        L.segments.push({ x0: segStart, x1: x, terrain });
        terrain = it.terrain; segStart = x; x += 950;
        continue;
      }
      const ev = new G.EVENTS[it.t](P, x, it);
      L.events.push(ev);
      if (it.t === 'planks' || it.t === 'raft' || it.t === 'drawbridge') L.bridgeEvents.push(ev);
      if (ev.blocks) G.World.flatZones.push([ev.x - 170, ev.x + Math.max(ev.width, 100) + 170]);
      if (it.t === 'turnaround') L.turnX = ev.x;
      if (it.t === 'finish') L.finishX = ev.x;
      if (it.t === 'tool') { x += 820; continue; }
      if (it.t === 'ramp') { x += ev.width + G.rnd(780, 1020); continue; }
      x = ev.x + ev.width + G.rnd(980, 1260);
    }
    if (!L.turnX) L.turnX = L.finishX || (x - 400);
    if (!L.finishX) L.finishX = L.turnX;
    L.segments.push({ x0: segStart, x1: x + 6000, terrain });
    L.events.sort((a, b) => a.blockX - b.blockX);
    P.scatterObstacles(start + 620, L.turnX - 380);
  };

  P.scatterObstacles = function (fromX, toX) {
    const L = P.level;
    L.obstacles = [];
    const zones = L.events.map((e) => e.zone()).concat(L.gaps.map((g) => [g.x0 - 300, g.x1 + 240]));
    for (let ox = fromX; ox < toX; ox += G.rnd(240, 430)) {
      if (zones.some((z) => ox > z[0] && ox < z[1])) continue;
      const kind = G.pick(P.def.obstacles);
      L.obstacles.push({ kind, d: G.OBST[kind], x: ox, y: G.rnd(G.LANE_MIN - 10, G.LANE_MAX + 10), state: 'idle', h: 0, vh: 0, vx: 0, vy: 0, rot: 0, vr: 0, alpha: 1, t: 0 });
    }
  };

  P.startReturnLeg = function () {
    const L = P.level;
    P.leg = -1;
    P.car.facing = -1;
    P.car.v = 0;
    P.cruise = 0;
    const hasFriend = P.car.passengers.length > 0 || P.car.followers.length > 0;
    const seq = G.buildRetSeq(P.def, hasFriend);
    // keep the Turnaround event alive so its flip animation can finish
    const ret = L.events.filter((e) => e instanceof G.EVENTS.turnaround);
    let rx = L.turnX - 950;
    for (const it of seq) {
      if (it.t === 'finish') {
        const fin = new G.EVENTS.finish(P, L.returnFinishX, it);
        ret.push(fin);
        break;
      }
      if (it.t === 'tool') {
        // place tool right before its upcoming blocker
        let tx = rx - 120;
        for (const g of L.gaps) if (tx > g.x0 - 180 && tx < g.x1 + 180) tx = g.x0 - 220;
        if (tx > L.returnFinishX + 900) {
          ret.push(new G.EVENTS.tool(P, tx, it));
          rx = tx - 740;
        }
        continue;
      }
      const estW = it.t === 'tunnel' ? 1100 : (it.t === 'litter' || it.t === 'tyres' || it.t === 'sheep') ? 430 : 160;
      let ex = rx - estW;
      for (const g of L.gaps) {
        if (ex + estW + 220 > g.x0 && ex - 220 < g.x1) {
          rx = g.x0 - 250;
          ex = rx - estW;
        }
      }
      if (ex < L.returnFinishX + 750) continue;
      const ev = new G.EVENTS[it.t](P, ex, it);
      ret.push(ev);
      if (ev.blocks && ex + ev.width < P.camX - 180) {
        G.World.flatZones.push([ev.x - 160, ev.x + Math.max(ev.width, 100) + 160]);
      }
      rx = ex - (it.t === 'ramp' ? G.rnd(780, 980) : G.rnd(960, 1220));
    }
    L.events = ret;
    P.scatterObstacles(L.returnFinishX + 420, L.turnX - 480);
  };

  // ---------- Buttons ----------
  P.makeButtons = function () {
    const ui = P.ui; ui.clear();
    P.btnF = ui.add({ x: 0, y: 0, r: 112, pad: 18, draw: (c, b) => G.drawCornerBtn(c, b, '#4cc93f', 1),
      onDown: () => { if (G.save.settings.drive === 'tap') P.cruise = P.cruise === 1 ? 0 : 1; P.goHint = 0; } });
    P.btnR = ui.add({ x: 0, y: 0, r: 100, pad: 18, draw: (c, b) => G.drawCornerBtn(c, b, '#1fa3e8', -1),
      onDown: () => { if (G.save.settings.drive === 'tap') P.cruise = P.cruise === -1 ? 0 : -1; } });
    P.btnHome = ui.add({ x: 0, y: 0, r: 36, hold: 0.8, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#9b5de5'); G.Art.icon(c, 'home', b.x, b.y + 2, 40); },
      onTap: () => G.setScene(G.MapScene) });
    P.btnLights = ui.add({ x: 0, y: 0, r: 56, visible: false, pulse: true,
      draw: (c, b) => { G.circ(c, b.x, b.y, b.r, P.car.lights ? '#ffcf2e' : '#ffffff'); G.circ(c, b.x, b.y, b.r, null, 'rgba(0,0,0,0.12)', 4); G.Art.icon(c, 'lightbulb', b.x, b.y, 64, { on: P.car.lights }); },
      onTap: () => { P.car.lights = !P.car.lights; G.audio.click(); } });
    P.btnPit = ui.add({ x: 0, y: 0, r: 62, visible: false, pulse: true,
      draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#ff8c1a'); G.Art.icon(c, 'tyre', b.x, b.y - 4, 70, { type: P.car.stuckNeed && P.car.stuckNeed.type || G.save.tyre }); G.Art.icon(c, 'wrench', b.x + 38, b.y + 36, 40, { bg: '#ff8c1a' }); },
      onTap: () => P.openPit() });
    P.layout();
  };
  P.layout = function () {
    if (!P.btnF) return;
    P.btnF.x = G.W - 62; P.btnF.y = G.H - 50;
    P.btnR.x = 56; P.btnR.y = G.H - 50;
    P.btnHome.x = 54; P.btnHome.y = 50;
    P.btnLights.x = G.W - 90; P.btnLights.y = G.H - 250;
    P.darkC = null;
  };
  P.lightsBtnPos = () => ({ x: P.btnLights.x, y: P.btnLights.y });

  // ---------- Helpers used by events ----------
  P.say = (t) => G.say(t);
  P.prompt = function (word, icon, text) {
    P.promptObj = { word, icon, t: 0 };
    if (text) G.say(text, { priority: 2 });
  };
  P.vehName = () => G.VEHICLES[P.vid].name.toLowerCase();
  P.carGroundY = () => P.car.y + G.World.elevAt(P.car.x);
  P.carPoint = (lx, ly) => {
    const f = P.car.facing || 1;
    const baseY = P.car.y + G.World.elevAt(P.car.x) + P.car.bounce - (P.car.airZ || 0);
    return ly === undefined ? { x: P.car.x + lx.x * f, y: baseY + lx.y } : { x: P.car.x + lx * f, y: baseY + ly };
  };
  P.carHitWorld = function (wx, wy, pad) {
    const g = P.geo, f = P.car.facing || 1;
    const lx = (wx - P.car.x) * f;
    const ly = wy - (P.car.y + G.World.elevAt(P.car.x) - (P.car.airZ || 0));
    pad = pad || 0;
    return lx > g.back - pad && lx < g.front + pad && ly > g.top - pad && ly < 12 + pad;
  };
  P.driverHeadWorld = () => P.carPoint(P.geo.driver.x, P.geo.driver.y);
  P.passengerHeadWorld = function (pass) {
    const i = Math.max(0, P.car.passengers.indexOf(pass));
    const s = P.geo.seats[Math.min(i, P.geo.seats.length - 1)];
    return BIKE_LIKE.includes(P.vid) ? P.carPoint(s.x + 8, s.y - 46) : P.carPoint(s.x, s.y);
  };
  P.addPassenger = function (look, name) {
    const veh = G.VEHICLES[P.vid];
    if (P.car.passengers.length < veh.seats) {
      const pass = { look, name, helmet: false, belt: false };
      P.car.passengers.push(pass);
      return { seat: true, pass };
    }
    P.car.followers.push({ look, name, x: P.car.x + (P.geo.back - 80) * (P.car.facing || 1), y: P.car.y, wheelA: 0 });
    return { seat: false };
  };
  P.removeFriend = function (name) {
    const pi = P.car.passengers.findIndex((p) => p.name === name);
    if (pi >= 0) { P.car.passengers.splice(pi, 1); return; }
    const fi = P.car.followers.findIndex((f) => f.name === name);
    if (fi >= 0) { P.car.followers.splice(fi, 1); return; }
    if (P.car.passengers.length) P.car.passengers.shift();
    else if (P.car.followers.length) P.car.followers.shift();
  };
  P.hasTool = (t) => P.tools.includes(t);
  P.toolSlotPos = (i) => ({ x: 150 + i * 92, y: 50 });
  P.toolSlotWorld = function (t) { const i = P.tools.indexOf(t); if (i < 0) return null; const s = P.toolSlotPos(i); return { x: s.x + P.camX, y: s.y }; };
  P.collectTool = function (tool, wx, wy) {
    if (!P.tools.includes(tool)) P.tools.push(tool);
    const i = P.tools.indexOf(tool), s = P.toolSlotPos(i);
    P.toolFly.push({ tool, x0: wx - P.camX, y0: wy, x1: s.x, y1: s.y, t: 0 });
    G.audio.ding();
    P.prompt(G.TOOLS[tool].name.toUpperCase(), tool, 'You found ' + (tool === 'axe' ? 'an ' : 'a ') + G.TOOLS[tool].name + '!');
  };
  P.addCoins = function (n, wx, wy) {
    if (n <= 0) return;
    G.save.coins += n; P.earned += n; G.persist();
    const k = Math.min(n, 8);
    let left = n;
    for (let i = 0; i < k; i++) {
      const val = i === k - 1 ? left : 1; left -= val;
      P.flyers.push({ x: wx - P.camX + G.rnd(-20, 20), y: wy + G.rnd(-20, 20), t: -i * 0.07, val });
    }
  };
  P.eventDone = function (ev, coins) {
    if (coins) P.addCoins(coins, ev.x + 40, 420);
    P.idle = 0;
  };
  P.segAt = function (x) {
    const s = P.level.segments;
    for (let i = 0; i < s.length; i++) if (x >= s[i].x0 && x < s[i].x1) return s[i];
    return s[s.length - 1];
  };
  P.canDrive = function (terrain) {
    const need = G.TERRAIN[terrain].need;
    if (!need) return true;
    if (need.type && G.save.tyre !== need.type) return false;
    if (need.size && G.save.size < need.size) return false;
    return true;
  };
  P.needWords = function (need) {
    if (need.type && G.save.tyre !== need.type) return need.type === 'snow' ? 'snow tyres' : 'mud tyres';
    return 'bigger tyres';
  };

  // ---------- Update ----------
  P.update = function (dt) {
    const car = P.car, geo = P.geo, veh = G.VEHICLES[P.vid], L = P.level;
    P.ui.update(dt);
    if (P.finished) P.finUI.update(dt);
    P.idle += dt;
    if (P.promptObj) { P.promptObj.t += dt; if (P.promptObj.t > 3.5) P.promptObj = null; }

    // --- input ---
    P.btnF.visible = !G.isPC;
    P.btnR.visible = !G.isPC;
    const face = car.facing || 1;
    const autoOn = !!(G.DEBUG && G.DEBUG.get('auto'));
    const kRight = !!(G.keys.ArrowRight || G.keys.d || P.pcKey === 'right');
    const kLeft = !!(G.keys.ArrowLeft || G.keys.a || P.pcKey === 'left');
    const kFwd = autoOn || (face === 1 ? kRight : kLeft);
    const kRev = face === 1 ? kLeft : kRight;
    const kUp = !!(G.keys.ArrowUp || G.keys.w || P.pcKey === 'up');
    const kDown = !!(G.keys.ArrowDown || G.keys.s || P.pcKey === 'down');
    if (kRight || kLeft || kUp || kDown || autoOn) { P.idle = 0; if (kFwd) P.goHint = 0; }
    let fDir = 0;
    if (G.save.settings.drive === 'tap') fDir = P.cruise;
    else if (!G.isPC) fDir = P.btnF.pressed ? 1 : P.btnR.pressed ? -1 : 0;
    if (G.save.settings.drive !== 'tap' || !G.isPC) {
      if (kFwd) fDir = 1; else if (kRev) fDir = -1;
    }
    if (kUp || kDown) {
      const vy = (kDown ? 1 : 0) - (kUp ? 1 : 0);
      car.y = G.clamp(car.y + vy * 250 * dt, G.LANE_MIN, G.LANE_MAX);
      car.ty = car.y;
    }
    car.ty = G.clamp(car.ty, G.LANE_MIN, G.LANE_MAX);
    if (P.pit || P.finished) fDir = 0;
    const safety = L.events.find((e) => e.isSafety && !e.done);
    P.nudgeT -= dt;
    if (fDir !== 0 && safety) {
      if (P.nudgeT <= 0) {
        P.nudgeT = 3;
        if (P.geo.lifejacket) P.prompt('LIFEJACKET', 'lifejacket', 'Hold on' + G.commaName() + '! Put your lifejacket on first so you\'re safe on the water.');
        else if (P.geo.helmet) P.prompt('HELMET', 'helmet', 'Hold on' + G.commaName() + '! It won\'t go without your safety helmet on first.');
        else P.prompt('SEATBELT', 'belt', 'Seatbelt on first' + G.commaName() + '! Give the driver a tap.');
        G.audio.boop();
      }
      fDir = 0; P.cruise = 0;
    }

    // --- speed & jump physics ---
    const seg = P.segAt(car.x);
    const tmul = { road: 1, dirt: 0.94, snow: 0.82, mud: 0.78, deepmud: 0.7, sand: 0.82, ford: 0.86, rocks: 0.76, quicksand: 0.72, water: 1, seabed: 0.95, sky: 1.15, space: 1.18 }[seg.terrain] || 1;
    const maxV = 290 * G.ENGINES[G.save.engine - 1].mul * veh.speed * tmul * (P.def.speedMul || 1);
    const target = (fDir > 0 ? maxV : fDir < 0 ? -maxV * 0.55 : 0) * face;
    if (car.airZ > 2 && fDir === 0) {
      car.v *= 1 - 0.35 * dt;
    } else {
      const braking = target === 0 || (Math.sign(target) !== Math.sign(car.v) && Math.abs(car.v) > 1);
      car.v = G.approach(car.v, target, (braking ? 900 : 380) * dt);
    }
    // Natural hill-crest launch on steep dunes & big hills (like Hill Climb / BMX dunes!)
    const curSlope = G.World.slopeAt(car.x) * face;
    if (!P.isAir && !P.isSpace && !P.isSub && car.airZ <= 2 && Math.abs(car.v) > 210 && G.World.bg && (G.World.bg.hills === 'dunes' || G.World.bg.hills === 'big')) {
      if (car.prevSlope < -0.11 && curSlope > car.prevSlope + 0.045) {
        car.vz = 290 + Math.min(240, Math.abs(car.v) * 0.56);
        car.airZ = 8;
        G.audio.jumpSnd();
      }
    }
    car.prevSlope = curSlope;

    if (car.airZ > 0 || car.vz > 0) {
      car.airZ += car.vz * dt;
      car.vz -= 1140 * dt;
      if (car.airZ > 20) {
        P.airTime += dt;
        P.airPeak = Math.max(P.airPeak, car.airZ);
        if (Math.random() < 0.35) {
          P.parts.add({ x: car.x - 10 * face, y: P.carGroundY() - car.airZ - 14, vx: G.rnd(-30, 30), vy: G.rnd(10, 40), g: 80, life: 0.45, size: 7, shape: 'star', color: '#ffd23f' });
        }
      }
      if (car.airZ <= 0) {
        car.airZ = 0;
        if (P.airTime >= 0.42 && P.airPeak > 42) {
          const bonus = Math.min(25, Math.max(3, Math.round(P.airTime * 10)));
          P.addCoins(bonus, car.x, P.carGroundY() - 80);
          P.parts.burst(car.x, P.carGroundY() - 30, 14, { shape: 'star', colors: ['#ffd23f', '#ff6fae', '#fff'], speed: 240, size: 9, g: 180 });
          P.parts.add({ shape: 'text', text: 'AIR TIME +' + bonus + '!', x: car.x, y: P.carGroundY() - 105, vy: -55, g: 0, life: 1.5, size: 30, color: '#ffd23f', stroke: '#5a3fa0' });
          if (bonus >= 8 && (!P.jumpSayT || G.time - P.jumpSayT > 4.5)) {
            P.jumpSayT = G.time;
            G.audio.tada();
            G.say('Awesome air time' + G.commaName() + '!');
          }
        }
        P.airTime = 0; P.airPeak = 0;
        if (car.vz < -200) {
          G.audio.thump();
          P.parts.burst(car.x, P.carGroundY(), 9, { colors: P.isWater ? ['#bfe6ff', '#fff'] : ['#e3b77a', '#fff'], speed: 180, size: 6 });
        }
        car.vz = 0;
      }
    } else {
      P.airTime = 0; P.airPeak = 0;
    }
    let nx = car.x + car.v * dt;

    // --- blocking events ---
    for (const ev of L.events) {
      if (!ev.blocking()) continue;
      const stopX = ev.stopPos(geo, face);
      if (face === 1 && car.x <= stopX + 0.5 && nx > stopX) { nx = stopX; car.v = 0; P.cruise = Math.min(P.cruise, 0); }
      else if (face === -1 && car.x >= stopX - 0.5 && nx < stopX) { nx = stopX; car.v = 0; P.cruise = Math.min(P.cruise, 0); }
    }
    // --- terrain check (wrong tyres = stuck) ---
    const fx = nx + geo.front * 0.6 * face;
    const fseg = P.segAt(fx);
    let spinning = false;
    if (!P.isWater && !P.isSub && !P.isAir && !P.isSpace && !P.canDrive(fseg.terrain)) {
      if (face === 1) {
        const lim = fseg.x0 + 45 - geo.front * 0.6;
        if (nx > lim) { nx = Math.max(Math.min(car.x, nx), lim); if (car.v > 0) car.v = 0; if (fDir > 0) spinning = true; }
        car.stuckNeed = G.TERRAIN[fseg.terrain].need;
        if (!P.stuckPrompted && nx >= lim - 2) {
          P.stuckPrompted = true;
          const tn = G.TERRAIN[fseg.terrain].name.toLowerCase();
          P.prompt('STUCK!', car.stuckNeed.type || 'tyre',
            'Oh no' + G.commaName() + ', your ' + P.vehName() + ' needs new tyres for the ' + tn + '! Tap the pit stop to change to ' + P.needWords(car.stuckNeed) + '.');
          G.audio.spin();
        }
      }
    } else { car.stuckNeed = null; P.stuckPrompted = false; }
    nx = Math.max(nx, 160);
    if (P.leg === -1 && L.turnX) nx = Math.min(nx, L.turnX + 160);
    car.x = nx;

    // --- arrivals ---
    for (const ev of L.events) {
      if (ev.done || ev.active || !ev.blocks) continue;
      const stopX = ev.stopPos(geo, face);
      const hit = face === 1 ? (car.x >= stopX - 1.5 && car.x <= stopX + 5) : (car.x <= stopX + 1.5 && car.x >= stopX - 5);
      if (hit) { ev.arrive(); P.idle = 0; P.cruise = 0; car.airZ = 0; car.vz = 0; }
    }
    P.activeEvent = L.events.find((e) => e.active && !e.done) || null;
    for (const ev of L.events) ev.update(dt);

    // --- vertical position ---
    car.forcedY = null;
    for (const ev of L.events.concat(L.bridgeEvents)) if (ev.pathY && ev.path) { const y = ev.pathY(car.x); if (y != null) car.forcedY = y; }
    if (car.forcedY != null) { car.y = G.approach(car.y, car.forcedY, 600 * dt); car.ty = G.clamp(car.y, G.LANE_MIN, G.LANE_MAX); }
    else car.y = G.approach(car.y, car.ty, 420 * dt);

    // --- wheels, slope tilt, bounce, effects ---
    car.wheelA += (car.v * face * dt) / Math.max(12, geo.R);
    const wantTilt = car.airZ > 2 ? G.clamp(-car.vz * 0.00042, -0.28, 0.22) : G.World.slopeAt(car.x) * face;
    car.tilt = G.lerp(car.tilt || 0, wantTilt, Math.min(1, dt * 10));
    const sp01 = Math.min(1, Math.abs(car.v) / 300);
    const bump = { road: 0.4, dirt: 1.6, snow: 1, mud: 2.2, deepmud: 2.8, sand: 1.6, ford: 1.2, rocks: 3.4, quicksand: 1.8, water: 0.8, seabed: 0.3, sky: 0.2, space: 0.2 }[seg.terrain] || 0;
    if (!car.flipScale || car.flipScale >= 0.99) {
      car.bounce = (Math.sin(car.x * 0.06) * bump + Math.sin(car.x * 0.17) * bump * 0.5) * sp01;
      if (P.isWater && car.airZ < 2) car.bounce += Math.sin(G.time * 2.8) * 2.5;
      else if (P.isSub || P.isAir || P.isSpace) car.bounce += Math.sin(G.time * 2.4) * 4.5;
    }
    const rearW = P.carPoint(geo.wheels.length ? geo.wheels[0].x : geo.back + 14, 0);
    if (spinning) {
      car.wheelA += 18 * dt; P.spinT -= dt;
      if (P.spinT <= 0) { P.spinT = 0.45; G.audio.spin(); }
      const col = G.World.TERR[fseg.terrain].base;
      for (let i = 0; i < 2; i++) P.parts.add({ x: rearW.x - 10 * face, y: P.carGroundY() - 6, vx: -face * G.rnd(80, 260), vy: G.rnd(-260, -100), g: 900, life: 0.6, size: G.rnd(4, 8), color: col });
      car.bounce += Math.sin(G.time * 40) * 1.5;
    } else if ((P.isWater || seg.terrain === 'ford') && Math.abs(car.v) > 40 && car.airZ < 4) {
      if (Math.random() < 0.78) {
        const sx = seg.terrain === 'ford' ? rearW.x : (car.x + geo.back * 0.9 * face);
        P.parts.add({ x: sx, y: P.carGroundY() - 3, vx: -Math.sign(car.v) * G.rnd(45, 145), vy: G.rnd(-135, -35), g: 450, life: 0.48, size: G.rnd(4, 9), color: Math.random() > 0.4 ? '#ffffff' : '#9ee2ff' });
      }
    } else if (P.isAir && Math.abs(car.v) > 30) {
      if (Math.random() < 0.45) {
        P.parts.add({ x: car.x + (geo.back - 6) * face, y: P.carGroundY() - 40 + G.rnd(-8, 8), vx: -Math.sign(car.v) * G.rnd(30, 80), vy: G.rnd(-10, 10), g: 0, life: 0.75, size: G.rnd(6, 12), color: 'rgba(255,255,255,0.75)', grow: 10 });
      }
    } else if (P.isSpace && Math.abs(car.v) > 20) {
      if (Math.random() < 0.55) {
        P.parts.add({ x: car.x + (geo.back - 8) * face, y: P.carGroundY() - 44 + G.rnd(-12, 12), vx: -Math.sign(car.v) * G.rnd(40, 110), vy: G.rnd(-20, 20), g: 0, life: 0.65, size: G.rnd(5, 9), shape: 'star', color: Math.random() > 0.5 ? '#ffd23f' : '#6cf4ff' });
      }
    } else if (P.isSub && Math.abs(car.v) > 20) {
      if (Math.random() < 0.45) {
        P.parts.add({ x: car.x + (geo.back - 6) * face, y: P.carGroundY() - 42 + G.rnd(-8, 8), vx: -Math.sign(car.v) * G.rnd(20, 60), vy: G.rnd(-70, -25), g: -25, life: 1.1, size: G.rnd(4, 9), shape: 'bubble' });
      }
    } else if (car.airZ < 4 && Math.abs(car.v) > 60 && seg.terrain !== 'road' && Math.random() < 0.5) {
      const col = seg.terrain === 'snow' ? '#ffffff' : seg.terrain === 'sand' ? '#f6dea6' : seg.terrain === 'dirt' ? '#d4ab7e' : '#5a3a1a';
      P.parts.add({ x: rearW.x - 14 * face, y: P.carGroundY() - 4, vx: -Math.sign(car.v) * G.rnd(40, 140), vy: G.rnd(-140, -40), g: 500, life: 0.5, size: G.rnd(4, 9), color: col, grow: seg.terrain === 'dirt' || seg.terrain === 'sand' ? 12 : 0 });
    }
    if ((seg.terrain === 'mud' || seg.terrain === 'deepmud') && Math.abs(car.v) > 50 && car.airZ < 4) {
      P.dirtT += dt;
      if (P.dirtT > 0.5 && car.dirtSpots.length < 14) { P.dirtT = 0; car.dirtSpots.push(G.makeDirtSpots(geo, 1)[0]); }
    }

    // --- followers (friends behind vehicle) ---
    car.followers.forEach((f, i) => {
      const tx = car.x + (geo.back - 76 - i * 95) * face;
      const dx = tx - f.x;
      const v = G.clamp(dx * 4, -420, 420);
      f.x += v * dt; f.wheelA += (v * face * dt) / 14;
      f.y = G.approach(f.y, car.y, 200 * dt);
    });

    // --- obstacles ---
    P.updateObstacles(dt, car, geo);

    // --- camera ---
    const camT = face === -1 ? (car.x - G.W * 0.7) : (car.x - G.W * 0.3);
    P.camX = G.lerp(P.camX, camT, Math.min(1, dt * 4.2));
    P.shake = Math.max(0, P.shake - dt);

    // --- sound ---
    G.audio.updateEngine(sp01, !!(P.pit || P.finished), dt);

    // --- particles & flyers ---
    P.parts.update(dt); P.uiParts.update(dt);
    P.coinSndT -= dt;
    for (let i = P.flyers.length - 1; i >= 0; i--) {
      const f = P.flyers[i]; f.t += dt;
      if (f.t >= 0.75) { P.coinShown += f.val; P.flyers.splice(i, 1); if (P.coinSndT <= 0) { G.audio.coin(); P.coinSndT = 0.06; } }
    }
    for (let i = P.toolFly.length - 1; i >= 0; i--) { P.toolFly[i].t += dt * 1.4; if (P.toolFly[i].t >= 1) P.toolFly.splice(i, 1); }
    if (P.coinShown > G.save.coins) P.coinShown = G.save.coins;
    for (const f of P.flakes) { f.y += f.v * dt; f.x += Math.sin(G.time + f.w) * 20 * dt; if (f.y > 720) { f.y = -10; f.x = Math.random() * 2000; } }

    // --- buttons visibility ---
    const inTunnel = L.events.some((e) => e.isTunnel && car.x > e.x - 300 && car.x < e.x + e.len + 300);
    P.btnLights.visible = P.lightsNeeded || inTunnel;
    P.btnPit.visible = !!car.stuckNeed && !P.pit && !P.finished;
    const cs = P.carScreen();
    P.btnPit.x = G.clamp(cs.x + 20, 120, G.W - 200); P.btnPit.y = 240;
    if (P.finished) { P.finished.t += dt; P.updateFinish(dt); }
    if (G.DEBUG && G.DEBUG.get('pit') && car.stuckNeed && !P.pit && !P.dbgPit) { P.dbgPit = 1; P.openPit(); }
    if (P.pit) P.updatePit(dt);
  };

  P.carScreen = () => ({ x: P.car.x - P.camX, y: P.carGroundY() - (P.car.airZ || 0) });
  P.eventOnScreen = (e) => (e.x < P.camX + G.W + 100 && e.x + (e.width || 160) > P.camX - 100);

  P.updateObstacles = function (dt, car, geo) {
    const obs = P.level.obstacles;
    const face = car.facing || 1;
    const ax = car.x + geo.back * 0.85 * face, bx = car.x + geo.front * face;
    const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx);
    for (let i = obs.length - 1; i >= 0; i--) {
      const o = obs[i];
      if (o.x < P.camX - 400 && o.state === 'idle') continue;
      if (o.x > P.camX + G.W + 400 && o.state === 'idle') continue;
      o.t += dt;
      if (o.state === 'idle') {
        if ((car.airZ || 0) < 42 && Math.abs(car.v) > 25 && o.x + o.d.w / 2 > x0 && o.x - o.d.w / 2 < x1 && Math.abs(o.y - car.y) < 38) {
          const s = Math.sign(car.v);
          o.state = 'fly'; o.vx = car.v * 1.1 + s * G.rnd(60, 160); o.vh = G.rnd(320, 520); o.vy = G.rnd(-60, 60); o.vr = s * G.rnd(4, 9); o.bounces = 0;
          G.audio.bonk(); car.v *= 0.85;
          const ey = G.World.elevAt(o.x);
          P.parts.burst(o.x, o.y + ey - 20, 8, { shape: 'star', colors: ['#fff', '#ffd23f'], speed: 220, size: 7, g: 300, life: 0.6 });
          P.addCoins(1, o.x, o.y + ey - 60);
        }
      } else if (o.state === 'fly') {
        o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - 0.6 * dt;
        o.h += o.vh * dt; o.vh -= 1400 * dt; o.rot += o.vr * dt;
        if (o.h < 0) { o.h = 0; o.bounces++; o.vh = -o.vh * 0.35; o.vr *= 0.6; if (o.bounces > 2) o.vh = 0; }
        if (o.t > 1.6) o.alpha -= dt * 2;
        if (o.alpha <= 0) obs.splice(i, 1);
      } else if (o.state === 'pop') {
        o.popT += dt;
        if (o.popT > 0.16) {
          obs.splice(i, 1);
          G.audio.pop();
          const ey = G.World.elevAt(o.x), py = o.y + ey - o.d.h / 2;
          P.parts.burst(o.x, py, 18, { shape: 'confetti', colors: ['#e63946', '#ffd23f', '#2f80ed', '#2fb34a', '#ff6fae', '#fff'], speed: 380, size: 8, g: 500, life: 1 });
          P.parts.burst(o.x, py, 8, { shape: 'star', colors: ['#fff6a0', '#fff'], speed: 250, size: 11, g: 0, drag: 2, life: 0.6 });
          P.parts.add({ shape: 'ring', x: o.x, y: py, size: 10, grow: 220, g: 0, life: 0.35, color: '#fff' });
          P.parts.add({ shape: 'text', text: o.d.name.toUpperCase(), x: o.x, y: o.y + ey - o.d.h - 20, vy: -60, g: 0, life: 1.6, size: 34, color: '#ff4d6d', stroke: '#fff' });
          P.addCoins(5, o.x, py);
          G.say(o.d.name + '!');
        }
      }
    }
  };

  P.obstacleAt = function (w) {
    const obs = P.level.obstacles;
    let best = null, bd = 1e9;
    for (const o of obs) {
      if (o.state !== 'idle') continue;
      const cy = o.y + G.World.elevAt(o.x) - o.d.h / 2;
      if (Math.abs(w.x - o.x) < o.d.w / 2 + 24 && Math.abs(w.y - cy) < o.d.h / 2 + 24) {
        const d = G.dist(w.x, w.y, o.x, cy); if (d < bd) { bd = d; best = o; }
      }
    }
    return best;
  };

  // ---------- Input ----------
  P.worldPt = (p) => ({ x: p.x + P.camX, y: p.y });
  P.down = function (p) {
    P.idle = 0;
    if (P.finished) { if (P.finished.ready) P.finUI.down(p); return; }
    if (P.pit) { P.pitDown(p); return; }
    if (G.isPC && P.arrowKeyHit(p.x, p.y)) {
      const ak = P.arrowKeyHit(p.x, p.y);
      P.pcKey = ak; P.pcKeyPid = p.id; p.owner = 'pckey';
      if (G.save.settings.drive === 'tap') {
        const fwdKey = P.car.facing === -1 ? 'left' : 'right';
        const revKey = P.car.facing === -1 ? 'right' : 'left';
        if (ak === fwdKey) { P.cruise = P.cruise === 1 ? 0 : 1; P.goHint = 0; }
        else if (ak === revKey) { P.cruise = P.cruise === -1 ? 0 : -1; }
      }
      return;
    }
    if (P.ui.down(p)) return;
    // tool inventory
    for (let i = 0; i < P.tools.length; i++) {
      const s = P.toolSlotPos(i);
      if (G.dist(p.x, p.y, s.x, s.y) < 48) { P.toolDrag = { tool: P.tools[i], pid: p.id, x: p.x, y: p.y }; G.audio.click(); p.owner = 'tool'; return; }
    }
    const w = P.worldPt(p);
    const ev = P.activeEvent;
    if (ev && ev.down(p, w)) { p.owner = 'event'; p.data.ev = ev; return; }
    for (const e of P.level.events) {
      if (e !== ev && !e.done && e.canEarly && P.eventOnScreen(e) && e.down(p, w)) {
        p.owner = 'event'; p.data.ev = e; return;
      }
    }
    for (const e of P.level.events) if (e.tapCheck && e.tapCheck(w)) return;
    const o = P.obstacleAt(w);
    if (o) { o.state = 'pop'; o.popT = 0; return; }
    p.owner = 'steer';
    p.data.onCar = P.carHitWorld(w.x, w.y, 10);
    if (!G.isPC && !p.data.onCar) P.car.ty = G.clamp(p.y, G.LANE_MIN, G.LANE_MAX);
  };
  P.move = function (p) {
    if (P.finished || P.pit) return;
    if (p.owner === 'tool' && P.toolDrag && P.toolDrag.pid === p.id) { P.toolDrag.x = p.x; P.toolDrag.y = p.y; return; }
    const w = P.worldPt(p);
    if (p.owner === 'event' && p.data.ev) { p.data.ev.move(p, w); return; }
    if (p.owner === 'steer') { if (p.moved > 14) p.data.onCar = false; if (!G.isPC) P.car.ty = G.clamp(p.y, G.LANE_MIN, G.LANE_MAX); }
  };
  P.up = function (p) {
    if (P.finished) { if (P.finished.ready) P.finUI.up(p); return; }
    if (p.owner === 'pckey' && P.pcKeyPid === p.id) { P.pcKey = null; P.pcKeyPid = null; return; }
    if (P.pit) return;
    if (P.ui.up(p)) return;
    const w = P.worldPt(p);
    if (p.owner === 'tool' && P.toolDrag && P.toolDrag.pid === p.id) {
      let used = false;
      const ev = P.activeEvent;
      if (ev && ev.toolDrop && ev.toolDrop(P.toolDrag.tool, w)) used = true;
      if (!used) {
        for (const e of P.level.events) {
          if (e !== ev && !e.done && e.toolDrop && P.eventOnScreen(e) && e.toolDrop(P.toolDrag.tool, w)) {
            used = true; break;
          }
        }
      }
      if (!used) G.audio.boop();
      P.toolDrag = null; return;
    }
    if (p.owner === 'event' && p.data.ev) { p.data.ev.up(p, w); return; }
    if (p.owner === 'steer' && p.data.onCar && p.moved < 14 && G.time - p.t0 < 0.5) {
      P.honkHorn();
    }
  };
  P.honkHorn = function () {
    const veh = G.VEHICLES[P.vid];
    G.audio.honk(veh.wheels === 2 || P.vid === 'quad' ? (G.save.horn === 'beep' ? 'bike' : G.save.horn) : G.save.horn);
    P.parts.add({ shape: 'text', text: veh.wheels === 2 ? 'MEEP!' : 'BEEP!', x: P.car.x + P.geo.front, y: P.car.y + P.geo.top, vy: -80, g: 0, life: 1, size: 30, color: '#ffd23f', stroke: '#e63946' });
  };
  P.keyDown = function (key) {
    P.idle = 0;
    if (key === 'Escape') {
      if (P.pit) { P.pit = null; G.audio.click(); }
      else G.setScene(G.MapScene);
      return;
    }
    if (P.finished || P.pit) return;
    if (G.save.settings.drive === 'tap') {
      const isR = key === 'ArrowRight' || key === 'd', isL = key === 'ArrowLeft' || key === 'a';
      const isFwd = P.car.facing === -1 ? isL : isR, isRev = P.car.facing === -1 ? isR : isL;
      if (isFwd) { P.cruise = P.cruise === 1 ? 0 : 1; P.goHint = 0; }
      else if (isRev) { P.cruise = P.cruise === -1 ? 0 : -1; }
    }
    if (key === ' ') {
      const ev = P.activeEvent;
      if (ev && ev.isSafety && ev.belt) {
        const h = P.driverHeadWorld();
        ev.onDown({}, h);
        return;
      }
      P.honkHorn();
    } else if ((key === 'l' || key === 'L') && P.btnLights.visible) {
      P.car.lights = !P.car.lights; G.audio.click();
    }
  };

  // ---------- Pit stop (wrong tyres) ----------
  P.openPit = function () {
    const need = P.car.stuckNeed; if (!need) return;
    P.pit = { need, step: need.type && G.save.tyre !== need.type ? 'type' : 'size', anim: 0, swap: 0, shake: -1, shakeT: 0, hl: -1 };
    G.audio.wrench();
    if (P.pit.step === 'type') G.say('Pit stop! Which tyres for the ' + (need.type === 'snow' ? 'snow? Tap the snowflake!' : 'mud? Tap the muddy ones!'), { priority: 2 });
    else G.say('Pit stop! We need bigger tyres. Tap the big ones!', { priority: 2 });
  };
  P.pitTiles = function () {
    const n = 3, tw = Math.min(230, (G.W - 160) / 3 - 20), th = 190;
    const total = n * tw + (n - 1) * 26, x0 = (G.W - total) / 2;
    const out = [];
    for (let i = 0; i < n; i++) out.push({ x: x0 + i * (tw + 26), y: 470, w: tw, h: th, i });
    return out;
  };
  P.pitDown = function (p) {
    const pit = P.pit;
    if (pit.swap > 0) return;
    // close button
    if (G.dist(p.x, p.y, G.W - 90, 90) < 40) { P.pit = null; G.audio.click(); return; }
    for (const t of P.pitTiles()) {
      if (p.x < t.x || p.x > t.x + t.w || p.y < t.y || p.y > t.y + t.h) continue;
      let ok, id;
      if (pit.step === 'type') { id = G.TYRE_ORDER[t.i]; ok = id === pit.need.type; }
      else { id = t.i; ok = id >= (pit.need.size || 0); }
      if (!ok) {
        G.audio.boop(); pit.shake = t.i; pit.shakeT = 0.4;
        pit.hl = pit.step === 'type' ? G.TYRE_ORDER.indexOf(pit.need.type) : pit.need.size;
        G.say(pit.step === 'type' ? (pit.need.type === 'snow' ? 'Not those. Try the snowflake tyres!' : 'Not those. Try the mud tyres!') : 'Bigger! Try the big tyres!');
        return;
      }
      // buy if needed (free if not enough coins - the mechanic helps!)
      if (pit.step === 'type') {
        const tyre = G.TYRES[id];
        if (!G.save.tyresOwned[id]) { if (G.save.coins >= tyre.price) { G.save.coins -= tyre.price; P.coinShown = G.save.coins; } G.save.tyresOwned[id] = true; }
        G.save.tyre = id;
      } else {
        const sz = G.SIZES[id];
        if (!G.save.sizesOwned[id]) { if (G.save.coins >= sz.price) { G.save.coins -= sz.price; P.coinShown = G.save.coins; } G.save.sizesOwned[id] = true; }
        G.save.size = id;
      }
      G.persist();
      pit.swap = 0.001; pit.hl = -1;
      G.audio.wrench();
      P.uiParts.burst(t.x + t.w / 2, t.y + t.h / 2, 16, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 300, size: 10, g: 200 });
      return;
    }
  };
  P.updatePit = function (dt) {
    const pit = P.pit;
    pit.anim += dt; pit.shakeT = Math.max(0, pit.shakeT - dt);
    if (pit.swap > 0) {
      pit.swap += dt;
      if (pit.swap > 1.3) {
        pit.swap = 0;
        P.geo = G.vehGeo(P.vid, G.save.size);
        if (pit.step === 'type' && pit.need.size && G.save.size < pit.need.size) {
          pit.step = 'size';
          G.say(G.TYRES[G.save.tyre].say + ' Now we need bigger ones! Tap the big tyres.', { priority: 2 });
        } else {
          const msg = pit.step === 'type' ? G.TYRES[G.save.tyre].say : G.SIZES[G.save.size].say;
          G.say(msg + ' Great job' + G.commaName() + ', off we go!', { priority: 2 }); G.audio.tada();
          P.pit = null; P.car.stuckNeed = null; P.stuckPrompted = false;
          P.goHint = 3;
        }
      }
    }
  };

  // ---------- Finish ----------
  P.finishLevel = function () {
    if (P.finished) return;
    P.finished = { t: 0, ready: false };
    const def = P.def;
    G.save.done[def.id] = true;
    P.addCoins(def.reward, P.car.x + 100, P.car.y - 120);
    G.persist();
    G.audio.cheer();
    const name = G.childName();
    G.say('Hooray! You did it! Well done' + (name ? ', ' + name : '') + '!', { priority: 2 });
    P.confT = 0;
  };
  P.updateFinish = function (dt) {
    const f = P.finished;
    P.confT -= dt;
    if (f.t < 3 && P.confT <= 0) {
      P.confT = 0.25;
      P.uiParts.burst(G.rnd(100, G.W - 100), -10, 14, { shape: 'confetti', colors: ['#e63946', '#ffd23f', '#2f80ed', '#2fb34a', '#ff6fae', '#9b5de5'], speed: 200, angle: Math.PI / 2, spread: 1.2, size: 9, g: 300, life: 3, drag: 0.5 });
    }
    if (f.t > 1.8 && !f.ready) {
      f.ready = true;
      const ui = P.finUI; ui.clear();
      const cx = G.W / 2, by = 560;
      ui.add({ x: cx - 220, y: by, r: 62, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#9b5de5'); G.Art.icon(c, 'map', b.x, b.y, 70); }, onTap: () => G.setScene(G.MapScene) });
      ui.add({ x: cx, y: by, r: 62, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#ff8c1a'); G.Art.icon(c, 'wrench', b.x, b.y, 66, { bg: '#ff8c1a' }); }, onTap: () => G.setScene(G.Garage) });
      ui.add({ x: cx + 220, y: by, r: 74, pulse: true, draw: (c, b) => { G.circ(c, b.x, b.y, b.r, '#4cc93f'); G.Art.icon(c, 'play', b.x + 6, b.y, 80); },
        onTap: () => { const i = G.SCENES.indexOf(P.def); const next = G.SCENES[(i + 1) % G.SCENES.length]; G.say(next.name + '!'); G.setScene(G.Play, next.id); } });
    }
  };

  // ---------- Drawing ----------
  P.vehicleState = function () {
    const c = P.car;
    return {
      geo: P.geo, color: c.color, skin: G.vehicleSkin(P.vid), tyre: G.save.tyre, size: G.save.size, wheelA: c.wheelA, look: c.look, helmet: c.helmet, helmetColor: c.helmetColor,
      belt: c.belt, passengers: c.passengers, lights: c.lights, dirtSpots: c.dirtSpots, flat: c.flat, bounce: c.bounce,
      facing: c.facing || 1, flipScale: c.flipScale == null ? 1 : c.flipScale, tilt: c.tilt || 0, airZ: c.airZ || 0
    };
  };

  function drawFollowerKid(ctx, f) {
    const face = P.car.facing || 1;
    const ey = G.World.elevAt(f.x);
    ctx.save(); ctx.translate(f.x, f.y + ey); ctx.scale(face, 1);
    if (P.isWater) {
      const bob = Math.sin(G.time * 3 + f.x * 0.02) * 3;
      ctx.translate(0, bob);
      G.ell(ctx, 0, -6, 34, 11, '#ffc914');
      G.ell(ctx, 0, -9, 22, 6, '#e09f10');
      G.Art.kidHead(ctx, 0, -28, 12, f.look, {});
    } else if (P.isSub || P.isSpace) {
      const bob = Math.sin(G.time * 2.5 + f.x * 0.02) * 4;
      ctx.translate(0, -24 + bob);
      G.circ(ctx, 0, 0, 22, 'rgba(185,245,255,0.35)', '#bfefff', 2.5);
      G.Art.kidHead(ctx, 0, 2, 12, f.look, {});
    } else if (P.isAir) {
      const bob = Math.sin(G.time * 2.8 + f.x * 0.02) * 4;
      ctx.translate(0, -26 + bob);
      G.circ(ctx, 0, -28, 18, '#ff6fae');
      G.fillRR(ctx, -14, -4, 28, 18, 4, '#c88a48');
      G.Art.kidHead(ctx, 0, -8, 11, f.look, {});
    } else {
      G.shadow(ctx, 0, 2, 34, 6);
      G.Art.wheel(ctx, -22, -14, 14, 'road', f.wheelA); G.Art.wheel(ctx, 22, -14, 14, 'road', f.wheelA);
      ctx.lineCap = 'round';
      G.line(ctx, -22, -14, -4, -34, f.look.shirt, 4); G.line(ctx, -4, -34, 16, -34, f.look.shirt, 4);
      G.line(ctx, 16, -34, 22, -14, f.look.shirt, 4); G.line(ctx, -4, -34, 2, -14, f.look.shirt, 4); G.line(ctx, -22, -14, 2, -14, f.look.shirt, 4);
      G.line(ctx, 16, -34, 14, -44, '#555', 3);
      ctx.translate(-6, -40); ctx.scale(0.75, 0.75);
      G.Art.rider(ctx, f.look, { helmet: '#2fb34a', handX: 26, handY: -6, footX: 10, footY: 30 });
    }
    ctx.restore();
  }

  P.draw = function (ctx) {
    const car = P.car, L = P.level;
    const camX = P.camX;
    const sx = P.shake > 0 ? G.rnd(-6, 6) * P.shake * 2.5 : 0, sy = P.shake > 0 ? G.rnd(-6, 6) * P.shake * 2.5 : 0;
    G.World.drawSky(ctx, camX);
    ctx.save(); ctx.translate(-camX + sx, sy);
    G.World.drawVerge(ctx, camX, L);
    for (const ev of L.events) if (inView(ev)) ev.drawBack(ctx);
    G.World.drawRoad(ctx, camX, L.segments);
    G.World.drawForeground(ctx, camX);
    for (const gp of L.gaps) if (gp.x1 > camX - 50 && gp.x0 < camX + G.W + 50) G.World.drawGap(ctx, gp);
    for (const ev of L.bridgeEvents) if (P.leg === -1 && inView(ev)) ev.drawGround(ctx);
    for (const ev of L.events) if (inView(ev)) ev.drawGround(ctx);
    for (const ev of L.events) if (ev.drawFrontFg && inView(ev)) ev.drawFrontFg(ctx);
    // y-sorted world things
    const items = [];
    for (const o of L.obstacles) if (o.x > camX - 150 && o.x < camX + G.W + 150) items.push({ y: o.y, o });
    items.push({ y: car.y, car: true });
    for (const f of car.followers) items.push({ y: f.y - 1, f });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      if (it.car) G.drawVehicle(ctx, P.vid, car.x, car.y + G.World.elevAt(car.x), P.vehicleState());
      else if (it.f) drawFollowerKid(ctx, it.f);
      else drawObstacle(ctx, it.o);
    }
    for (const ev of L.events) if (inView(ev)) ev.drawFront(ctx);
    P.parts.draw(ctx);
    ctx.restore();
    P.drawDark(ctx);
    for (const f of P.flakes) { const x = ((f.x - camX * 0.3) % 2000 + 2000) % 2000 - 200; if (x < G.W + 20) G.circ(ctx, x, f.y, f.r, 'rgba(255,255,255,0.85)'); }
    P.drawHUD(ctx);
    if (!P.pit && !P.finished) P.drawHint(ctx);
    if (P.pit) P.drawPit(ctx);
    if (P.finished) P.drawFinish(ctx);
    P.uiParts.draw(ctx);
    P.drawFlyers(ctx);
  };
  function inView(ev) { const z = ev.zone(); return z[1] > P.camX - 500 && z[0] < P.camX + G.W + 500; }

  function drawObstacle(ctx, o) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, o.alpha);
    const ey = G.World.elevAt(o.x);
    if (o.state === 'fly') G.shadow(ctx, o.x, o.y + ey, o.d.w * 0.4, 6, 0.18);
    else if (!P.isWater) G.shadow(ctx, o.x, o.y + ey, o.d.w * 0.5, 7, 0.2);
    const bob = P.isWater && o.state === 'idle' ? Math.sin(G.time * 2.8 + o.x * 0.03) * 3.5 : 0;
    ctx.translate(o.x, o.y + ey - o.h + bob);
    if (o.state === 'fly') { ctx.translate(0, -o.d.h / 2); ctx.rotate(o.rot); ctx.translate(0, o.d.h / 2); }
    if (o.state === 'pop') { const s = 1 + o.popT * 2.2; ctx.scale(s, 2 - s * 0.9); }
    if (o.state === 'idle') { const w = Math.sin(G.time * 3 + o.x) * 0.03; ctx.rotate(w); }
    o.d.draw(ctx);
    ctx.restore();
  }

  P.drawDark = function (ctx) {
    const tunnels = P.level.events.filter((e) => e.isTunnel && e.x + e.len > P.camX && e.x < P.camX + G.W);
    if (!tunnels.length) return;
    const k = 0.5;
    if (!P.darkC || P.darkC.width !== Math.ceil(G.W * k)) {
      P.darkC = document.createElement('canvas'); P.darkC.width = Math.ceil(G.W * k); P.darkC.height = Math.ceil(G.H * k);
    }
    const d = P.darkC.getContext('2d');
    d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, P.darkC.width, P.darkC.height);
    d.setTransform(k, 0, 0, k, 0, 0);
    d.globalCompositeOperation = 'source-over';
    for (const t of tunnels) {
      const x0 = t.x - P.camX, x1 = t.x + t.len - P.camX;
      const g = d.createLinearGradient(x0 - 40, 0, x1 + 40, 0);
      const f = 60 / (t.len + 80);
      g.addColorStop(0, 'rgba(8,10,30,0)'); g.addColorStop(f * 2, 'rgba(8,10,30,0.86)'); g.addColorStop(1 - f * 2, 'rgba(8,10,30,0.86)'); g.addColorStop(1, 'rgba(8,10,30,0)');
      d.fillStyle = g; d.fillRect(x0 - 40, 0, x1 - x0 + 80, G.H);
    }
    d.globalCompositeOperation = 'destination-out';
    const cs = P.carScreen();
    const glow = d.createRadialGradient(cs.x, cs.y - 50, 10, cs.x, cs.y - 50, 150);
    glow.addColorStop(0, 'rgba(0,0,0,0.55)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = glow; d.fillRect(cs.x - 160, cs.y - 210, 320, 320);
    if (P.car.lights) {
      const face = P.car.facing || 1;
      const hp = P.carPoint(P.geo.light.x, P.geo.light.y); hp.x -= P.camX;
      const cg = d.createRadialGradient(hp.x, hp.y, 10, hp.x, hp.y, 480);
      cg.addColorStop(0, 'rgba(0,0,0,1)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = cg;
      d.beginPath(); d.moveTo(hp.x, hp.y - 8); d.lineTo(hp.x + 480 * face, hp.y - 150); d.lineTo(hp.x + 480 * face, hp.y + 130); d.lineTo(hp.x, hp.y + 8); d.closePath(); d.fill();
    }
    d.globalCompositeOperation = 'source-over';
    ctx.drawImage(P.darkC, 0, 0, G.W, G.H);
    if (P.car.lights) {
      const face = P.car.facing || 1;
      const hp = P.carPoint(P.geo.light.x, P.geo.light.y); hp.x -= P.camX;
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff6b0';
      ctx.beginPath();
      ctx.moveTo(hp.x, hp.y - 8); ctx.lineTo(hp.x + 420 * face, hp.y - 130); ctx.lineTo(hp.x + 420 * face, hp.y + 110); ctx.lineTo(hp.x, hp.y + 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  };

  P.drawHUD = function (ctx) {
    const W = G.W, L = P.level;
    // scene name + current sub-area badge
    const area = G.World.areaAt(P.car.x, L.startX, L.turnX);
    G.txt(ctx, P.def.name.toUpperCase(), W / 2, 28, 30, '#fff', { stroke: 'rgba(60,30,90,0.35)', lw: 6 });
    G.txt(ctx, area, W / 2, 54, 17, '#ffe680', { stroke: 'rgba(40,20,70,0.45)', lw: 4 });
    // round-trip progress track (0..50% outbound to Halfway, 50..100% return to Finish)
    const pw = Math.min(360, W * 0.3), px = W / 2 - pw / 2, py = 82;
    G.fillRR(ctx, px - 6, py - 12, pw + 12, 24, 12, 'rgba(40,20,70,0.28)');
    const outSpan = Math.max(1, (L.turnX || L.finishX) - L.startX);
    const retSpan = Math.max(1, (L.turnX || L.finishX) - (L.returnFinishX || L.startX));
    const prog = P.leg === 1
      ? G.clamp((P.car.x - L.startX) / outSpan, 0, 1) * 0.5
      : 0.5 + G.clamp(((L.turnX || L.finishX) - P.car.x) / retSpan, 0, 1) * 0.5;
    G.fillRR(ctx, px, py - 6, Math.max(14, pw * prog), 12, 6, '#ffd23f');
    // halfway marker dot
    G.circ(ctx, px + pw * 0.5, py, 5, P.leg === -1 ? '#4cc93f' : 'rgba(255,255,255,0.75)');
    // flag
    ctx.save(); ctx.translate(px + pw + 18, py);
    G.line(ctx, 0, 14, 0, -18, '#fff', 3);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#222' : '#fff'; ctx.fillRect(i * 6, -18 + j * 6, 6, 6); }
    ctx.restore();
    G.Art.icon(ctx, (P.isAir || P.isSpace) ? 'plane' : (P.isWater || P.isSub) ? 'boat' : 'car', px + pw * prog, py - 4, 32, { color: P.car.color });
    // Live Air-Time bonus pill while soaring off dunes/ramps!
    if (P.airTime >= 0.28 && P.car.airZ > 24 && !P.pit && !P.finished) {
      const cs = P.carScreen();
      const liveBonus = Math.min(25, Math.max(2, Math.round(P.airTime * 10)));
      const ax = G.clamp(cs.x, 150, W - 150), ay = Math.max(125, cs.y - 120);
      G.fillRR(ctx, ax - 92, ay - 22, 184, 44, 22, '#ffcf2e', '#ffffff', 3);
      G.txt(ctx, 'AIR TIME +' + liveBonus + '!', ax, ay + 1, 22, '#6b3e00');
    }
    // home
    // coins pill (top-right)
    const cw = 190, cx = W - cw - 18, cy = 22;
    G.fillRR(ctx, cx, cy, cw, 56, 28, 'rgba(40,120,200,0.55)');
    G.Art.coin(ctx, cx + 28, cy + 28, 24);
    G.txt(ctx, String(Math.floor(P.coinShown)), cx + cw - 20, cy + 30, 32, '#fff', { align: 'right' });
    // friends with you
    const fr = P.car.passengers.concat(P.car.followers);
    fr.forEach((f, i) => { const fx = cx - 36 - i * 52, fy = cy + 28; G.circ(ctx, fx, fy, 24, 'rgba(255,255,255,0.75)'); G.Art.kidHead(ctx, fx, fy + 2, 17, f.look, {}); });
    // tool slots
    for (let i = 0; i < P.tools.length; i++) {
      const s = P.toolSlotPos(i);
      const glow = P.activeEvent && P.activeEvent.info && P.activeEvent.info.tool === P.tools[i] && P.activeEvent.phase === 'wait';
      G.circ(ctx, s.x, s.y, 40, glow ? '#fff6b0' : 'rgba(255,255,255,0.8)');
      if (glow) G.circ(ctx, s.x, s.y, 42 + Math.sin(G.time * 6) * 3, null, '#ffd23f', 5);
      if (!(P.toolDrag && P.toolDrag.tool === P.tools[i])) G.Art.icon(ctx, P.tools[i], s.x, s.y, 58);
    }
    for (const tf of P.toolFly) {
      const e = G.easeInOut(tf.t), x = G.lerp(tf.x0, tf.x1, e), y = G.lerp(tf.y0, tf.y1, e) - Math.sin(e * Math.PI) * 120;
      G.Art.icon(ctx, tf.tool, x, y, 70 + Math.sin(e * Math.PI) * 30);
    }
    if (P.toolDrag) {
      ctx.save(); ctx.translate(P.toolDrag.x, P.toolDrag.y); ctx.scale(1.4, 1.4); G.Art.icon(ctx, P.toolDrag.tool, 0, 0, 70); ctx.restore();
    }
    // fuel gauge
    if (P.fuelShow) {
      const gx = W / 2, gy = 270;
      G.fillRR(ctx, gx - 80, gy - 60, 160, 82, 20, 'rgba(255,255,255,0.92)');
      ctx.beginPath(); ctx.arc(gx, gy + 6, 56, Math.PI, Math.PI * 1.33); ctx.strokeStyle = '#e63946'; ctx.lineWidth = 10; ctx.stroke();
      ctx.beginPath(); ctx.arc(gx, gy + 6, 56, Math.PI * 1.33, Math.PI * 2); ctx.strokeStyle = '#4cc93f'; ctx.lineWidth = 10; ctx.stroke();
      const a = Math.PI + P.fuelLevel * Math.PI;
      G.line(ctx, gx, gy + 6, gx + Math.cos(a) * 46, gy + 6 + Math.sin(a) * 46, '#333', 5);
      G.circ(ctx, gx, gy + 6, 7, '#333');
      G.txt(ctx, 'E', gx - 64, gy + 10, 18, '#e63946'); G.txt(ctx, 'F', gx + 64, gy + 10, 18, '#2f9e2f');
    }
    // prompt bubble
    const pr = P.promptObj;
    if (pr && !P.pit && !P.finished) {
      const t = pr.t, s = t < 0.3 ? G.easeOutBack(t / 0.3) : t > 3.1 ? Math.max(0, 1 - (t - 3.1) / 0.4) : 1;
      ctx.font = 'bold 54px ' + G.FONT;
      const tw = ctx.measureText(pr.word).width + (pr.icon ? 90 : 0) + 60;
      const bx = W / 2, by = 140;
      ctx.save(); ctx.translate(bx, by); ctx.scale(s, s);
      G.fillRR(ctx, -tw / 2, -44 + 5, tw, 88, 44, 'rgba(60,30,90,0.25)');
      G.fillRR(ctx, -tw / 2, -44, tw, 88, 44, '#fff');
      if (pr.icon) G.Art.icon(ctx, pr.icon, -tw / 2 + 62, 0, 64, { color: '#e63946', type: pr.icon === 'tyre' ? (P.car.stuckNeed && P.car.stuckNeed.type) || 'road' : undefined });
      G.txt(ctx, pr.word, pr.icon ? 40 : 0, 3, 54, '#ff4d6d');
      ctx.restore();
    }
    P.ui.draw(ctx);
    if (G.isPC && !P.pit && !P.finished) P.drawArrowHUD(ctx);
  };

  P.arrowKeyRects = function () {
    const kw = 58, kh = 52, gap = 7;
    const bx = G.W - 22 - (kw * 3 + gap * 2), by = G.H - 18 - (kh * 2 + gap);
    const rev = P.car && P.car.facing === -1;
    const leftGo = rev, rightGo = !rev;
    return {
      kw, kh, gap, bx, by,
      list: [
        { id: 'up', gx: 1, gy: 0, on: !!(G.keys.ArrowUp || G.keys.w || P.pcKey === 'up'), activeCol: '#ffd23f', arrowCol: '#5a4a8a', activeArrow: '#2b2340', rot: -Math.PI / 2 },
        { id: 'left', gx: 0, gy: 1, goKey: leftGo, on: !!(G.keys.ArrowLeft || G.keys.a || P.pcKey === 'left' || P.cruise === (leftGo ? 1 : -1)), activeCol: leftGo ? '#4cc93f' : '#1fa3e8', arrowCol: leftGo ? '#38b02c' : '#1fa3e8', activeArrow: '#ffffff', rot: Math.PI },
        { id: 'down', gx: 1, gy: 1, on: !!(G.keys.ArrowDown || G.keys.s || P.pcKey === 'down'), activeCol: '#ffd23f', arrowCol: '#5a4a8a', activeArrow: '#2b2340', rot: Math.PI / 2 },
        { id: 'right', gx: 2, gy: 1, goKey: rightGo, on: !!(G.keys.ArrowRight || G.keys.d || P.pcKey === 'right' || P.cruise === (rightGo ? 1 : -1)), activeCol: rightGo ? '#4cc93f' : '#1fa3e8', arrowCol: rightGo ? '#38b02c' : '#1fa3e8', activeArrow: '#ffffff', rot: 0 }
      ]
    };
  };
  P.arrowKeyHit = function (px, py) {
    const R = P.arrowKeyRects();
    for (const k of R.list) {
      const x = R.bx + k.gx * (R.kw + R.gap), y = R.by + k.gy * (R.kh + R.gap);
      if (px >= x - 3 && px <= x + R.kw + 3 && py >= y - 3 && py <= y + R.kh + 6) return k.id;
    }
    return null;
  };
  P.drawArrowHUD = function (ctx) {
    // Inverted-T arrow keycap HUD in the bottom-right corner on PC (mirrors physical arrow keys!)
    const R = P.arrowKeyRects();
    const { kw, kh, gap, bx, by } = R;
    const goGlow = !P.activeEvent && !P.car.stuckNeed && Math.abs(P.car.v) < 2 && (P.idle > 3.5 || P.goHint > 0);
    // Soft translucent backing tray
    G.fillRR(ctx, bx - 10, by - 10, kw * 3 + gap * 2 + 20, kh * 2 + gap + 22, 20, 'rgba(30,25,55,0.26)');
    for (const k of R.list) {
      const pulse = !!k.goKey && goGlow;
      const x = bx + k.gx * (kw + gap), y = by + k.gy * (kh + gap);
      const press = k.on ? 4 : 0;
      const sc = pulse && !k.on ? 1 + Math.sin(G.time * 6) * 0.08 : 1;
      ctx.save();
      const cx = x + kw / 2, cy = y + kh / 2;
      ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
      // Keycap 3D base
      G.fillRR(ctx, x, y + 5, kw, kh, 13, k.on ? G.shade(k.activeCol, -0.3) : 'rgba(40,35,65,0.45)');
      // Keycap top face
      const topCol = k.on ? k.activeCol : (pulse ? '#eaffea' : 'rgba(255,255,255,0.94)');
      G.fillRR(ctx, x, y + press, kw, kh, 13, topCol);
      if (pulse && !k.on) G.fillRR(ctx, x, y + press, kw, kh, 13, null, '#4cc93f', 3.5);
      // Arrow triangle
      ctx.save();
      ctx.translate(cx, cy + press);
      ctx.rotate(k.rot);
      G.poly(ctx, [-10, -11, 13, 0, -10, 11], k.on ? k.activeArrow : k.arrowCol);
      ctx.restore();
      ctx.restore();
    }
  };

  P.drawFlyers = function (ctx) {
    const tx = G.W - 190, ty = 50;
    for (const f of P.flyers) {
      if (f.t < 0) continue;
      const e = G.easeInOut(Math.min(1, f.t / 0.75));
      const x = G.lerp(f.x, tx, e), y = G.lerp(f.y, ty, e) - Math.sin(e * Math.PI) * 80;
      G.Art.coin(ctx, x, y, 18);
    }
  };

  // ghost hand showing what to do
  function hand(ctx, x, y, s, press) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.35);
    ctx.globalAlpha *= 0.95;
    G.fillRR(ctx, -9, -2, 18, 46, 9, '#ffffff');
    G.fillRR(ctx, -24, 22, 48, 50, 20, '#ffffff');
    G.fillRR(ctx, -9, -2, 18, 46, 9, null, '#5a4a8a', 4);
    G.fillRR(ctx, -24, 22, 48, 50, 20, null, '#5a4a8a', 4);
    G.fillRR(ctx, -7, 24, 14, 20, 7, '#ffffff');
    if (press) G.circ(ctx, 0, -6, 18, null, 'rgba(255,255,255,0.9)', 4);
    ctx.restore();
  }
  P.drawHint = function (ctx) {
    let h = null;
    const ev = P.activeEvent;
    if (P.idle > 3.5 && ev && ev.hint) h = ev.hint();
    if (!h && P.car.stuckNeed && P.idle > 2) h = { type: 'tap', screen: true, at: { x: P.btnPit.x, y: P.btnPit.y } };
    if (!h && !ev && !P.car.stuckNeed && Math.abs(P.car.v) < 1 && (P.idle > 4 || P.goHint > 0) && !G.isPC) h = { type: 'tap', screen: true, at: { x: P.btnF.x - 40, y: P.btnF.y - 30 } };
    if (P.goHint > 0) P.goHint -= 1 / 60;
    if (!h || P.dragActive()) return;
    const conv = (pt) => (h.screen ? { x: pt.x, y: pt.y } : { x: pt.x - P.camX, y: pt.y });
    const cyc = (G.time % 1.8) / 1.8;
    if (h.type === 'tap') {
      const a = conv(h.at);
      const r = (G.time * 1.5) % 1;
      G.circ(ctx, a.x, a.y, 20 + r * 40, null, 'rgba(255,255,255,' + (1 - r) + ')', 5);
      hand(ctx, a.x + 6, a.y + 8 + Math.abs(Math.sin(G.time * 5)) * 14, 1, false);
    } else {
      const a = conv(h.from), b = conv(h.to);
      ctx.setLineDash([12, 12]); G.line(ctx, a.x, a.y, b.x, b.y, 'rgba(255,255,255,0.7)', 5); ctx.setLineDash([]);
      let e;
      if (h.rub) e = (Math.sin(G.time * 6) + 1) / 2; else e = G.easeInOut(G.clamp((cyc - 0.15) / 0.65, 0, 1));
      const x = G.lerp(a.x, b.x, e), y = G.lerp(a.y, b.y, e);
      ctx.globalAlpha = cyc > 0.9 ? (1 - cyc) * 10 : 1;
      hand(ctx, x + 6, y + 8, 1, cyc < 0.15);
      ctx.globalAlpha = 1;
    }
  };
  P.dragActive = function () {
    if (P.toolDrag) return true;
    const ev = P.activeEvent;
    return !!(ev && (ev.dragging() || ev.pid != null));
  };

  P.drawPit = function (ctx) {
    const pit = P.pit, W = G.W, H = G.H;
    ctx.fillStyle = 'rgba(40,20,70,0.55)'; ctx.fillRect(0, 0, W, H);
    G.fillRR(ctx, 50, 40, W - 100, H - 70, 40, '#fff6e6');
    G.fillRR(ctx, 50, 40, W - 100, 90, 40, '#ff8c1a');
    G.txt(ctx, 'PIT STOP', W / 2, 88, 46, '#fff');
    G.Art.icon(ctx, 'wrench', W / 2 - 190, 88, 60, { bg: '#ff8c1a' });
    // close
    G.circ(ctx, W - 90, 90, 28, 'rgba(255,255,255,0.35)'); G.txt(ctx, '×', W - 90, 88, 44, '#fff');
    // vehicle on a jack
    const lift = pit.swap > 0 ? Math.sin(Math.min(1, pit.swap / 0.3) * Math.PI / 2) * 20 : 0;
    G.fillRR(ctx, W / 2 - 30, 400 - 10, 60, 30, 6, '#e63946');
    const st = P.vehicleState(); st.dirtSpots = null;
    if (pit.swap > 0) st.wheelA = pit.swap * 20;
    G.drawVehicle(ctx, P.vid, W / 2, 400 - lift, st, 1.25);
    if (pit.swap > 0) {
      for (let i = 0; i < 2; i++) P.uiParts.add({ x: W / 2 + G.rnd(-100, 100), y: 380, vx: G.rnd(-100, 100), vy: G.rnd(-200, -80), g: 400, life: 0.5, size: 5, color: '#ffd23f', shape: 'star' });
    }
    // choices
    const tiles = P.pitTiles();
    for (const t of tiles) {
      const sh = pit.shake === t.i && pit.shakeT > 0 ? Math.sin(pit.shakeT * 60) * 8 : 0;
      const hl = pit.hl === t.i;
      ctx.save(); ctx.translate(sh, 0);
      if (hl) G.fillRR(ctx, t.x - 8, t.y - 8, t.w + 16, t.h + 16, 34, '#ffd23f');
      G.fillRR(ctx, t.x, t.y, t.w, t.h, 28, '#ffffff');
      G.fillRR(ctx, t.x, t.y, t.w, t.h, 28, null, 'rgba(0,0,0,0.08)', 4);
      const cx = t.x + t.w / 2;
      let label, owned, price;
      if (pit.step === 'type') {
        const id = G.TYRE_ORDER[t.i];
        G.Art.wheel(ctx, cx, t.y + 78, 52, id, G.time * 0.5);
        G.Art.icon(ctx, id === 'road' ? 'road' : id === 'snow' ? 'snowflake' : 'mud', t.x + t.w - 36, t.y + 36, 46);
        label = G.TYRES[id].short.toUpperCase(); owned = G.save.tyresOwned[id]; price = G.TYRES[id].price;
      } else {
        const r = [30, 40, 52][t.i];
        G.Art.wheel(ctx, cx, t.y + 130 - r, r, G.save.tyre, 0);
        label = G.SIZES[t.i].name.toUpperCase(); owned = G.save.sizesOwned[t.i]; price = G.SIZES[t.i].price;
      }
      G.txt(ctx, label, cx, t.y + t.h - 32, 30, '#5a3fa0');
      if (!owned && price > 0) {
        G.fillRR(ctx, t.x + 8, t.y + 8, 84, 34, 17, '#ffcf2e');
        G.Art.coin(ctx, t.x + 26, t.y + 25, 12);
        G.txt(ctx, String(G.save.coins >= price ? price : 0), t.x + 64, t.y + 26, 20, '#7a4a00');
      }
      ctx.restore();
    }
  };

  P.drawFinish = function (ctx) {
    const f = P.finished, W = G.W, H = G.H;
    const a = Math.min(1, f.t / 0.6);
    ctx.fillStyle = 'rgba(40,20,70,' + 0.45 * a + ')'; ctx.fillRect(0, 0, W, H);
    const s = G.easeOutBack(Math.min(1, f.t / 0.6));
    ctx.save(); ctx.translate(W / 2, 260); ctx.scale(s, s);
    G.fillRR(ctx, -300, -170, 600, 330, 50, '#fff6e6');
    const nm = G.childName();
    const banner = nm && nm.length <= 10 ? ('WELL DONE, ' + nm.toUpperCase() + '!') : 'WELL DONE!';
    G.txt(ctx, banner, 0, -110, banner.length > 14 ? 46 : 62, '#ff4d6d');
    for (let i = 0; i < 3; i++) {
      const ss = G.clamp((f.t - 0.6 - i * 0.25) / 0.3, 0, 1);
      if (ss > 0) { ctx.save(); ctx.translate(-110 + i * 110, -20 - (i === 1 ? 20 : 0)); ctx.scale(G.easeOutBack(ss), G.easeOutBack(ss)); G.Art.star(ctx, 0, 0, 44); ctx.restore(); }
    }
    G.Art.coin(ctx, -50, 90, 30);
    G.txt(ctx, '+' + P.earned, 30, 92, 48, '#c98a00');
    const fr = P.car.passengers.concat(P.car.followers);
    fr.forEach((p, i) => G.Art.kidHead(ctx, 200 + i * 0, 60 - i * 50, 22, p.look, {}));
    ctx.restore();
    if (f.ready) P.finUI.draw(ctx);
  };

  // Shared flat corner button (like big round arcade buttons, partly off-screen)
  G.drawCornerBtn = function (ctx, b, col, dir) {
    G.circ(ctx, b.x, b.y, b.r, col);
    G.circ(ctx, b.x, b.y, b.r - 10, null, 'rgba(255,255,255,0.18)', 6);
    const ix = b.x - dir * b.r * 0.08 - (dir > 0 ? b.r * 0.12 : -b.r * 0.12), iy = b.y - b.r * 0.22;
    const s = b.r * 0.38;
    G.poly(ctx, dir > 0 ? [ix - s * 0.55, iy - s, ix + s * 0.85, iy, ix - s * 0.55, iy + s] : [ix + s * 0.55, iy - s, ix - s * 0.85, iy, ix + s * 0.55, iy + s], '#fff');
  };
})();
