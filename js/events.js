/* Vroom Vroom Explorer - road events: friends, tools, bridges, mini-games and more */
(function () {
  'use strict';
  const OUT = '#2b2b38';
  const RT = () => G.ROAD_TOP, RB = () => G.ROAD_BOT;
  const NUMS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
  G.NUMS = NUMS;

  // ---------------- Base event ----------------
  class Ev {
    constructor(P, x, o) {
      this.P = P; this.x = x; this.o = o || {};
      this.dir = (this.o && this.o.dir) || 1;
      this.done = false; this.active = false; this.t = 0;
      this.blocks = true; this.width = 0; this.drags = [];
      this.blockX = x; this.rBlockX = null;
      this.asked = false; this.selfSolved = false; this.canEarly = false;
    }
    stopPos(geo, facing) {
      if (facing === -1) {
        const rx = this.rBlockX != null ? this.rBlockX : (this.x + (this.width || 60) + 12);
        return rx + geo.front;
      }
      return this.blockX - geo.front;
    }
    zone() { return [this.blockX - 420, this.x + Math.max(this.width, 80) + 420]; }
    blocking() { return this.blocks && !this.done; }
    arrive() {
      this.active = true; this.t = 0;
      if (!this.done && !this.selfSolved) {
        this.asked = true;
        if (this.onArrive) this.onArrive();
      }
    }
    celebrateEarly(wx, wy) {
      G.audio.ding();
      this.P.parts.burst(wx, wy, 14, { shape: 'star', colors: ['#ffd23f', '#ff6fae', '#fff'], speed: 260, size: 10, g: 180 });
      this.P.parts.add({ shape: 'text', text: 'CLEVER!', x: wx, y: wy - 20, vy: -65, g: 0, life: 1.4, size: 34, color: '#ffd23f', stroke: '#5a3fa0' });
    }
    praiseText(base) {
      if (!this.selfSolved) return base;
      const who = G.childName();
      return 'Wow' + (who ? ', ' + who : '') + '! You did it without even asking! ' + base + ' Super clever!';
    }
    finish(coins) {
      if (this.done) return;
      this.done = true; this.active = false;
      this.P.eventDone(this, coins == null ? 10 : coins);
    }
    update(dt) {
      this.t += dt;
      for (const d of this.drags) {
        if (d.returning) {
          d.x = G.lerp(d.x, d.homeX, Math.min(1, dt * 10)); d.y = G.lerp(d.y, d.homeY, Math.min(1, dt * 10));
          if (G.dist(d.x, d.y, d.homeX, d.homeY) < 2) { d.x = d.homeX; d.y = d.homeY; d.returning = false; }
        }
      }
    }
    drawGround() {} drawBack() {} drawFront() {}
    addDrag(o) { o.homeX = o.x; o.homeY = o.y; o.pid = null; o.returning = false; o.locked = false; this.drags.push(o); return o; }
    hitDrag(d, w) { return Math.abs(w.x - d.x) < d.w / 2 + 26 && Math.abs(w.y - d.y) < d.h / 2 + 26; }
    markEarly(wx, wy) {
      if (!this.asked && !this.selfSolved) {
        this.selfSolved = true;
        this.celebrateEarly(wx, wy);
      }
      this.active = true;
    }
    down(p, w) {
      if ((!this.active && !this.canEarly) || this.done) return false;
      for (let i = this.drags.length - 1; i >= 0; i--) {
        const d = this.drags[i];
        if (!d.locked && !d.hidden && this.hitDrag(d, w)) {
          d.pid = p.id; d.ox = d.x - w.x; d.oy = d.y - w.y; d.returning = false;
          G.audio.click();
          if (this.onPick) this.onPick(d);
          return true;
        }
      }
      return this.onDown ? !!this.onDown(p, w) : false;
    }
    move(p, w) {
      for (const d of this.drags) if (d.pid === p.id) { d.x = w.x + d.ox; d.y = w.y + d.oy; if (this.onDragMove) this.onDragMove(d, w); return true; }
      return this.onMove ? !!this.onMove(p, w) : false;
    }
    up(p, w) {
      for (const d of this.drags) if (d.pid === p.id) {
        d.pid = null;
        if (!this.onDrop || !this.onDrop(d, w)) { d.returning = true; G.audio.boop(); }
        return true;
      }
      return this.onUp ? !!this.onUp(p, w) : false;
    }
    dragging() { return this.drags.some((d) => d.pid != null); }
    hint() { return null; }
    firstFree() { return this.drags.find((d) => !d.locked && !d.hidden); }
  }
  G.Ev = Ev;

  function lift(ctx, d, fn) {
    ctx.save(); ctx.translate(d.x, d.y);
    const s = d.pid != null ? 1.15 : 1;
    if (d.pid != null) G.shadow(ctx, 0, d.h / 2 + 18, d.w * 0.4, 8, 0.2);
    ctx.scale(s, s); fn(); ctx.restore();
  }

  // ---------------- Safety check at the start ----------------
  class Safety extends Ev {
    constructor(P, x) { super(P, x); this.isSafety = true; }
    zone() { return [this.x - 400, this.x + 500]; }
    onArrive() {
      const P = this.P;
      if (P.geo.helmet) {
        const isLJ = !!P.geo.lifejacket, isAstro = !!P.geo.astronaut;
        const iconName = isLJ ? 'lifejacket' : isAstro ? 'spacehelmet' : 'helmet';
        const word = isLJ ? 'LIFEJACKET' : isAstro ? 'SPACE HELMET' : 'HELMET';
        const sayTxt = isLJ
          ? ('Let\'s put your lifejacket on first' + G.commaName() + ', so you stay safe on the water!')
          : isAstro
          ? ('Let\'s put your space helmet on first' + G.commaName() + '! Drag the helmet onto your head.')
          : ('Let\'s put your helmet on first' + G.commaName() + '! Drag the helmet onto your head.');
        P.prompt(word, iconName, sayTxt);
        this.helmet = this.addDrag({ x: P.car.x + P.geo.front + 70, y: 655, w: 70, h: 60, kind: iconName });
        this.helmet.homeX = this.helmet.x;
      } else {
        P.prompt('SEATBELT', 'belt', 'Let\'s put your seatbelt on first' + G.commaName() + '! Give the driver a tap.');
        this.belt = true;
      }
    }
    onDown(p, w) {
      if (this.belt && this.P.carHitWorld(w.x, w.y, 30)) {
        this.P.car.belt = true; G.audio.beltClick();
        this.P.prompt('CLICK!', 'belt', 'Click! Your seatbelt is on, nice and safe!');
        this.belt = false; this.P.parts.burst(w.x, w.y, 10, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 200, g: 200, size: 8 });
        setTimeout(() => this.ready(), 700);
        return true;
      }
      return false;
    }
    onDrop(d, w) {
      const h = this.P.driverHeadWorld();
      if (G.dist(w.x, w.y, h.x, h.y) < 85 || this.P.carHitWorld(w.x, w.y, 20)) {
        d.hidden = true; d.locked = true;
        this.P.car.helmet = true; G.audio.helmetClick();
        this.P.parts.burst(h.x, h.y, 12, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 220, g: 200, size: 9 });
        const isLJ = this.P.geo.lifejacket;
        this.P.prompt('SAFE!', isLJ ? 'lifejacket' : 'helmet',
          isLJ ? ('Lifejacket on, nice and safe' + G.commaName() + '!') : ('Helmet on, nice and safe' + G.commaName() + '!'));
        setTimeout(() => this.ready(), 700);
        return true;
      }
      return false;
    }
    ready() {
      if (this.done) return;
      this.finish(0);
      this.P.goHint = 5;
      this.waitGoPrompt = 0.01;
    }
    update(dt) {
      super.update(dt);
      if (this.waitGoPrompt) {
        this.waitGoPrompt += dt;
        if (Math.abs(this.P.car.v) > 15 || this.P.car.x > this.P.level.startX + 40) {
          this.waitGoPrompt = 0;
        } else if ((!G.isSpeaking() && this.waitGoPrompt > 0.6) || this.waitGoPrompt > 4.0) {
          this.waitGoPrompt = 0;
          if (G.isPC) this.P.prompt('GO! →', null, 'Press the right arrow to go!');
          else this.P.prompt('GO!', 'play', 'Press go!');
        }
      }
    }
    drawFront(ctx) {
      if (!this.active) return;
      if (this.helmet && !this.helmet.hidden) lift(ctx, this.helmet, () => G.Art.icon(ctx, this.helmet.kind || 'helmet', 0, 0, 80, { color: this.P.car.helmetColor }));
      if (this.belt) {
        const h = this.P.driverHeadWorld();
        const s = 1 + Math.sin(G.time * 6) * 0.1;
        ctx.save(); ctx.translate(h.x, h.y - 60); ctx.scale(s, s);
        G.circ(ctx, 0, 0, 30, '#fff', OUT, 3); G.Art.icon(ctx, 'belt', 0, 0, 44);
        ctx.restore();
      }
    }
    hint() {
      if (this.helmet && !this.helmet.hidden) { const h = this.P.driverHeadWorld(); return { type: 'drag', from: this.helmet, to: h }; }
      if (this.belt) return { type: 'tap', at: this.P.driverHeadWorld() };
      return null;
    }
  }

  // ---------------- Friend by the road ----------------
  class Friend extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      const i = G.save.friendIdx++ % 6; G.persist();
      this.look = G.friendLook(i); this.name = G.friendName(i);
      this.blockX = x - 50; this.rBlockX = x + 60; this.width = 60;
      this.canEarly = true;
      const fy = P.def.mode === 'water' ? 396 : 410;
      this.f = this.addDrag({ x: x, y: fy, w: 50, h: 90, kind: 'friend' });
      this.stage = 'wait';
    }
    onArrive() {
      this.P.prompt(this.name.toUpperCase(), null,
        'Look' + G.commaName() + ', it\'s ' + this.name + '! Now drag ' + this.name + ' into the ' + this.P.vehName() + '!');
      G.audio.ding();
    }
    zone() { return [this.x - 450, this.x + 450]; }
    onDrop(d, w) {
      if (this.stage !== 'wait') return false;
      if (!this.P.carHitWorld(w.x, w.y + 20, 75) && !this.P.carHitWorld(d.x, d.y + 15, 75)) return false;
      d.hidden = true; d.locked = true;
      const wasEarly = !this.asked;
      this.markEarly(this.P.car.x, this.P.car.y - 110);
      const who = G.childName();
      const earlyLead = wasEarly ? ('Wow' + (who ? ', ' + who : '') + '! You picked up ' + this.name + ' all by yourself! ') : '';
      const res = this.P.addPassenger(this.look, this.name);
      this.pass = res.pass;
      G.audio.boing();
      this.P.parts.burst(this.P.car.x, this.P.car.y - 50, 16, { shape: 'heart', colors: ['#ff6fae', '#e63946'], speed: 220, g: 150, size: 14 });
      if (!res.seat) {
        const extraSay = this.P.def.mode === 'water'
          ? (earlyLead + 'No more seats! ' + this.name + ' paddles along behind in a little boat!')
          : this.P.def.mode === 'sub'
          ? (earlyLead + 'No more seats! ' + this.name + ' swims along in a diving bubble!')
          : (earlyLead + 'No more seats! ' + this.name + ' rides a bike. Helmet on!' + (wasEarly ? ' Super clever!' : ''));
        this.P.prompt(wasEarly ? 'SUPER CLEVER!' : (this.P.def.mode === 'land' ? 'BIKE' : 'FRIEND!'), wasEarly ? 'star' : null, extraSay);
        setTimeout(() => this.finish(this.selfSolved ? 15 : 10), 1800); this.stage = 'done';
      } else if (this.P.geo.helmet) {
        this.stage = 'helmet';
        const isLJ = this.P.geo.lifejacket;
        this.P.prompt(wasEarly ? 'CLEVER!' : (isLJ ? 'LIFEJACKET' : 'HELMET'), isLJ ? 'lifejacket' : 'helmet',
          earlyLead + this.name + ' needs a ' + (isLJ ? 'lifejacket' : 'helmet') + ' too!');
        const hx = this.P.car.x + (this.P.geo.front + 75) * (this.P.car.facing || 1);
        this.h = this.addDrag({ x: hx, y: 655, w: 70, h: 60, kind: isLJ ? 'lifejacket' : 'helmet' });
      } else {
        this.stage = 'belt';
        this.P.prompt(wasEarly ? 'CLEVER!' : 'SEATBELT', 'belt', earlyLead + 'Seatbelt for ' + this.name + '! Tap ' + this.name + '.');
      }
      return true;
    }
    onDown(p, w) {
      if (this.stage === 'belt' && this.P.carHitWorld(w.x, w.y, 45)) {
        this.pass.belt = true; G.audio.beltClick(); this.stage = 'done';
        this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'CLICK!', 'belt',
          this.selfSolved ? ('Click! ' + this.name + ' is safe. Super clever! Let\'s go!') : ('Click! ' + this.name + ' is safe. Let\'s go!'));
        setTimeout(() => this.finish(this.selfSolved ? 15 : 10), 1000);
        return true;
      }
      return false;
    }
    onDropHelmet(d, w) {
      const hp = this.P.passengerHeadWorld(this.pass);
      if (G.dist(w.x, w.y, hp.x, hp.y) < 95 || this.P.carHitWorld(w.x, w.y, 30)) {
        d.hidden = true; d.locked = true; this.pass.helmet = true; G.audio.helmetClick(); this.stage = 'done';
        this.P.parts.burst(hp.x, hp.y, 12, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 220, g: 200, size: 9 });
        const gear = this.P.geo.lifejacket ? 'Lifejacket' : 'Helmet';
        this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'SAFE!', this.P.geo.lifejacket ? 'lifejacket' : 'helmet',
          this.selfSolved ? (gear + ' on! Super clever! Let\'s go!') : (gear + ' on! Let\'s go!'));
        setTimeout(() => this.finish(this.selfSolved ? 15 : 10), 1000);
        return true;
      }
      return false;
    }
    up(p, w) {
      if (this.h && this.h.pid === p.id) { this.h.pid = null; if (!this.onDropHelmet(this.h, w)) { this.h.returning = true; G.audio.boop(); } return true; }
      return super.up(p, w);
    }
    drawBack(ctx) {
      const d = this.f;
      if (this.P.def.mode === 'water') {
        const jx = this.x;
        G.fillRR(ctx, jx - 10, 420, 12, 52, 3, '#7a4a22');
        G.fillRR(ctx, jx + 26, 420, 12, 52, 3, '#7a4a22');
        G.fillRR(ctx, jx - 42, 412, 86, 36, 6, '#c88a48', OUT, 2);
        G.line(ctx, jx - 36, 424, jx + 38, 424, 'rgba(0,0,0,0.15)', 2);
        G.line(ctx, jx - 36, 436, jx + 38, 436, 'rgba(0,0,0,0.15)', 2);
      } else if (this.P.def.mode === 'sub') {
        G.ell(ctx, this.x, 456, 48, 16, '#e2be79');
      } else if (this.P.def.mode === 'air') {
        // Floating hot air balloon basket in the clouds!
        const bx = this.x, by = d.y - 76;
        G.circ(ctx, bx, by, 34, '#ff6fae');
        G.ell(ctx, bx, by, 14, 34, 'rgba(255,255,255,0.35)');
        G.line(ctx, bx - 14, by + 30, bx - 14, d.y + 18, '#8a5a2b', 2.5);
        G.line(ctx, bx + 14, by + 30, bx + 14, d.y + 18, '#8a5a2b', 2.5);
        G.fillRR(ctx, bx - 22, d.y + 14, 44, 30, 5, '#c88a48', OUT, 2);
      } else if (this.P.def.mode === 'space') {
        G.ell(ctx, this.x, 456, 52, 16, '#64549c');
      }
      if (d.hidden || d.pid != null) return;
      const near = Math.abs(this.P.car.x - this.x) < 920;
      G.Art.kid(ctx, d.x, d.y + 45, 1.05, this.look, near ? 'wave' : 'stand');
      if (this.P.def.mode === 'sub' || this.P.def.mode === 'space') {
        G.circ(ctx, d.x, d.y - 38, 25, 'rgba(185,245,255,0.34)', '#bfefff', 2.5);
        G.ell(ctx, d.x - 8, d.y - 47, 7, 4, 'rgba(255,255,255,0.75)', null, 0, -0.5);
      }
      if (near && !this.done) {
        G.fillRR(ctx, d.x - 50, d.y - 98, 100, 34, 14, '#fff', OUT, 2.5);
        G.txt(ctx, this.name, d.x, d.y - 81, 22, '#2b2b38');
        if (!this.active) { G.fillRR(ctx, d.x + 34, d.y - 54, 54, 34, 14, '#fffbe0', OUT, 2); G.txt(ctx, 'Hi!', d.x + 61, d.y - 37, 20, '#e63946'); }
      }
    }
    drawFront(ctx) {
      const d = this.f;
      if (!d.hidden && d.pid != null) {
        G.Art.kid(ctx, d.x, d.y + 45, 1.15, this.look, 'reach');
        if (this.P.def.mode === 'sub') G.circ(ctx, d.x, d.y - 42, 27, 'rgba(185,245,255,0.34)', '#bfefff', 2.5);
      }
      const isLJ = this.P.geo.lifejacket;
      if (this.h && !this.h.hidden) lift(ctx, this.h, () => G.Art.icon(ctx, isLJ ? 'lifejacket' : 'helmet', 0, 0, 80, { color: '#2fb34a' }));
      if (this.stage === 'belt') {
        const hp = this.P.passengerHeadWorld(this.pass);
        const s = 1 + Math.sin(G.time * 6) * 0.1;
        ctx.save(); ctx.translate(hp.x, hp.y - 60); ctx.scale(s, s);
        G.circ(ctx, 0, 0, 30, '#fff', OUT, 3); G.Art.icon(ctx, 'belt', 0, 0, 44); ctx.restore();
      }
    }
    hint() {
      if (this.stage === 'wait' && !this.f.hidden) { const c = this.P.carPoint(0, -50); return { type: 'drag', from: this.f, to: c }; }
      if (this.stage === 'helmet' && this.h && !this.h.hidden) return { type: 'drag', from: this.h, to: this.P.passengerHeadWorld(this.pass) };
      if (this.stage === 'belt') return { type: 'tap', at: this.P.passengerHeadWorld(this.pass) };
      return null;
    }
  }

  // ---------------- Tool pickup (non-blocking) ----------------
  class Tool extends Ev {
    constructor(P, x, o) { super(P, x, o); this.blocks = false; this.tool = o.tool; this.y = 570; }
    zone() { return [this.x - 160, this.x + 160]; }
    update(dt) {
      super.update(dt);
      const ey = G.World.elevAt(this.x);
      if (!this.done && Math.abs(this.P.car.x - this.x) < this.P.geo.front + 28) {
        this.done = true;
        this.P.collectTool(this.tool, this.x, this.y - 40 + ey);
      }
    }
    drawFront(ctx) {
      if (this.done) return;
      const b = Math.sin(G.time * 4) * 8, ey = G.World.elevAt(this.x);
      G.shadow(ctx, this.x, this.y + 10 + ey, 30, 8);
      ctx.save(); ctx.translate(this.x, this.y - 50 + b + ey);
      ctx.rotate(Math.sin(G.time * 2) * 0.15);
      G.circ(ctx, 0, 0, 46, 'rgba(255,255,255,0.55)');
      G.circ(ctx, 0, 0, 46, null, '#ffd23f', 5);
      G.Art.icon(ctx, this.tool, 0, 0, 70);
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const a = G.time * 2 + i * 2.1;
        G.starPath(ctx, this.x + Math.cos(a) * 58, this.y - 50 + b + ey + Math.sin(a) * 58, 8, 3.5, 4); ctx.fillStyle = '#fff6a0'; ctx.fill();
      }
    }
  }

  // ---------------- Blockers needing a tool ----------------
  const BLOCK_INFO = {
    tree:     { tool: 'axe', word: 'TREE', say: 'Oh look, a big tree across the road! Drag the axe over to chop it down.', done: 'Timber! Down goes the tree!' },
    rock:     { tool: 'hammer', word: 'ROCK', say: 'There\'s a giant rock in the way! Drag the hammer over to smash it.', done: 'Smash! The rock is all gone!' },
    snowpile: { tool: 'shovel', word: 'SNOW', say: 'Look at all that deep snow! Drag the spade over to dig a path.', done: 'Dig, dig, dig! The snow is all clear!' },
    gate:     { tool: 'key', word: 'GATE', say: 'The farm gate is locked! Drag the golden key over to unlock it.', done: 'Click! The gate is wide open!' }
  };
  class Block extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.kind = o.kind; this.info = BLOCK_INFO[o.kind];
      this.cx = x + 80; this.cy = 580; this.hits = 0; this.anim = 0; this.phase = 'wait'; this.fallA = 0; this.alpha = 1;
      this.width = 160;
    }
    onArrive() {
      if (this.phase !== 'wait') return;
      const P = this.P;
      P.prompt(this.info.word, this.info.tool, this.info.say);
      if (!P.hasTool(this.info.tool)) {
        // safety net: if the tool was somehow missed, drop one in
        setTimeout(() => P.collectTool(this.info.tool, this.cx - 150 * (P.car.facing || 1), 300), 600);
      }
    }
    target() {
      if (this.kind === 'gate') return { x: this.x + 148, y: 600 };
      if (this.kind === 'tree') return { x: this.cx, y: this.cy - 90 };
      return { x: this.cx, y: this.cy - 50 };
    }
    toolDrop(tool, w) {
      if (this.done || this.phase !== 'wait') return false;
      const hit = this.kind === 'tree' ? (Math.abs(w.x - this.cx) < 190 && w.y > this.cy - 360 && w.y < this.cy + 90)
        : this.kind === 'gate' ? (w.x > this.x - 100 && w.x < this.x + 260 && w.y > 340 && w.y < 710)
        : (Math.abs(w.x - this.cx) < 195 && w.y > 330 && w.y < 710);
      if (!hit) return false;
      if (tool !== this.info.tool) { G.audio.boop(); this.P.prompt(G.TOOLS[this.info.tool].name.toUpperCase(), this.info.tool, 'Hmm, try the ' + G.TOOLS[this.info.tool].name + '!'); return false; }
      this.markEarly(this.cx, this.cy - 130);
      this.fallDir = this.P.car.facing || 1;
      this.phase = 'work'; this.anim = 0; this.hits = 0;
      return true;
    }
    update(dt) {
      super.update(dt);
      if (this.phase === 'work') {
        this.anim += dt;
        const n = this.kind === 'gate' ? 1 : 3, per = 0.85;
        if (this.anim > per * (this.hits + 1) && this.hits < n) {
          this.hits++;
          const tg = this.target();
          if (this.kind === 'tree') { G.audio.chop(); this.P.parts.burst(tg.x - 10, tg.y + 60, 10, { colors: ['#e3b77a', '#9b6331'], shape: 'square', speed: 280, size: 7, life: 0.8 }); }
          if (this.kind === 'rock') { G.audio.thump(); G.audio.chop(); this.P.parts.burst(tg.x, tg.y, 10, { colors: ['#9aa3ae', '#6b7480'], shape: 'square', speed: 280, size: 7, life: 0.8 }); }
          if (this.kind === 'snowpile') { G.audio.scoop(); this.P.parts.burst(tg.x, tg.y - 20, 18, { colors: ['#fff', '#e6f2fb'], speed: 320, size: 9, life: 0.9, angle: -Math.PI / 2, spread: 2 }); }
          if (this.kind === 'gate') { G.audio.unlockSnd(); }
          this.P.say(NUMS[this.hits - 1] + '!');
        }
        if (this.anim > per * n + 0.3) {
          this.phase = 'clear'; this.anim = 0;
          if (this.kind !== 'tree') this.blocks = false;
          if (this.kind === 'tree') G.audio.timber();
          if (this.kind === 'rock') { G.audio.smash(); this.P.parts.burst(this.cx, this.cy - 50, 30, { colors: ['#9aa3ae', '#6b7480', '#c5ccd6'], shape: 'square', speed: 520, size: 14, life: 1.2 }); }
          if (this.kind === 'gate') G.audio.creak();
          if (this.kind === 'snowpile') G.audio.whoosh();
          if (this.selfSolved) {
            G.audio.tada();
            this.P.parts.burst(this.cx, this.cy - 120, 22, { shape: 'star', colors: ['#ffd23f', '#ff6fae', '#4cc93f', '#fff'], speed: 340, size: 11, g: 220 });
            const who = G.childName();
            const tName = G.TOOLS[this.info.tool].name.toLowerCase();
            this.P.prompt('SUPER CLEVER!', 'star', 'Wow' + (who ? ', ' + who : '') + '! You used the ' + tName + ' all by yourself! ' + this.info.done + ' Super clever!');
          } else {
            this.P.prompt(this.kind === 'tree' ? 'TIMBER!' : this.kind === 'rock' ? 'SMASH!' : this.kind === 'gate' ? 'OPEN!' : 'CLEAR!', null,
              this.info.done + ' Well done' + G.commaName() + '!');
          }
        }
      } else if (this.phase === 'clear') {
        this.anim += dt;
        if (this.kind === 'tree') {
          this.fallA = Math.min(Math.PI / 2, this.fallA + dt * (0.6 + this.fallA * 3));
          if (this.fallA >= Math.PI / 2 && !this.landed) {
            this.landed = true; this.blocks = false; G.audio.thump();
            this.P.parts.burst(this.cx + 180, this.cy - 20, 26, { colors: ['#4caf50', '#7bd36a', '#9b6331'], speed: 380, size: 10, life: 1.1 });
          }
          if (this.landed) this.alpha = Math.max(0, this.alpha - dt * 1.5);
        } else this.alpha = Math.max(0, 1 - this.anim * 1.6);
        if ((this.kind !== 'tree' && this.anim > 0.9) || (this.kind === 'tree' && this.alpha <= 0)) {
          this.phase = 'gone'; this.finish(this.selfSolved ? 15 : 10);
        }
      }
    }
    drawFront(ctx) {
      if (this.phase === 'gone') return;
      const k = this.kind;
      ctx.save(); ctx.globalAlpha = this.alpha;
      const shake = this.phase === 'work' ? Math.sin(this.anim * 50) * 3 * Math.max(0, 1 - ((this.anim % 0.45) / 0.2)) : 0;
      if (k === 'tree') {
        ctx.save(); ctx.translate(this.cx + shake, this.cy); ctx.rotate(this.fallA * (this.fallDir || 1));
        G.shadow(ctx, 0, 4, 60, 12);
        G.fillRR(ctx, -20, -170, 40, 172, 10, '#8a5a2b', OUT, 3);
        G.line(ctx, -8, -140, -8, -40, '#6d4421', 3); G.line(ctx, 8, -110, 8, -20, '#6d4421', 3);
        if (this.hits > 0) { ctx.beginPath(); ctx.moveTo(20, -50); ctx.lineTo(2 - this.hits * 5, -40); ctx.lineTo(20, -30); ctx.closePath(); ctx.fillStyle = '#e3b77a'; ctx.fill(); }
        const cols = ['#3f9b54', '#4caf50', '#5cc062'];
        [[0, -230, 70], [-55, -190, 50], [55, -190, 50], [-30, -260, 42], [35, -255, 42]].forEach((c, i) => G.circ(ctx, c[0], c[1], c[2], cols[i % 3], OUT, 3));
        G.circ(ctx, -20, -250, 12, 'rgba(255,255,255,0.2)');
        G.circ(ctx, 30, -210, 8, '#e63946'); G.circ(ctx, -40, -200, 8, '#e63946');
        ctx.restore();
      } else if (k === 'rock') {
        ctx.save(); ctx.translate(this.cx + shake, this.cy);
        G.shadow(ctx, 0, 4, 100, 16);
        ctx.beginPath(); ctx.moveTo(-100, 0); ctx.quadraticCurveTo(-110, -70, -50, -110); ctx.quadraticCurveTo(10, -140, 60, -100); ctx.quadraticCurveTo(110, -60, 96, 0); ctx.closePath();
        ctx.fillStyle = '#8d96a3'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3; ctx.stroke();
        G.ell(ctx, -30, -80, 26, 14, 'rgba(255,255,255,0.25)', null, 0, -0.4);
        ctx.strokeStyle = G.EDGE; ctx.lineWidth = 3;
        if (this.hits >= 1) { ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(-10, -80); ctx.lineTo(8, -50); ctx.stroke(); }
        if (this.hits >= 2) { ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(-20, -20); ctx.lineTo(-10, 0); ctx.moveTo(-10, -80); ctx.lineTo(-50, -70); ctx.stroke(); }
        if (this.hits >= 3) { ctx.beginPath(); ctx.moveTo(8, -50); ctx.lineTo(60, -40); ctx.moveTo(-50, -70); ctx.lineTo(-80, -30); ctx.stroke(); }
        ctx.restore();
      } else if (k === 'snowpile') {
        const s = Math.max(0.05, 1 - this.hits / 3.3) * (this.phase === 'clear' ? 1 - this.anim : 1);
        ctx.save(); ctx.translate(this.cx, this.cy); ctx.scale(1, s);
        G.ell(ctx, 0, -10, 130, 120, '#f4f9ff', '#bcd3e6', 3);
        G.ell(ctx, -70, -20, 70, 70, '#fff', '#bcd3e6', 3); G.ell(ctx, 70, -10, 70, 60, '#fff', '#bcd3e6', 3);
        G.ell(ctx, 0, -70, 60, 50, '#fff');
        G.ell(ctx, -30, -90, 20, 10, 'rgba(180,220,255,0.6)');
        ctx.restore();
      } else if (k === 'gate') {
        const gx = this.x - 10, top = RT() + 6, bot = RB() - 6;
        const open = this.phase === 'clear' || this.phase === 'gone' ? Math.min(1, this.anim * 1.5) : 0;
        const sMax = 1 - open * 0.85;
        const GH = 120, GW = 150;
        const pt = (s, h) => ({ x: gx + GW * s, y: top + (bot - top) * s - h });
        G.shadow(ctx, gx + GW / 2, (top + bot) / 2 + 10, 110, 14, 0.15);
        // posts
        G.fillRR(ctx, gx - 10, top - GH - 14, 20, GH + 22, 6, '#8a5a2b');
        G.fillRR(ctx, gx + GW - 10, bot - GH - 14, 20, GH + 22, 6, '#8a5a2b');
        // bars (classic white farm gate)
        ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const h = 10 + i * ((GH - 20) / 4); const a = pt(0, h), b = pt(sMax, h);
          G.line(ctx, a.x, a.y, b.x, b.y, '#d8d2c4', 14); G.line(ctx, a.x, a.y - 2, b.x, b.y - 2, '#ffffff', 9);
        }
        const a = pt(0, 10), b = pt(sMax, GH - 10);
        G.line(ctx, a.x, a.y, b.x, b.y, '#d8d2c4', 13); G.line(ctx, a.x, a.y - 2, b.x, b.y - 2, '#ffffff', 8);
        const c1 = pt(sMax, 10), c2 = pt(sMax, GH - 10);
        G.line(ctx, c1.x, c1.y, c2.x, c2.y, '#ffffff', 12);
        if (open === 0) {
          const l = pt(sMax, GH / 2);
          ctx.save(); ctx.translate(l.x + 10, l.y + shake); G.Art.icon(ctx, 'lock', 0, 0, 80); ctx.restore();
        }
      }
      // tool animation
      if (this.phase === 'work') {
        const tg = this.target();
        const sw = Math.sin(((this.anim % 0.45) / 0.45) * Math.PI);
        ctx.save();
        if (k === 'gate') { ctx.translate(tg.x - 40 + this.anim * 60, tg.y + 10); ctx.rotate(this.anim * 3); }
        else { ctx.translate(tg.x - 90, tg.y + 20); ctx.rotate(-0.9 + sw * 1.3); }
        G.Art.icon(ctx, this.info.tool, 30, -20, 90);
        ctx.restore();
      }
      ctx.restore();
    }
    hint() {
      if (this.phase !== 'wait') return null;
      const slot = this.P.toolSlotWorld(this.info.tool);
      return slot ? { type: 'drag', from: slot, to: this.target() } : null;
    }
  }

  // ---------------- Gaps & bridges ----------------
  function plank(ctx, x, y, w, h, col) {
    G.fillRR(ctx, x, y, w, h, 4, col || '#c88a48', OUT, 2.5);
    G.line(ctx, x + 6, y + h * 0.3, x + w - 6, y + h * 0.3, 'rgba(0,0,0,0.12)', 2);
    G.line(ctx, x + 6, y + h * 0.7, x + w - 6, y + h * 0.7, 'rgba(0,0,0,0.12)', 2);
  }
  function deckBoard(ctx, x, w) {
    const t = RT() - 4, b = RB() + 4;
    G.fillRR(ctx, x + 2, t, w - 4, b - t, 5, '#c88a48', OUT, 2.5);
    G.line(ctx, x + w * 0.35, t + 8, x + w * 0.35, b - 8, 'rgba(0,0,0,0.12)', 2);
    G.line(ctx, x + w * 0.7, t + 8, x + w * 0.7, b - 8, 'rgba(0,0,0,0.12)', 2);
    G.circ(ctx, x + w / 2, t + 12, 3, '#555'); G.circ(ctx, x + w / 2, b - 12, 3, '#555');
  }
  function rails(ctx, x0, x1) {
    for (const y of [RT() - 2, RB() + 2]) {
      for (let x = x0; x <= x1; x += (x1 - x0) / 4) G.fillRR(ctx, x - 5, y - 46, 10, 50, 3, '#8a5a2b', OUT, 2);
      G.line(ctx, x0, y - 40, x1, y - 40, OUT, 7); G.line(ctx, x0, y - 40, x1, y - 40, '#b5763a', 4);
    }
  }

  class Planks extends Ev {
    constructor(P, x) {
      super(P, x);
      this.gw = 240; this.width = this.gw; this.blockX = x - 6; this.n = 4; this.placed = 0; this.canEarly = true;
      P.level.gaps.push({ x0: x, x1: x + this.gw });
      for (let i = 0; i < this.n; i++) this.addDrag({ x: x - 110, y: 682 - i * 18, w: 120, h: 22, kind: 'plank' });
    }
    onArrive() { this.P.prompt('BRIDGE', null, 'Oh no, a river! Let\'s build a bridge' + G.commaName() + '. Drag the wooden planks across the water.'); }
    onDrop(d, w) {
      if (w.x > this.x - 40 && w.x < this.x + this.gw + 40 && w.y > RT() - 80 && w.y < RB() + 60) {
        this.markEarly(this.x + this.gw / 2, 480);
        d.locked = true; d.hidden = true; this.placed++;
        G.audio.thump(); G.audio.snap();
        this.P.parts.burst(this.x + (this.placed - 0.5) * (this.gw / this.n), 560, 10, { colors: ['#e3b77a', '#fff'], speed: 200, size: 6 });
        this.P.say(NUMS[this.placed - 1] + '!');
        if (this.placed >= this.n) { setTimeout(() => { this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'BRIDGE!', this.selfSolved ? 'star' : null, this.praiseText('You built a bridge! Well done' + G.commaName() + '!')); G.audio.tada(); this.finish(this.selfSolved ? 20 : 15); }, 500); }
        return true;
      }
      return false;
    }
    drawGround(ctx) {
      const pw = this.gw / this.n;
      for (let i = 0; i < this.n; i++) {
        if (i < this.placed) deckBoard(ctx, this.x + i * pw, pw);
        else if (this.active) { ctx.setLineDash([10, 8]); G.fillRR(ctx, this.x + i * pw + 4, RT(), pw - 8, RB() - RT(), 6, 'rgba(255,255,255,0.15)', 'rgba(255,255,255,0.9)', 3); ctx.setLineDash([]); }
      }
      if (this.done) rails(ctx, this.x - 6, this.x + this.gw + 6);
    }
    drawFront(ctx) {
      for (const d of this.drags) if (!d.hidden) lift(ctx, d, () => plank(ctx, -d.w / 2, -d.h / 2, d.w, d.h));
    }
    hint() { const d = this.firstFree(); return d ? { type: 'drag', from: d, to: { x: this.x + (this.placed + 0.5) * (this.gw / this.n), y: 560 } } : null; }
  }

  class Raft extends Ev {
    constructor(P, x) {
      super(P, x);
      this.gw = 270; this.width = this.gw; this.blockX = x - 6; this.n = 3; this.placed = 0; this.deck = 0; this.canEarly = true;
      P.level.gaps.push({ x0: x, x1: x + this.gw });
      for (let i = 0; i < this.n; i++) this.addDrag({ x: x - 110 + (i % 2) * 10, y: 682 - i * 26, w: 70, h: 40, kind: 'barrel' });
    }
    onArrive() { this.P.prompt('FLOAT', null, 'Look, a river! Barrels float on water, so drag the barrels in to make a bridge.'); }
    slot(i) { return { x: this.x + 50 + i * 85, y: 565 }; }
    onDrop(d, w) {
      if (w.x > this.x - 40 && w.x < this.x + this.gw + 40 && w.y > RT() - 80 && w.y < RB() + 80) {
        this.markEarly(this.x + this.gw / 2, 480);
        d.locked = true; d.hidden = true; this.placed++;
        const s = this.slot(this.placed - 1);
        G.audio.splash(); this.P.parts.burst(s.x, s.y, 16, { colors: ['#bfe6ff', '#fff'], speed: 260, size: 6, angle: -Math.PI / 2, spread: 2 });
        this.P.say(NUMS[this.placed - 1] + '!');
        if (this.placed >= this.n) setTimeout(() => { this.deckT = 0.001; G.audio.thump(); }, 500);
        return true;
      }
      return false;
    }
    update(dt) {
      super.update(dt);
      if (this.deckT) {
        this.deckT += dt; this.deck = Math.min(1, this.deckT * 2);
        if (this.deck >= 1 && !this.done) { this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'IT FLOATS!', this.selfSolved ? 'star' : null, this.praiseText('It floats! Great job' + G.commaName() + ', now drive across!')); G.audio.tada(); this.finish(this.selfSolved ? 20 : 15); }
      }
    }
    drawGround(ctx) {
      const bob = Math.sin(G.time * 2) * 3;
      for (let i = 0; i < this.placed; i++) {
        const s = this.slot(i);
        ctx.save(); ctx.translate(s.x, s.y + bob);
        G.fillRR(ctx, -32, -RB() + RT() + 100, 64, RB() - RT() - 40, 18, '#2f80ed', OUT, 3);
        for (let k = 0; k < 3; k++) G.fillRR(ctx, -32, -RB() + RT() + 130 + k * 50, 64, 8, 3, '#1d5fbf');
        ctx.restore();
      }
      if (!this.placed && this.active) {
        for (let i = 0; i < this.n; i++) { const s = this.slot(i); ctx.setLineDash([10, 8]); G.circ(ctx, s.x, s.y, 34, 'rgba(255,255,255,0.15)', '#fff', 3); ctx.setLineDash([]); }
      } else if (this.active) {
        for (let i = this.placed; i < this.n; i++) { const s = this.slot(i); ctx.setLineDash([10, 8]); G.circ(ctx, s.x, s.y, 34, 'rgba(255,255,255,0.15)', '#fff', 3); ctx.setLineDash([]); }
      }
      if (this.deck > 0) {
        ctx.save(); ctx.globalAlpha = this.deck; ctx.translate(0, (1 - this.deck) * -120 + bob);
        const n = 6, pw = this.gw / n;
        for (let i = 0; i < n; i++) deckBoard(ctx, this.x + i * pw, pw);
        ctx.restore();
      }
    }
    drawFront(ctx) {
      for (const d of this.drags) if (!d.hidden) lift(ctx, d, () => {
        G.fillRR(ctx, -35, -20, 70, 40, 14, '#2f80ed', OUT, 3);
        G.fillRR(ctx, -18, -20, 7, 40, 0, '#1d5fbf'); G.fillRR(ctx, 11, -20, 7, 40, 0, '#1d5fbf');
      });
    }
    hint() { const d = this.firstFree(); return d ? { type: 'drag', from: d, to: this.slot(this.placed) } : null; }
  }

  class DrawBridge extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.gw = 300; this.width = this.gw; this.blockX = x - 6; this.canEarly = true;
      this.icy = P.def.id === 'snow';
      P.level.gaps.push({ x0: x, x1: x + this.gw, icy: this.icy });
      this.stroke = null; this.path = null; this.fadeT = 0;
    }
    onArrive() { this.P.prompt('DRAW', null, 'Draw a bridge across the water with your finger, all the way from one side to the other!'); }
    anchors() { const y = G.clamp(this.P.car.y - 10, RT() + 40, RB() - 30); return [{ x: this.x - 10, y }, { x: this.x + this.gw + 10, y }]; }
    onDown(p, w) {
      if (this.path) return false;
      if (w.x > this.x - 160 && w.x < this.x + this.gw + 160 && w.y > 330) {
        this.stroke = [{ x: w.x, y: w.y }]; this.pid = p.id; this.fadeT = 0; return true;
      }
      return false;
    }
    onMove(p, w) {
      if (this.pid !== p.id || !this.stroke) return false;
      const l = this.stroke[this.stroke.length - 1];
      if (G.dist(l.x, l.y, w.x, w.y) > 8) { this.stroke.push({ x: w.x, y: G.clamp(w.y, RT() - 40, RB() + 10) }); G.audio.drawSnd(); }
      return true;
    }
    onUp(p) {
      if (this.pid !== p.id) return false;
      this.pid = null;
      const s = this.stroke; if (!s) return true;
      let mn = Infinity, mx = -Infinity;
      for (const q of s) { mn = Math.min(mn, q.x); mx = Math.max(mx, q.x); }
      if (mn <= this.x + 40 && mx >= this.x + this.gw - 40) {
        this.markEarly(this.x + this.gw / 2, 480);
        // build a smooth path sampled every 10px across the gap
        const pts = s.slice().sort((a, b) => a.x - b.x);
        const path = [];
        const a0 = this.x - 20, a1 = this.x + this.gw + 20;
        for (let x = a0; x <= a1; x += 10) {
          let y;
          if (x <= pts[0].x) y = pts[0].y; else if (x >= pts[pts.length - 1].x) y = pts[pts.length - 1].y;
          else { let i = 1; while (pts[i].x < x) i++; const p0 = pts[i - 1], p1 = pts[i]; y = G.lerp(p0.y, p1.y, (x - p0.x) / Math.max(1, p1.x - p0.x)); }
          path.push({ x, y: G.clamp(y + 20, RT() + 10, RB() - 6) });
        }
        // smooth
        for (let k = 0; k < 3; k++) for (let i = 1; i < path.length - 1; i++) path[i].y = (path[i - 1].y + path[i].y * 2 + path[i + 1].y) / 4;
        this.path = path; this.stroke = null;
        G.audio.tada(); this.P.parts.burst(this.x + this.gw / 2, path[Math.floor(path.length / 2)].y - 20, 24, { shape: 'star', colors: ['#ffd23f', '#fff', '#ff6fae'], speed: 320, size: 10, g: 300 });
        this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'BRIDGE!', this.selfSolved ? 'star' : null, this.praiseText('Wow' + G.commaName() + ', you drew a wonderful bridge!'));
        this.finish(this.selfSolved ? 20 : 15);
      } else {
        G.audio.boop(); this.fadeT = 0.001;
        this.P.prompt('LONGER!', null, 'Longer! Draw all the way across!');
      }
      return true;
    }
    pathY(x) {
      const p = this.path; if (!p) return null;
      if (x < p[0].x || x > p[p.length - 1].x) return null;
      const i = Math.min(p.length - 1, Math.floor((x - p[0].x) / 10));
      const a = p[i], b = p[Math.min(p.length - 1, i + 1)];
      return G.lerp(a.y, b.y, (x - a.x) / 10);
    }
    update(dt) {
      super.update(dt);
      if (this.fadeT) { this.fadeT += dt; if (this.fadeT > 0.6) { this.fadeT = 0; this.stroke = null; } }
    }
    drawGround(ctx) {
      if (this.path) {
        const p = this.path;
        // deck: planks along the drawn path
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[i], b = p[i + 1];
          const ang = Math.atan2(b.y - a.y, b.x - a.x);
          ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(ang);
          G.fillRR(ctx, 0, -26, 11, 40, 2, i % 2 ? '#c88a48' : '#b97b3d', OUT, 1.5);
          ctx.restore();
        }
        ctx.beginPath(); p.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y - 34) : ctx.moveTo(q.x, q.y - 34)));
        ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.stroke();
        for (let i = 0; i < p.length; i += 6) G.line(ctx, p[i].x, p[i].y - 26, p[i].x, p[i].y - 36, '#8a5a2b', 3);
      } else if (this.active) {
        const [a, b] = this.anchors();
        const pul = 1 + Math.sin(G.time * 6) * 0.15;
        ctx.setLineDash([14, 12]); G.line(ctx, a.x, a.y, b.x, b.y, 'rgba(255,255,255,0.8)', 5); ctx.setLineDash([]);
        G.circ(ctx, a.x, a.y, 16 * pul, '#2fb34a', '#fff', 4); G.circ(ctx, b.x, b.y, 16 * pul, '#e63946', '#fff', 4);
      }
      // posts at both ends
      for (const px of [this.x - 18, this.x + this.gw + 10]) { G.fillRR(ctx, px, RT() - 40, 10, 50, 3, '#8a5a2b', OUT, 2); G.fillRR(ctx, px, RB() - 50, 10, 50, 3, '#8a5a2b', OUT, 2); }
    }
    drawFront(ctx) {
      if (this.stroke && this.stroke.length > 1) {
        ctx.globalAlpha = this.fadeT ? Math.max(0, 1 - this.fadeT / 0.6) : 1;
        ctx.beginPath(); this.stroke.forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = G.EDGE; ctx.lineWidth = 18; ctx.stroke();
        ctx.strokeStyle = '#c88a48'; ctx.lineWidth = 12; ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    hint() { if (this.path) return null; const [a, b] = this.anchors(); return { type: 'drag', from: a, to: b, draw: true }; }
  }

  // ---------------- Mini games ----------------
  function drawTyreStanding(ctx, d) { G.Art.wheel(ctx, 0, 0, 26, 'road', d.rot || 0, { rim: '#9aa3ae' }); }
  function drawTyreFlat(ctx, x, y) {
    G.ell(ctx, x, y, 38, 13, '#26262e', OUT, 2);
    G.ell(ctx, x, y - 3, 20, 6, '#55575f');
    G.ell(ctx, x, y + 3, 38, 13, null, '#3b3b46', 2);
  }
  class TyreStack extends Ev {
    constructor(P, x) {
      super(P, x);
      this.width = 420; this.stacked = 0; this.n = 5; this.canEarly = true;
      this.sx = x + 210; this.sy = 446;
      for (let i = 0; i < this.n; i++) this.addDrag({ x: x + 70 + i * 75 + G.rnd(-10, 10), y: G.rnd(RT() + 50, RB() - 40), w: 56, h: 56, kind: 'tyre', rot: G.rnd(0, 6) });
    }
    onArrive() { this.P.prompt('TYRES', 'tyre', 'There are old tyres all over the road! Let\'s stack them neatly at the side.'); }
    onDrop(d, w) {
      if (G.dist(w.x, w.y, this.sx, this.sy - 30) < 130 || (Math.abs(w.x - this.sx) < 120 && w.y < RT() + 30)) {
        this.markEarly(this.sx, this.sy - 60);
        d.locked = true; d.hidden = true; this.stacked++;
        G.audio.thump(); G.audio.count(this.stacked);
        this.P.say(NUMS[this.stacked - 1] + '!');
        this.P.parts.burst(this.sx, this.sy - this.stacked * 18, 8, { shape: 'star', colors: ['#ffd23f'], speed: 180, size: 8, g: 200 });
        if (this.stacked >= this.n) setTimeout(() => { this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : '5', this.selfSolved ? 'star' : 'tyre', this.praiseText('Five tyres, all neat and tidy! Well done' + G.commaName() + '!')); G.audio.tada(); this.finish(this.selfSolved ? 20 : 15); }, 600);
        return true;
      }
      return false;
    }
    drawBack(ctx) {
      // post and stack spot
      G.ell(ctx, this.sx, this.sy, 50, 14, this.active && !this.done ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.12)', this.active && !this.done ? '#fff' : null, 3);
      for (let i = 0; i < this.stacked; i++) drawTyreFlat(ctx, this.sx, this.sy - 6 - i * 18);
      if (this.active && !this.done) G.txt(ctx, this.stacked + '/' + this.n, this.sx + 74, this.sy - 40, 28, '#fff', { stroke: OUT });
    }
    drawFront(ctx) {
      for (const d of this.drags) if (!d.hidden) lift(ctx, d, () => drawTyreStanding(ctx, d));
    }
    hint() { const d = this.firstFree(); return d ? { type: 'drag', from: d, to: { x: this.sx, y: this.sy - 30 } } : null; }
  }

  const LITTER = ['can', 'bottle', 'banana', 'paper', 'apple', 'bag'];
  function drawLitter(ctx, kind) {
    switch (kind) {
      case 'can': ctx.rotate(1.2); G.fillRR(ctx, -11, -18, 22, 36, 5, '#e63946', OUT, 2.5); G.fillRR(ctx, -11, -18, 22, 6, 3, '#c5ccd6', OUT, 1.5); G.fillRR(ctx, -11, -4, 22, 6, 0, '#fff'); break;
      case 'bottle': ctx.rotate(-1.3); G.fillRR(ctx, -11, -14, 22, 32, 7, 'rgba(120,200,255,0.85)', OUT, 2.5); G.fillRR(ctx, -5, -24, 10, 12, 3, 'rgba(120,200,255,0.85)', OUT, 2); G.fillRR(ctx, -6, -28, 12, 6, 2, '#2f80ed', OUT, 1.5); G.fillRR(ctx, -11, -2, 22, 9, 0, '#2fb34a'); break;
      case 'banana': ctx.beginPath(); ctx.moveTo(-22, -4); ctx.quadraticCurveTo(0, 18, 22, -8); ctx.quadraticCurveTo(0, 6, -22, -4); ctx.fillStyle = '#ffd93b'; ctx.fill(); ctx.strokeStyle = G.EDGE; ctx.lineWidth = 2.5; ctx.stroke(); G.circ(ctx, 22, -8, 3, '#6b4a1a'); break;
      case 'paper': G.circ(ctx, 0, 0, 17, '#f4f4f4', OUT, 2.5); G.line(ctx, -8, -6, 6, 2, '#bbb', 2); G.line(ctx, -4, 8, 8, -8, '#bbb', 2); break;
      case 'apple': G.fillRR(ctx, -7, -14, 14, 28, 6, '#fff4d6', OUT, 2.5); G.ell(ctx, 0, -14, 12, 6, '#e63946', OUT, 2); G.ell(ctx, 0, 14, 12, 6, '#e63946', OUT, 2); G.line(ctx, 0, -20, 2, -26, '#6b4a1a', 3); break;
      case 'bag': G.poly(ctx, [-18, -18, 18, -20, 16, 18, -16, 20], '#ff8c1a', OUT, 2.5); G.circ(ctx, 0, 0, 7, '#ffd23f'); break;
    }
  }
  class Litter extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.width = 420; this.n = 6; this.binned = 0; this.bx = x + 210; this.by = 450; this.lid = 0; this.canEarly = true;
      this.aquatic = P.def.mode === 'water' || P.def.mode === 'sub';
      this.cosmic = P.def.mode === 'space';
      const kinds = G.shuffle(LITTER.slice());
      for (let i = 0; i < this.n; i++) this.addDrag({ x: x + 60 + i * 62 + G.rnd(-10, 10), y: G.rnd(RT() + 40, RB() - 30), w: 44, h: 44, kind: kinds[i] });
    }
    onArrive() {
      if (this.cosmic) {
        this.P.prompt('SPACE JUNK', null, 'Oh dear' + G.commaName() + ', there\'s space junk floating around! Let\'s pop it into the recycling satellite!');
      } else if (this.aquatic) {
        this.P.prompt('CLEAN SEA', null, 'Oh dear' + G.commaName() + ', there\'s rubbish in the water! Let\'s pop it into the recycling net to keep the sea clean!');
      } else {
        this.P.prompt('BIN', null, 'Oh dear, there\'s rubbish on the way! Let\'s pop it all into the bin.');
      }
    }
    onDragMove(d) { this.near = G.dist(d.x, d.y, this.bx, this.by - 50) < 145; }
    onDrop(d, w) {
      this.near = false;
      if (G.dist(w.x, w.y, this.bx, this.by - 50) < 145) {
        this.markEarly(this.bx, this.by - 100);
        d.locked = true; d.hidden = true; this.binned++; this.lid = 1;
        if (this.aquatic) G.audio.splash(); else G.audio.thump();
        G.audio.count(this.binned);
        this.P.say(NUMS[this.binned - 1] + '!');
        this.P.parts.burst(this.bx, this.by - 90, 8, { shape: 'star', colors: ['#ffd23f', '#7bd36a'], speed: 180, size: 8, g: 200 });
        if (this.binned >= this.n) {
          const msg = this.aquatic
            ? ('All clean! The sea creatures say thank you' + G.commaName() + '!')
            : ('All clean and tidy! Thank you for helping' + G.commaName() + '!');
          setTimeout(() => { this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'CLEAN!', this.selfSolved ? 'star' : null, this.praiseText(msg)); G.audio.tada(); this.finish(this.selfSolved ? 20 : 15); }, 600);
        }
        return true;
      }
      return false;
    }
    update(dt) { super.update(dt); this.lid = Math.max(0, this.lid - dt * 2); }
    drawBack(ctx) {
      const x = this.bx, y = this.by;
      if (this.cosmic) {
        const bob = Math.sin(G.time * 2.4) * 5;
        ctx.save(); ctx.translate(x, y - 40 + bob);
        // Solar panels + glowing space recycling satellite!
        G.fillRR(ctx, -86, -18, 42, 36, 5, '#2f80ed', '#bfe6ff', 2);
        G.fillRR(ctx, 44, -18, 42, 36, 5, '#2f80ed', '#bfe6ff', 2);
        G.fillRR(ctx, -40, -36, 80, 72, 16, '#cfd8e3', OUT, 2.5);
        G.circ(ctx, 0, 0, 22, this.near || this.lid > 0 ? '#ffd23f' : '#7b5cd6');
        G.line(ctx, 0, -36, 0, -56, '#cfd8e3', 4); G.circ(ctx, 0, -58, 6, '#4cc93f');
        if (this.active && !this.done) G.txt(ctx, this.binned + '/' + this.n, 0, -78, 26, '#fff', { stroke: OUT });
        ctx.restore();
        return;
      }
      if (this.aquatic) {
        const bob = Math.sin(G.time * 2.5) * 4;
        ctx.save(); ctx.translate(x, y + bob);
        G.ell(ctx, 0, 0, 50, 14, '#ff8c1a', OUT, 2.5);
        G.poly(ctx, [-38, -82, 38, -82, 32, -2, -32, -2], '#2ec4b6', OUT, 2.5);
        for (let k = -24; k <= 24; k += 16) G.line(ctx, k, -78, k * 0.85, -6, 'rgba(255,255,255,0.45)', 2);
        G.ell(ctx, 0, -82, 40, 10, this.near || this.lid > 0 ? '#ffd23f' : '#1b9e77', OUT, 2.5);
        ctx.save(); ctx.translate(0, -44);
        for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); G.poly(ctx, [-4, -14, 8, -14, 2, -6], '#fff'); }
        ctx.restore();
        if (this.active && !this.done) G.txt(ctx, this.binned + '/' + this.n, 68, -64, 28, '#fff', { stroke: OUT });
        ctx.restore();
        return;
      }
      G.shadow(ctx, x, y + 2, 40, 9);
      G.poly(ctx, [x - 34, y - 96, x + 34, y - 96, x + 28, y, x - 28, y], '#2fb34a', OUT, 3);
      G.circ(ctx, x - 22, y, 8, '#333'); G.circ(ctx, x + 22, y, 8, '#333');
      const open = this.near || this.lid > 0 ? -0.9 : 0;
      ctx.save(); ctx.translate(x - 38, y - 96); ctx.rotate(open);
      G.fillRR(ctx, 0, -10, 76, 12, 4, '#25913c', OUT, 3); ctx.restore();
      ctx.save(); ctx.translate(x, y - 50);
      for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); G.poly(ctx, [-4, -16, 8, -16, 2, -8], '#fff'); }
      ctx.restore();
      if (this.active && !this.done) G.txt(ctx, this.binned + '/' + this.n, x + 64, y - 70, 28, '#fff', { stroke: OUT });
    }
    drawFront(ctx) {
      for (const d of this.drags) {
        if (d.hidden) continue;
        const bob = this.aquatic && d.pid == null ? Math.sin(G.time * 3 + d.homeX) * 5 : 0;
        ctx.save(); ctx.translate(0, bob);
        lift(ctx, d, () => drawLitter(ctx, d.kind));
        ctx.restore();
      }
    }
    hint() { const d = this.firstFree(); return d ? { type: 'drag', from: d, to: { x: this.bx, y: this.by - 60 } } : null; }
  }

  class Sheep extends Ev {
    constructor(P, x) {
      super(P, x);
      this.width = 440; this.n = 4; this.home = 0; this.gx = x + 240; this.gy = 432; this.canEarly = true;
      for (let i = 0; i < this.n; i++) {
        const d = this.addDrag({ x: x + 80 + i * 90, y: G.rnd(RT() + 60, RB() - 30), w: 70, h: 56, kind: 'sheep' });
        d.tx = d.x; d.ty = d.y; d.dir = Math.random() > 0.5 ? 1 : -1; d.wait = G.rnd(0, 2); d.walking = false; d.state = 'road';
      }
      this.grazers = [];
    }
    onArrive() { this.P.prompt('SHEEP', null, 'Oh look, lost sheep on the road! Help herd them home through the gate.'); G.audio.baa(); }
    onPick() { G.audio.baa(); }
    onDrop(d, w) {
      if (Math.abs(w.x - this.gx) < 150 && w.y < RT() + 90) {
        this.markEarly(this.gx, this.gy - 50);
        d.locked = true; d.state = 'going'; d.walking = true; this.home++;
        this.P.say(NUMS[this.home - 1] + '!'); G.audio.count(this.home);
        return true;
      }
      // dropped elsewhere on the road: stay there
      if (w.y > RT() && w.y < RB()) { d.homeX = d.x; d.homeY = G.clamp(d.y, RT() + 40, RB() - 20); d.y = d.homeY; d.tx = d.x; d.ty = d.y; return true; }
      return false;
    }
    update(dt) {
      super.update(dt);
      for (const d of this.drags) {
        if (d.pid != null || d.returning) continue;
        if (d.state === 'road' && Math.abs(this.P.car.x - (this.x + 220)) < 950) {
          d.wait -= dt;
          if (d.wait <= 0 && !d.walking) { d.tx = G.clamp(d.x + G.rnd(-60, 60), this.x + 40, this.x + this.width - 20); d.ty = G.clamp(d.y + G.rnd(-40, 40), RT() + 50, RB() - 25); d.walking = true; }
          if (d.walking) {
            const dx = d.tx - d.x, dy = d.ty - d.y, l = Math.hypot(dx, dy);
            if (l < 3) { d.walking = false; d.wait = G.rnd(1, 3); } else { d.x += (dx / l) * 35 * dt; d.y += (dy / l) * 35 * dt; d.dir = dx >= 0 ? 1 : -1; }
          }
          d.homeX = d.x; d.homeY = d.y;
        } else if (d.state === 'going') {
          const tx = this.gx, ty = this.gy - 10;
          const dx = tx - d.x, dy = ty - d.y, l = Math.hypot(dx, dy);
          d.dir = dx >= 0 ? 1 : -1;
          if (l < 6) {
            d.state = 'home'; d.hidden = true; G.audio.baa();
            this.grazers.push({ x: this.gx + G.rnd(-140, 140), y: 404, dir: Math.random() > 0.5 ? 1 : -1 });
            this.P.parts.burst(this.gx, this.gy - 40, 10, { shape: 'heart', colors: ['#ff6fae'], speed: 160, size: 12, g: 100 });
            if (this.home >= this.n && this.drags.every((s) => s.state === 'home')) { this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : '4 SHEEP', this.selfSolved ? 'star' : null, this.praiseText('Four happy sheep, all safe in their field! Well done' + G.commaName() + '!')); G.audio.tada(); this.finish(this.selfSolved ? 20 : 15); }
          } else { d.x += (dx / l) * 160 * dt; d.y += (dy / l) * 160 * dt; }
        }
      }
    }
    drawBack(ctx) {
      // field fence with a gate opening
      const y = G.World.VERGE_TOP;
      for (const g of this.grazers) G.Art.animal(ctx, 'sheep', g.x, g.y, 0.55, G.time, g.dir, false);
      for (let x = this.x - 40; x < this.x + this.width + 40; x += 50) {
        if (Math.abs(x - this.gx) < 60) continue;
        G.fillRR(ctx, x - 4, y - 26, 8, 40, 2, '#a0703a', OUT, 1.5);
      }
      G.line(ctx, this.x - 40, y - 18, this.gx - 60, y - 18, '#a0703a', 5); G.line(ctx, this.gx + 60, y - 18, this.x + this.width + 40, y - 18, '#a0703a', 5);
      G.line(ctx, this.x - 40, y - 4, this.gx - 60, y - 4, '#a0703a', 5); G.line(ctx, this.gx + 60, y - 4, this.x + this.width + 40, y - 4, '#a0703a', 5);
      // open gate
      G.fillRR(ctx, this.gx - 66, y - 40, 12, 56, 3, '#8a5a2b', OUT, 2); G.fillRR(ctx, this.gx + 54, y - 40, 12, 56, 3, '#8a5a2b', OUT, 2);
      ctx.save(); ctx.translate(this.gx + 60, y - 30); ctx.scale(0.35, 1);
      for (let i = 0; i < 3; i++) G.line(ctx, 0, i * 14, 110, i * 14, '#d9a15b', 6);
      ctx.restore();
      if (this.active && !this.done) {
        const a = 0.5 + Math.sin(G.time * 5) * 0.3;
        G.ell(ctx, this.gx, this.gy, 56, 16, 'rgba(255,255,255,' + a + ')', '#fff', 3);
        G.txt(ctx, this.home + '/' + this.n, this.gx, y - 70, 28, '#fff', { stroke: OUT });
      }
    }
    drawFront(ctx) {
      for (const d of this.drags) {
        if (d.hidden) continue;
        const s = d.pid != null ? 1.2 : 1;
        G.Art.animal(ctx, 'sheep', d.x, d.y + 26, s, G.time + d.homeX, d.dir, d.walking || d.pid != null);
      }
    }
    hint() { const d = this.drags.find((s) => s.state === 'road'); return d ? { type: 'drag', from: d, to: { x: this.gx, y: this.gy } } : null; }
  }

  // ---------------- Road rules ----------------
  class Lights extends Ev {
    constructor(P, x, o) { super(P, x, o); this.state = 'green'; this.width = 60; this.stageT = 0; this.quietT = 0; this.triggered = false; }
    update(dt) {
      super.update(dt);
      const P = this.P;
      if (!this.triggered && !this.done && Math.abs(P.car.x - (this.x + 30)) < 680) { this.triggered = true; this.state = 'red'; }
      if (this.active) {
        this.stageT += dt;
        // Wait until the lady finishes her current line (plus a natural 0.45s breath) before changing lights
        if (!G.isSpeaking()) this.quietT += dt; else this.quietT = 0;
        if (this.state === 'red' && ((this.stageT > 2.6 && this.quietT > 0.45) || this.stageT > 6.5)) {
          this.state = 'amber'; this.stageT = 0; this.quietT = 0;
          this.P.prompt('AMBER', null, 'Amber light — get ready!');
        } else if (this.state === 'amber' && ((this.stageT > 2.4 && this.quietT > 0.45) || this.stageT > 6.5)) {
          this.state = 'green'; this.stageT = 0; this.quietT = 0;
          this.P.prompt('GO!', null, 'Green light — off we go!'); G.audio.ding(); this.finish(5);
        }
      }
    }
    onArrive() { this.stageT = 0; this.quietT = 0; this.P.prompt('STOP', null, 'Red light — let\'s stop and wait.'); }
    onDown(p, w) { return false; }
    tapCheck(w) {
      const lx = this.x + 30, top = 230;
      if (Math.abs(w.x - lx) < 50 && w.y > top && w.y < top + 150) {
        this.P.say(this.state === 'red' ? 'Red means stop' : this.state === 'amber' ? 'Amber means get ready' : 'Green means go');
        return true;
      }
      return false;
    }
    drawGround(ctx) {
      const sx = this.dir === -1 ? this.x + 64 : this.x - 8;
      ctx.fillStyle = '#fff'; ctx.fillRect(sx, RT() + 8, 10, RB() - RT() - 14);
    }
    drawBack(ctx) {
      const lx = this.x + 30, top = 230;
      G.fillRR(ctx, lx - 6, top + 140, 12, G.World.VERGE_TOP + 30 - (top + 140), 4, '#4a4f58', OUT, 2);
      G.fillRR(ctx, lx - 32, top, 64, 150, 14, '#2b2b38', '#111', 3);
      const on = (s) => this.state === s;
      G.circ(ctx, lx, top + 28, 20, on('red') ? '#ff3b3b' : '#5a2222');
      G.circ(ctx, lx, top + 75, 20, on('amber') ? '#ffb400' : '#5a4a18');
      G.circ(ctx, lx, top + 122, 20, on('green') ? '#33dd55' : '#1e4a26');
      const c = on('red') ? 'rgba(255,60,60,0.35)' : on('amber') ? 'rgba(255,180,0,0.35)' : 'rgba(50,220,90,0.35)';
      G.circ(ctx, lx, top + (on('red') ? 28 : on('amber') ? 75 : 122), 34, c);
    }
  }

  const CROSS_ANIMALS = {
    ducks:       { list: ['duck', 'duckling', 'duckling', 'duckling'], label: 'ducks', snd: () => G.audio.quack() },
    cows:        { list: ['cow', 'cow'], label: 'cows', snd: () => G.audio.moo() },
    penguins:    { list: ['penguin', 'penguin', 'penguin', 'penguin'], label: 'penguins', snd: () => G.audio.squeak() },
    crabs:       { list: ['crab', 'crab', 'crab', 'crab'], label: 'crabs', snd: () => G.audio.cluck() },
    dolphins:    { list: ['dolphin', 'dolphin', 'dolphin'], label: 'dolphins', snd: () => G.audio.dolphinSnd() },
    turtles:     { list: ['turtle', 'turtle', 'turtle', 'turtle'], label: 'sea turtles', snd: () => G.audio.bubble() },
    octopus:     { list: ['octopus', 'octopus', 'octopus'], label: 'octopuses', snd: () => G.audio.bubble() },
    fish:        { list: ['fish', 'fish', 'fish', 'fish'], label: 'little fish', snd: () => G.audio.bubble() },
    dinos:       { list: ['brachio', 'triceratops', 'stego', 'trex'], label: 'dinosaurs', snd: () => G.audio.roar() },
    safari:      { list: ['giraffe', 'elephant', 'zebra', 'lion'], label: 'safari animals', snd: () => G.audio.roar() },
    elephants:   { list: ['elephant', 'rhino', 'zebra'], label: 'safari animals', snd: () => G.audio.roar() },
    birds:       { list: ['bird', 'bird', 'bird', 'bird'], label: 'birds', snd: () => G.audio.chirp() },
    aliens:      { list: ['alien', 'alien', 'alien'], label: 'friendly aliens', snd: () => G.audio.alienSnd() }
  };
  class Crossing extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.animal = (o && o.animal) || 'ducks'; this.width = 140; this.crossed = 0;
      this.cfg = CROSS_ANIMALS[this.animal] || CROSS_ANIMALS.ducks;
      this.aquatic = P.def.mode === 'water' || P.def.mode === 'sub';
      this.aerial = P.def.mode === 'air' || P.def.mode === 'space';
      this.list = this.cfg.list.map((k, i) => ({ kind: k, x: x + 70 + (i % 2) * 20 - 10, y: 720 + i * (k === 'cow' || k === 'brachio' || k === 'elephant' ? 98 : 62), alpha: 1, counted: false }));
      this.speed = this.animal === 'cows' ? 55 : this.animal === 'dolphins' || this.animal === 'birds' ? 84 : 68;
    }
    onArrive() {
      const verb = this.aquatic ? 'swim across' : this.P.def.mode === 'air' ? 'fly across' : this.P.def.mode === 'space' ? 'float across' : 'cross';
      this.P.prompt('WAIT', null, 'Stop' + G.commaName() + '! Let\'s wait for the ' + this.cfg.label + ' to ' + verb + '.');
      this.sndT = 0;
    }
    update(dt) {
      super.update(dt);
      if (!this.active) return;
      this.sndT -= dt;
      if (this.sndT <= 0) { this.sndT = 1.6; this.cfg.snd(); }
      for (const a of this.list) {
        a.y -= this.speed * dt;
        if (a.y < RT() && !a.counted) { a.counted = true; this.crossed++; this.P.say(NUMS[this.crossed - 1] + '!'); G.audio.count(this.crossed); }
        if (a.y < G.World.VERGE_TOP + 20) a.alpha = Math.max(0, a.alpha - dt * 2);
      }
      if (this.list.every((a) => a.alpha <= 0)) { this.P.prompt('GO!', null, 'All across! Bye bye! Off we go!'); this.finish(10); }
    }
    tapCheck(w) {
      for (const a of this.list) if (a.alpha > 0 && G.dist(w.x, w.y, a.x, a.y - 25) < 52) { this.cfg.snd(); a.hop = 0.3; return true; }
      return false;
    }
    drawGround(ctx) {
      if (this.aquatic || this.aerial) {
        for (let y = RT() + 20; y < RB() - 16; y += 34) {
          G.circ(ctx, this.x + 30, y, 6, this.aerial ? 'rgba(255,230,120,0.65)' : 'rgba(255,255,255,0.45)');
          G.circ(ctx, this.x + 120, y, 6, this.aerial ? 'rgba(255,230,120,0.65)' : 'rgba(255,255,255,0.45)');
        }
        return;
      }
      for (let y = RT() + 14; y < RB() - 14; y += 30) G.fillRR(ctx, this.x + 20, y, 110, 16, 3, this.P.def.terrain === 'road' || this.animal === 'ducks' ? '#fff' : 'rgba(255,255,255,0.7)');
    }
    drawBack(ctx) {
      if (this.aerial) return;
      if (this.aquatic) {
        for (const px of [this.x + 14, this.x + 136]) {
          ctx.save(); ctx.translate(px, G.World.VERGE_TOP + 26); ctx.scale(0.85, 0.85); G.OBST.buoy.draw(ctx); ctx.restore();
        }
        return;
      }
      for (const px of [this.x + 14, this.x + 136]) {
        G.fillRR(ctx, px - 4, G.World.VERGE_TOP - 70, 8, 100, 3, '#333');
        G.circ(ctx, px, G.World.VERGE_TOP - 76, 11, Math.sin(G.time * 6) > 0 ? '#ffb400' : '#c98a00', OUT, 2);
      }
    }
    drawFront(ctx) {
      for (const a of this.list) {
        if (a.alpha <= 0 || a.y > 760) continue;
        ctx.globalAlpha = a.alpha;
        const hop = a.hop > 0 ? (a.hop -= 1 / 60, Math.sin(a.hop * 10) * 10) : 0;
        G.Art.animal(ctx, a.kind, a.x, a.y - Math.abs(hop), a.kind === 'cow' ? 0.9 : 1, G.time, 1, this.active);
        ctx.globalAlpha = 1;
      }
    }
  }

  class Tunnel extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.len = 1100; this.width = this.len; this.blockX = x - 10; this.rBlockX = x + this.len + 10; this.isTunnel = true;
      this.undersea = P.def.mode === 'sub';
    }
    zone() { return [this.blockX - 400, this.x + this.len + 400]; }
    onArrive() {
      if (this.P.car.lights) {
        this.selfSolved = true;
        G.audio.tada();
        const who = G.childName();
        this.P.prompt('SUPER CLEVER!', 'lightbulb', 'Wow' + (who ? ', ' + who : '') + '! You turned your lights on all by yourself! Super clever!');
        this.finish(10);
        return;
      }
      if (this.undersea) {
        this.P.prompt('DARK CAVE!', 'lightbulb', 'Ooh, it\'s dark down in the deep sea cave' + G.commaName() + '! Tap the lightbulb to switch your submarine searchlight on.');
      } else {
        this.P.prompt('DARK!', 'lightbulb', 'Ooh, it\'s dark inside the tunnel' + G.commaName() + '! Tap the lightbulb to switch your lights on.');
      }
      this.P.lightsNeeded = true;
    }
    update(dt) {
      super.update(dt);
      if (this.active && this.P.car.lights) { this.P.lightsNeeded = false; this.P.prompt('LIGHTS ON!', 'lightbulb', 'Lights on! Now we can see where we\'re going!'); this.finish(5); }
      const outNow = this.dir === -1 ? (this.P.car.x < this.x - 60) : (this.P.car.x > this.x + this.len + 60);
      if (this.done && !this.exited && outNow) {
        this.exited = true; this.P.car.lights = false; this.P.prompt('LIGHTS OFF', 'lightbulb', 'Out of the ' + (this.undersea ? 'cave' : 'tunnel') + '! Lights off.'); G.audio.click();
      }
    }
    drawBack(ctx) {
      const x0 = this.x, x1 = this.x + this.len;
      const rockCol = this.undersea ? '#10395c' : '#6b6f78';
      const spotCol = this.undersea ? '#0c2c47' : '#5d616a';
      const archCol = this.undersea ? '#1a527c' : '#8d96a3';
      ctx.fillStyle = rockCol; ctx.fillRect(x0, 120, x1 - x0, RT() - 120);
      for (let x = x0; x < x1; x += 70) for (let y = 140; y < RT() - 20; y += 60) G.ell(ctx, x + G.hash(x + y) * 30 + 20, y + G.hash(y * 3 + x) * 20, 22, 14, spotCol);
      for (let x = x0 + 80; x < x1 - 40; x += 160) {
        if (this.undersea) G.circ(ctx, x, 255, 9, '#6cf2ff');
        else { G.fillRR(ctx, x - 20, 250, 40, 10, 4, '#333'); G.ell(ctx, x, 262, 16, 6, '#ffe98a'); }
      }
      for (const px of [x0, x1]) {
        G.fillRR(ctx, px - 40, 110, 80, RT() - 100, 6, archCol, OUT, 3);
        for (let y = 130; y < RT(); y += 34) G.line(ctx, px - 40, y, px + 40, y, 'rgba(0,0,0,0.2)', 2);
      }
      ctx.fillStyle = this.undersea ? '#16689b' : G.World.bg.vergeTop;
      ctx.beginPath(); ctx.moveTo(x0 - 40, 112);
      for (let x = x0 - 40; x <= x1 + 40; x += 40) ctx.lineTo(x, 112 - Math.sin((x - x0) / 120) * 16 - 18);
      ctx.lineTo(x1 + 40, 120); ctx.lineTo(x0 - 40, 120); ctx.closePath(); ctx.fill();
      G.txt(ctx, this.undersea ? 'DEEP CAVE' : 'TUNNEL', this.dir === -1 ? x1 : x0, 160, 20, '#fff', { stroke: OUT });
    }
    drawGround(ctx) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(this.x, RT(), this.len, RB() - RT());
    }
    drawFrontFg(ctx) {
      const rockCol = this.undersea ? '#10395c' : '#6b6f78';
      const archCol = this.undersea ? '#1a527c' : '#8d96a3';
      ctx.fillStyle = rockCol; ctx.fillRect(this.x, RB(), this.len, G.H - RB());
      for (const px of [this.x, this.x + this.len]) G.fillRR(ctx, px - 40, RB() - 4, 80, G.H - RB() + 10, 6, archCol, OUT, 3);
    }
    hint() { return this.active ? { type: 'tap', screen: true, at: this.P.lightsBtnPos() } : null; }
  }

  class Fuel extends Ev {
    constructor(P, x, o) { super(P, x, o); this.width = 40; this.level = 0.12; this.filling = 0; }
    onArrive() {
      const P = this.P;
      this.px = P.car.x + P.geo.fuel.x * (P.car.facing || 1) - 10;
      this.noz = this.addDrag({ x: this.px + 44, y: 360, w: 40, h: 50, kind: 'nozzle' });
      P.fuelShow = true; P.fuelLevel = this.level;
      P.prompt('FUEL', 'fuel', 'Our fuel is getting low' + G.commaName() + '! Drag the fuel nozzle over to fill up.');
    }
    pumpX() { return this.px != null ? this.px : (this.dir === -1 ? this.x + 210 : this.x - 160); }
    onDrop(d, w) {
      const f = this.P.carPoint(this.P.geo.fuel.x, this.P.geo.fuel.y);
      if (G.dist(w.x, w.y, f.x, f.y) < 70) {
        d.locked = true; d.x = f.x + 10; d.y = f.y - 6; this.filling = 0.001;
        this.P.prompt('GLUG GLUG', 'fuel', 'Glug glug glug! Filling up!');
        return true;
      }
      return false;
    }
    update(dt) {
      super.update(dt);
      if (this.filling) {
        this.filling += dt;
        this.level = Math.min(1, 0.12 + this.filling * 0.28); this.P.fuelLevel = this.level;
        if (this.level < 1 && Math.floor(this.filling * 4) !== Math.floor((this.filling - dt) * 4)) G.audio.glug();
        if (this.level >= 1 && !this.done && (!G.isSpeaking() || this.filling > 5.5)) {
          this.noz.locked = false; this.noz.returning = true; this.noz.locked = true;
          this.P.prompt('FULL!', 'fuel', 'Full tank! Well done' + G.commaName() + ', fuel gives us the energy to go!'); G.audio.ding();
          setTimeout(() => { this.P.fuelShow = false; }, 1500);
          this.finish(10);
        }
      }
    }
    drawBack(ctx) {
      const x = this.pumpX(), y = G.World.VERGE_TOP + 32;
      // canopy
      G.fillRR(ctx, x - 130, 150, 260, 30, 6, '#e63946', OUT, 3);
      G.txt(ctx, 'FUEL', x, 166, 22, '#fff');
      G.fillRR(ctx, x - 118, 180, 12, y - 180, 3, '#ccc', OUT, 2); G.fillRR(ctx, x + 106, 180, 12, y - 180, 3, '#ccc', OUT, 2);
      // pump
      G.fillRR(ctx, x - 30, y - 140, 60, 140, 10, '#2fb34a', OUT, 3);
      G.fillRR(ctx, x - 20, y - 126, 40, 30, 5, '#fff', OUT, 2);
      G.txt(ctx, Math.round((this.level || 0) * 99) + '', x, y - 111, 18, '#2b2b38');
      G.fillRR(ctx, x + 30, y - 100, 16, 40, 4, '#1e7a33', OUT, 2);
    }
    drawFront(ctx) {
      if (!this.noz) return;
      const x = this.pumpX(), y = G.World.VERGE_TOP + 32;
      const d = this.noz;
      // hose
      ctx.beginPath(); ctx.moveTo(x + 38, y - 70);
      ctx.bezierCurveTo(x + 80, y + 40, d.x - 20, d.y + 80, d.x, d.y + 10);
      ctx.strokeStyle = G.EDGE; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#333'; ctx.lineWidth = 6; ctx.stroke();
      lift(ctx, d, () => {
        G.fillRR(ctx, -16, -26, 32, 50, 9, '#34373e');
        G.fillRR(ctx, -10, -4, 14, 18, 5, '#ffd23f');
        G.fillRR(ctx, -44, -26, 34, 12, 5, '#9aa3ae');
      });
      if (!this.filling && this.active) {
        const f = this.P.carPoint(this.P.geo.fuel.x, this.P.geo.fuel.y);
        G.circ(ctx, f.x, f.y, 16 + Math.sin(G.time * 6) * 4, null, '#ffd23f', 4);
      }
    }
    hint() { if (this.filling || !this.noz) return null; return { type: 'drag', from: this.noz, to: this.P.carPoint(this.P.geo.fuel.x, this.P.geo.fuel.y) }; }
  }

  class Wash extends Ev {
    constructor(P, x, o) { super(P, x, o); this.width = 60; this.rubT = 0; }
    onArrive() {
      const P = this.P;
      if (!P.car.dirtSpots || P.car.dirtSpots.filter((d) => d.a > 0.05).length < 6) P.car.dirtSpots = G.makeDirtSpots(P.geo, 12);
      P.prompt('SCRUB!', null, 'Look how muddy we got' + G.commaName() + '! Rub all over to wash it clean!');
      this.wx = P.car.x;
    }
    onDown(p, w) { if (this.P.carHitWorld(w.x, w.y, 40)) { this.pid = p.id; this.rub(w); return true; } return false; }
    onMove(p, w) { if (this.pid === p.id) { this.rub(w); return true; } return false; }
    onUp(p) { if (this.pid === p.id) { this.pid = null; return true; } return false; }
    rub(w) {
      const P = this.P, car = P.car;
      const lx = (w.x - car.x) * (car.facing || 1), ly = w.y - (car.y + G.World.elevAt(car.x));
      let any = false;
      for (const d of car.dirtSpots) if (d.a > 0 && G.dist(lx, ly, d.x, d.y) < d.r + 34) { d.a = Math.max(0, d.a - 0.09); any = true; }
      if (Math.random() < 0.5) P.parts.add({ x: w.x + G.rnd(-14, 14), y: w.y + G.rnd(-14, 14), vx: G.rnd(-40, 40), vy: G.rnd(-80, -20), g: -20, life: 1.2, size: G.rnd(6, 14), shape: 'bubble' });
      if (any && this.t - this.rubT > 0.12) { this.rubT = this.t; G.audio.scrub(); }
      if (car.dirtSpots.every((d) => d.a <= 0.05) && !this.rinsing) {
        this.rinsing = true; G.audio.splash();
        for (let i = 0; i < 40; i++) P.parts.add({ x: car.x + G.rnd(P.geo.back, P.geo.front), y: car.y - 140, vx: G.rnd(-20, 20), vy: G.rnd(100, 300), g: 500, life: 0.8, size: 4, color: '#8fd3ff' });
        setTimeout(() => {
          P.parts.burst(car.x, car.y - 60, 24, { shape: 'star', colors: ['#fff', '#ffd23f', '#8fd3ff'], speed: 300, g: 100, size: 10 });
          P.prompt('SPARKLY!', null, 'Sparkly clean! Well done' + G.commaName() + '!'); G.audio.tada(); car.dirtSpots = []; this.finish(15);
        }, 800);
      }
    }
    drawBack(ctx) {
      const x0 = this.dir === -1 ? this.x + 20 : this.x - 300, x1 = x0 + 340;
      G.fillRR(ctx, x0, 190, x1 - x0, G.World.VERGE_TOP + 20 - 190, 8, '#bfe3ff', OUT, 3);
      for (let x = x0 + 20; x < x1; x += 40) for (let y = 210; y < G.World.VERGE_TOP; y += 40) G.fillRR(ctx, x, y, 34, 34, 4, '#d8efff');
      G.fillRR(ctx, x0 + 60, 150, x1 - x0 - 120, 50, 12, '#2f80ed', OUT, 3);
      G.txt(ctx, 'CAR WASH', (x0 + x1) / 2, 176, 28, '#fff');
      for (let i = 0; i < 5; i++) G.circ(ctx, x0 + 40 + i * 60, 150 + Math.sin(G.time * 3 + i) * 8, 10, 'rgba(255,255,255,0.8)', '#8fd3ff', 2);
    }
    hint() { if (!this.active || this.rinsing) return null; const d = this.P.car.dirtSpots.find((s) => s.a > 0.05); if (!d) return null; const a = this.P.carPoint(d.x - 40, d.y), b = this.P.carPoint(d.x + 40, d.y); return { type: 'drag', from: a, to: b, rub: true }; }
  }

  class Flat extends Ev {
    constructor(P, x, o) { super(P, x, o); this.width = 60; this.nails = true; }
    onArrive() {
      const P = this.P;
      G.audio.bang(); P.car.flat = true; P.shake = 0.4;
      P.parts.burst(P.carPoint(P.geo.wheels[P.geo.wheels.length - 1].x, -10).x, P.car.y - 10, 16, { colors: ['#ddd', '#fff'], speed: 260, size: 8 });
      P.prompt('FLAT TYRE!', 'tyre', 'Oh no' + G.commaName() + ', we\'ve got a flat tyre! Drag the spare wheel over to fix it.');
      this.spare = this.addDrag({ x: P.car.x + (P.geo.front + 90) * (P.car.facing || 1), y: 665, w: 60, h: 60, kind: 'spare' });
    }
    wheelPos() { const g = this.P.geo, w = g.wheels[g.wheels.length - 1]; return this.P.carPoint(w.x, -w.r); }
    onDrop(d, w) {
      const wp = this.wheelPos();
      if (G.dist(w.x, w.y, wp.x, wp.y) < 90) {
        d.hidden = true; d.locked = true; G.audio.wrench(); this.nails = false;
        setTimeout(() => {
          this.P.car.flat = false; G.audio.ding();
          this.P.parts.burst(wp.x, wp.y, 14, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 220, size: 9, g: 200 });
          this.P.prompt('FIXED!', 'wrench', 'All fixed! Well done' + G.commaName() + ', the new wheel is on!'); this.finish(15);
        }, 700);
        return true;
      }
      return false;
    }
    drawGround(ctx) {
      if (!this.nails) return;
      const nx = this.dir === -1 ? this.x + 70 : this.x - 30;
      for (let y = RT() + 20; y < RB() - 10; y += 26) for (let k = 0; k < 3; k++) {
        const x = nx + k * 12 + (y % 3) * 3;
        G.line(ctx, x, y, x + 3, y - 10, '#9aa3ae', 3); G.ell(ctx, x + 3, y - 10, 4, 2, '#c5ccd6');
      }
    }
    drawFront(ctx) {
      if (this.spare && !this.spare.hidden) lift(ctx, this.spare, () => G.Art.wheel(ctx, 0, 0, 28, G.save.tyre, 0));
      if (this.active && this.spare && !this.spare.hidden) { const wp = this.wheelPos(); G.circ(ctx, wp.x, wp.y, 36 + Math.sin(G.time * 6) * 4, null, '#ffd23f', 4); }
    }
    hint() { return this.spare && !this.spare.hidden ? { type: 'drag', from: this.spare, to: this.wheelPos() } : null; }
  }

  // ---------------- Stunt Ramp & Jump (non-blocking!) ----------------
  class Ramp extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.blocks = false;
      this.big = !!(o && o.big);
      this.width = this.big ? 240 : 200;
      this.h = this.big ? 46 : 36;
      this.coolT = 0;
      this.water = P.def.mode === 'water';
      this.coins = [0, 1, 2].map((i) => ({
        x: x + (this.dir === 1 ? this.width + 70 + i * 78 : -70 - i * 78),
        yOff: -[95, 136, 102][i] - (this.big ? 22 : 0),
        taken: false
      }));
    }
    zone() { return [this.x - 380, this.x + this.width + 380]; }
    update(dt) {
      super.update(dt);
      if (this.coolT > 0) this.coolT -= dt;
      const car = this.P.car;
      const lipX = this.dir === 1 ? this.x + this.width - 12 : this.x + 12;
      if (this.coolT <= 0 && (car.airZ || 0) < 20 && car.v * this.dir > 65 && Math.abs(car.x - lipX) < 42) {
        this.coolT = 1.2;
        car.vz = (this.big ? 530 : 440) + Math.min(200, Math.abs(car.v) * 0.52);
        car.airZ = Math.max(car.airZ || 0, 10);
        car.v = this.dir * Math.max(Math.abs(car.v) * 1.12, 330);
        G.audio.jumpSnd();
        const ey = G.World.elevAt(lipX);
        this.P.parts.burst(lipX, car.y + ey - 10, 14, { shape: 'star', colors: ['#ffd23f', '#ff6fae', '#fff'], speed: 260, size: 9, g: 220 });
        if (!this.P.jumpSayT || G.time - this.P.jumpSayT > 4.5) {
          this.P.jumpSayT = G.time;
          const cheers = ['Wheee!', 'Big jump' + G.commaName() + '!', 'Up in the air!'];
          G.say(G.pick(cheers));
        }
      }
      const carWorldY = car.y + G.World.elevAt(car.x) - (car.airZ || 0) - 36;
      for (const c of this.coins) {
        if (c.taken) continue;
        const cy = 565 + G.World.elevAt(c.x) + c.yOff;
        if (G.dist(car.x, carWorldY, c.x, cy) < 88) {
          c.taken = true;
          G.audio.coin();
          this.P.parts.burst(c.x, cy, 8, { shape: 'star', colors: ['#ffd23f', '#fff'], speed: 180, size: 8, g: 120 });
          this.P.addCoins(3, c.x, cy);
        }
      }
    }
    tapCheck(w) {
      for (const c of this.coins) {
        if (c.taken) continue;
        const cy = 565 + G.World.elevAt(c.x) + c.yOff;
        if (G.dist(w.x, w.y, c.x, cy) < 42) {
          c.taken = true; G.audio.coin();
          this.P.addCoins(3, c.x, cy);
          return true;
        }
      }
      return false;
    }
    drawGround(ctx) {
      const x0 = this.dir === 1 ? this.x : this.x + this.width;
      const x1 = this.dir === 1 ? this.x + this.width : this.x;
      const ey0 = G.World.elevAt(x0), ey1 = G.World.elevAt(x1);
      const t = RT() + 22, b = RB() - 18;
      const mainCol = this.water ? '#ff8c1a' : (this.big ? '#ff4d6d' : '#ff8c1a');
      const sideCol = G.shade(mainCol, -0.2);
      G.poly(ctx, [
        x1, t + ey1 - this.h,
        x1, b + ey1 - this.h,
        x1, b + ey1,
        x1 - this.dir * 18, b + ey1
      ], '#7a4a22');
      G.poly(ctx, [
        x0, t + ey0,
        x1, t + ey1 - this.h,
        x1, b + ey1 - this.h,
        x0, b + ey0
      ], mainCol);
      // near side face: a clear wedge triangle so it reads as a ramp
      G.poly(ctx, [
        x0, b + ey0,
        x1, b + ey1 - this.h,
        x1, b + ey1
      ], sideCol);
      // white edge stripe along the lip
      G.line(ctx, x1, t + ey1 - this.h, x1, b + ey1 - this.h, '#ffffff', 5);
      for (let k = 0; k < 2; k++) {
        const f = 0.34 + k * 0.34;
        const cx = G.lerp(x0, x1, f);
        const cy = (t + b) / 2 + G.lerp(ey0, ey1 - this.h, f);
        G.poly(ctx, [
          cx - this.dir * 14, cy - 26,
          cx + this.dir * 14, cy,
          cx - this.dir * 14, cy + 26,
          cx - this.dir * 4, cy
        ], '#ffd23f');
      }
    }
    drawFront(ctx) {
      const bob = Math.sin(G.time * 4) * 5;
      for (const c of this.coins) {
        if (c.taken) continue;
        const cy = 565 + G.World.elevAt(c.x) + c.yOff + bob;
        G.Art.coin(ctx, c.x, cy, 20);
      }
    }
  }

  // ---------------- Locked Sunken Treasure Chest ----------------
  class Treasure extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.cx = x + 70; this.cy = 575; this.width = 140;
      this.info = { tool: 'key', word: 'TREASURE' };
      this.phase = 'wait'; this.open = 0; this.canEarly = true;
    }
    onArrive() {
      if (this.phase !== 'wait') return;
      this.P.prompt('TREASURE', 'key', 'Ooh, look' + G.commaName() + '! A sunken treasure chest! Drag the golden key over to unlock it!');
      if (!this.P.hasTool('key')) {
        setTimeout(() => this.P.collectTool('key', this.cx - 140 * (this.P.car.facing || 1), 300), 600);
      }
    }
    target() { return { x: this.cx, y: this.cy - 44 }; }
    toolDrop(tool, w) {
      if (this.done || this.phase !== 'wait') return false;
      if (Math.abs(w.x - this.cx) > 170 || w.y < 360 || w.y > 700) return false;
      if (tool !== 'key') { G.audio.boop(); this.P.prompt('KEY', 'key', 'Try the golden key!'); return false; }
      this.markEarly(this.cx, this.cy - 110);
      this.phase = 'open';
      G.audio.unlockSnd(); G.audio.bubble();
      this.P.parts.burst(this.cx, this.cy - 60, 26, { shape: 'star', colors: ['#ffd23f', '#fff6a0', '#ff6fae', '#fff'], speed: 320, size: 11, g: 160 });
      for (let i = 0; i < 14; i++) {
        this.P.parts.add({ x: this.cx + G.rnd(-40, 40), y: this.cy - 50, vx: G.rnd(-40, 40), vy: G.rnd(-160, -60), g: -30, life: 1.5, size: G.rnd(6, 13), shape: 'bubble' });
      }
      this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'TREASURE!', 'star',
        this.praiseText('Treasure! Look at all that shiny gold' + G.commaName() + '!'));
      setTimeout(() => this.finish(this.selfSolved ? 25 : 20), 1100);
      return true;
    }
    update(dt) {
      super.update(dt);
      if (this.phase === 'open') this.open = Math.min(1, this.open + dt * 2.5);
    }
    drawFront(ctx) {
      const x = this.cx, y = this.cy;
      ctx.save(); ctx.translate(x, y);
      G.shadow(ctx, 0, 4, 58, 12);
      if (this.open > 0) {
        G.fillRR(ctx, -48, -82 - this.open * 18, 96, 26, 10, '#7a4a22', OUT, 2.5);
        for (let i = -34; i <= 34; i += 14) G.circ(ctx, i, -48, 11, '#ffd23f');
        G.circ(ctx, -12, -54, 7, '#fff7e6'); G.circ(ctx, 16, -54, 8, '#ff6fae');
      }
      G.fillRR(ctx, -50, -48, 100, 48, 8, '#9b6331', OUT, 2.5);
      G.fillRR(ctx, -50, -48, 12, 48, 4, '#ffd23f');
      G.fillRR(ctx, 38, -48, 12, 48, 4, '#ffd23f');
      if (this.open === 0) {
        G.fillRR(ctx, -52, -74, 104, 28, 12, '#a96e38', OUT, 2.5);
        G.fillRR(ctx, -52, -74, 12, 28, 4, '#ffd23f');
        G.fillRR(ctx, 40, -74, 12, 28, 4, '#ffd23f');
        G.Art.icon(ctx, 'lock', 0, -46, 52);
      }
      ctx.restore();
    }
    hint() {
      if (this.phase !== 'wait') return null;
      const slot = this.P.toolSlotWorld('key');
      return slot ? { type: 'drag', from: slot, to: this.target() } : null;
    }
  }

  // ---------------- Halfway Turnaround Landmark ----------------
  class Turnaround extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.width = 110;
      this.turning = 0;
      this.switched = false;
    }
    zone() { return [this.x - 500, this.x + 500]; }
    onArrive() {
      if (this.turning) return;
      this.turning = 0.001;
      G.audio.tada();
      this.P.prompt('TURN AROUND!', null, 'Halfway there' + G.commaName() + '! Time to turn around and head back the other way!');
    }
    update(dt) {
      super.update(dt);
      if (this.turning > 0 && !this.done) {
        this.turning += dt;
        const p = Math.min(1, this.turning / 0.86);
        const c = Math.cos(p * Math.PI);
        if (p >= 0.5 && !this.switched) {
          this.switched = true;
          this.P.startReturnLeg();
        }
        this.P.car.flipScale = Math.max(0.08, Math.abs(c));
        this.P.car.bounce = -Math.sin(p * Math.PI) * 18;
        if (p >= 1) {
          this.P.car.flipScale = 1;
          this.P.parts.burst(this.P.car.x, this.P.car.y - 60, 20, { shape: 'star', colors: ['#ffd23f', '#ff6fae', '#4cc93f', '#fff'], speed: 280, size: 10, g: 180 });
          this.P.goHint = 4.5;
          this.finish(10);
        }
      }
    }
    drawGround(ctx) {
      const cx = this.x + 30, cy = (RT() + RB()) / 2;
      G.ell(ctx, cx, cy, 68, 36, 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0.65)', 4);
    }
    drawBack(ctx) {
      const x = this.x + 30, y = G.World.VERGE_TOP + 18;
      G.fillRR(ctx, x - 7, 215, 14, y - 215, 4, '#8a5a2b');
      G.fillRR(ctx, x - 92, 165, 184, 58, 22, '#ff8c1a', '#fff', 4);
      G.txt(ctx, 'HALFWAY!', x, 195, 26, '#ffffff');
      G.circ(ctx, x, 118, 38, '#4cc93f', '#ffffff', 4);
      ctx.save(); ctx.translate(x, 120);
      ctx.beginPath(); ctx.arc(2, -2, 14, -Math.PI * 0.5, Math.PI * 0.5, false);
      ctx.lineTo(-10, 12);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
      G.poly(ctx, [-20, 12, -6, 3, -6, 21], '#fff');
      ctx.restore();
    }
  }

  // ---------------- Drop Friend Off on Return Trip ----------------
  class DropFriend extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.width = 140;
      this.rBlockX = x + 95;
      this.canEarly = true;
      const fr = P.car.passengers[0] || P.car.followers[0] || { name: G.friendName(0), look: G.friendLook(0) };
      this.name = fr.name;
      this.look = fr.look;
      this.hx = x + 70;
      this.hy = P.def.mode === 'water' ? 404 : 412;
      this.dropped = false;
      this.dragKid = null;
    }
    zone() { return [this.x - 450, this.x + 450]; }
    onArrive() {
      if (this.dropped) return;
      G.audio.ding();
      const place = this.P.def.mode === 'water' ? 'the dock' : this.P.def.mode === 'sub' ? 'the reef home' : 'home';
      this.P.prompt((this.name + '\'S HOME').toUpperCase(), null,
        'We are back at ' + place + ' for ' + this.name + G.commaName() + '! Drag ' + this.name + ' out of the ' + this.P.vehName() + ' to say bye-bye!');
    }
    completeDrop(wasEarly) {
      if (this.dropped) return;
      if (wasEarly) this.markEarly(this.hx, this.hy - 80);
      this.dropped = true;
      this.dragKid = null;
      this.P.removeFriend(this.name);
      G.audio.boing(); G.audio.tada();
      this.P.parts.burst(this.hx, this.hy - 40, 18, { shape: 'heart', colors: ['#ff6fae', '#e63946', '#ffd23f'], speed: 240, size: 13, g: 150 });
      this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : ('BYE ' + this.name.toUpperCase() + '!'), this.selfSolved ? 'star' : null,
        this.praiseText('Hooray! ' + this.name + ' is home safe and sound! Bye-bye ' + this.name + '!'));
      setTimeout(() => this.finish(this.selfSolved ? 20 : 15), 1100);
    }
    onDown(p, w) {
      if (this.dropped) return false;
      if (this.P.carHitWorld(w.x, w.y, 60)) {
        this.dragKid = { pid: p.id, x: w.x, y: w.y };
        G.audio.click();
        return true;
      }
      if (this.active && G.dist(w.x, w.y, this.hx, this.hy) < 80) {
        this.completeDrop(false);
        return true;
      }
      return false;
    }
    onMove(p, w) {
      if (this.dragKid && this.dragKid.pid === p.id) {
        this.dragKid.x = w.x; this.dragKid.y = w.y;
        return true;
      }
      return false;
    }
    onUp(p) {
      if (this.dragKid && this.dragKid.pid === p.id) {
        const d = this.dragKid;
        this.dragKid = null;
        if (G.dist(d.x, d.y, this.hx, this.hy) < 155 || (Math.abs(d.x - this.hx) < 150 && d.y < RT() + 55)) {
          this.completeDrop(!this.asked);
        } else {
          G.audio.boop();
        }
        return true;
      }
      return false;
    }
    dragging() { return !!this.dragKid || super.dragging(); }
    drawBack(ctx) {
      const x = this.hx, gy = G.World.VERGE_TOP + 10;
      if (this.P.def.mode === 'water') {
        G.fillRR(ctx, x - 52, gy - 88, 104, 88, 6, '#9bf6ff');
        G.poly(ctx, [x - 62, gy - 88, x, gy - 132, x + 62, gy - 88], '#e63946');
        G.fillRR(ctx, x - 16, gy - 50, 32, 50, 4, '#8a5a2b');
        G.fillRR(ctx, x - 44, 410, 88, 36, 6, '#c88a48');
      } else if (this.P.def.mode === 'sub') {
        G.circ(ctx, x, gy - 32, 52, '#ff9ec7');
        G.fillRR(ctx, x - 52, gy - 32, 104, 36, 8, '#ff9ec7');
        G.circ(ctx, x - 24, gy - 44, 12, '#fff6b0');
        G.circ(ctx, x + 24, gy - 44, 12, '#fff6b0');
        G.fillRR(ctx, x - 15, gy - 38, 30, 42, 14, '#7b5cd6');
      } else {
        G.fillRR(ctx, x + 24, gy - 142, 18, 40, 3, '#c4532f');
        G.fillRR(ctx, x - 58, gy - 96, 116, 96, 6, '#fff1c9');
        G.poly(ctx, [x - 70, gy - 96, x, gy - 148, x + 70, gy - 96], '#e63946');
        G.fillRR(ctx, x - 16, gy - 54, 32, 54, 5, '#4cc93f');
        G.circ(ctx, x + 9, gy - 26, 3, '#ffd23f');
        G.fillRR(ctx, x - 46, gy - 72, 22, 22, 4, '#bfe6ff');
        G.fillRR(ctx, x + 24, gy - 72, 22, 22, 4, '#bfe6ff');
      }
      G.fillRR(ctx, x - 72, gy - 178, 144, 34, 14, '#ffffff', '#ffb400', 3);
      G.txt(ctx, this.name + '\'s Home', x, gy - 160, 19, '#5a3fa0');
      if (!this.dropped) {
        const pul = 1 + Math.sin(G.time * 6) * 0.1;
        G.ell(ctx, x, this.hy + 32, 44 * pul, 14 * pul, 'rgba(255,210,63,0.45)', '#ffd23f', 3);
      } else {
        G.Art.kid(ctx, x, this.hy + 34, 1.05, this.look, 'wave');
        if (this.P.def.mode === 'sub') G.circ(ctx, x, this.hy - 48, 25, 'rgba(185,245,255,0.34)', '#bfefff', 2.5);
        G.fillRR(ctx, x + 28, this.hy - 64, 68, 34, 14, '#fffbe0', OUT, 2);
        G.txt(ctx, 'Bye!', x + 62, this.hy - 46, 20, '#e63946');
      }
    }
    drawFront(ctx) {
      if (this.dragKid) {
        G.Art.kid(ctx, this.dragKid.x, this.dragKid.y + 42, 1.15, this.look, 'reach');
        if (this.P.def.mode === 'sub') G.circ(ctx, this.dragKid.x, this.dragKid.y - 44, 27, 'rgba(185,245,255,0.34)', '#bfefff', 2.5);
      }
    }
    hint() {
      if (this.dropped) return null;
      return { type: 'drag', from: this.P.carPoint(0, -45), to: { x: this.hx, y: this.hy + 10 } };
    }
  }

  class Finish extends Ev {
    constructor(P, x, o) { super(P, x, o); this.width = 80; this.rBlockX = x + 24; }
    zone() { return [this.x - 500, this.x + 600]; }
    onArrive() { this.P.finishLevel(); }
    drawBack(ctx) {
      const x = this.x, top = 200;
      G.fillRR(ctx, x - 6, top, 12, G.World.VERGE_TOP + 30 - top, 4, '#ddd', OUT, 2);
      const w = 180, h = 54;
      ctx.save(); ctx.translate(this.dir === -1 ? x - w - 6 : x + 6, top);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#222' : '#fff'; ctx.fillRect(i * (w / 9), j * (h / 3) + Math.sin(G.time * 4 + i * 0.6) * 4, w / 9 + 0.5, h / 3 + 0.5); }
      ctx.restore();
      const cols = ['#e63946', '#ffd23f', '#2f80ed', '#2fb34a', '#ff6fae'];
      for (let i = 0; i < 5; i++) {
        const bx = x - 50 + i * 22, by = top - 30 + Math.sin(G.time * 2 + i) * 6;
        G.line(ctx, bx, by + 18, x, top + 10, '#555', 1.5);
        G.ell(ctx, bx, by, 14, 18, cols[i], OUT, 2);
      }
    }
    drawGround(ctx) {
      for (let y = RT() + 6; y < RB() - 6; y += 18) for (let k = 0; k < 2; k++) { ctx.fillStyle = ((y / 18 | 0) + k) % 2 ? '#222' : '#fff'; ctx.fillRect(this.x - 18 + k * 18, y, 18, 18); }
    }
  }

  // ---------------- Rainbow / Star Boost Ring (Sky & Space!) ----------------
  class BoostRing extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.blocks = false;
      this.width = 90;
      this.ry = G.rnd(G.LANE_MIN + 24, G.LANE_MAX - 24);
      this.space = P.def.mode === 'space';
      this.hit = false;
    }
    zone() { return [this.x - 240, this.x + 240]; }
    update(dt) {
      super.update(dt);
      const car = this.P.car;
      if (!this.hit && Math.abs(car.x - this.x) < 58 && Math.abs((car.y - 36) - (this.ry - 36)) < 74) {
        this.hit = true;
        this.done = true;
        G.audio.ringSnd();
        car.v = (car.facing || 1) * Math.max(Math.abs(car.v) * 1.35, 420);
        this.P.parts.burst(this.x, this.ry - 36, 22, { shape: 'star', colors: ['#ff595e', '#ffd23f', '#4cc93f', '#56ccf2', '#ff6fae'], speed: 320, size: 10, g: 80 });
        this.P.addCoins(8, this.x, this.ry - 48);
        this.P.parts.add({ shape: 'text', text: this.space ? 'WARP!' : 'ZOOM!', x: this.x, y: this.ry - 90, vy: -60, g: 0, life: 1.2, size: 34, color: '#ffd23f', stroke: '#5a3fa0' });
        if (!this.P.jumpSayT || G.time - this.P.jumpSayT > 4.5) {
          this.P.jumpSayT = G.time;
          G.say(this.space ? 'Zoom! Super space flying!' : 'Wheee! Rainbow boost ring!');
        }
      }
    }
    drawBack(ctx) {
      const x = this.x, y = this.ry - 34;
      const cols = this.space ? ['#9b5de5', '#6cf4ff', '#ffd23f'] : ['#ff595e', '#ffd23f', '#4cc93f', '#2f80ed'];
      ctx.save(); ctx.translate(x, y);
      if (this.hit) ctx.globalAlpha = 0.3;
      cols.forEach((c, i) => G.ell(ctx, 0, 0, 22 - i * 3, 62 - i * 7, null, c, 5));
      if (!this.hit) G.Art.coin(ctx, 0, Math.sin(G.time * 5) * 5, 18);
      ctx.restore();
    }
  }

  // ---------------- Safari 4x4 Quicksand Winch Rescue ----------------
  class Winch extends Ev {
    constructor(P, x, o) {
      super(P, x, o);
      this.width = 250;
      this.canEarly = true;
      this.tx = this.dir === -1 ? x - 34 : x + this.width + 34;
      this.ty = G.World.VERGE_TOP + 12;
      this.hook = null;
      this.pulling = 0;
      this.hooked = false;
    }
    zone() { return [this.x - 420, this.x + this.width + 420]; }
    ensureHook() {
      if (this.hook) return;
      const fp = this.P.carPoint(this.P.geo.front + 14, -22);
      this.hook = this.addDrag({ x: fp.x, y: fp.y, w: 54, h: 54, kind: 'hook' });
    }
    onArrive() {
      this.ensureHook();
      G.audio.spin();
      this.P.prompt('WINCH!', null, 'Uh-oh' + G.commaName() + ', bubbling quicksand! Drag the silver winch hook onto the tree to pull us out!');
    }
    onDown(p, w) {
      if (!this.hook && !this.done && !this.hooked) this.ensureHook();
      return super.onDown(p, w);
    }
    onDrop(d, w) {
      if (this.hooked) return false;
      if (G.dist(w.x, w.y, this.tx, this.ty - 32) < 120) {
        this.markEarly(this.tx, this.ty - 70);
        this.hooked = true;
        d.locked = true; d.x = this.tx; d.y = this.ty - 24;
        this.pulling = 0.001;
        this.startCarX = this.P.car.x;
        this.targetCarX = this.dir === -1 ? (this.x - this.P.geo.front - 20) : (this.x + this.width + this.P.geo.front + 20);
        G.audio.snap(); G.audio.winchSnd();
        this.P.prompt('PULLING!', null, 'Pull, pull, pull! Right out of the quicksand!');
        return true;
      }
      return false;
    }
    update(dt) {
      super.update(dt);
      if (this.hook && !this.hooked && this.hook.pid == null && !this.hook.returning) {
        const fp = this.P.carPoint(this.P.geo.front + 14, -22);
        this.hook.x = fp.x; this.hook.y = fp.y; this.hook.homeX = fp.x; this.hook.homeY = fp.y;
      }
      if (this.pulling > 0 && !this.done) {
        this.pulling += dt;
        const e = G.easeInOut(Math.min(1, this.pulling / 1.15));
        this.P.car.x = G.lerp(this.startCarX, this.targetCarX, e);
        this.P.car.wheelA += 8 * dt;
        if (Math.random() < 0.4) {
          this.P.parts.add({ x: this.P.car.x, y: this.P.car.y - 6, vx: G.rnd(-80, 80), vy: G.rnd(-130, -40), g: 450, life: 0.5, size: G.rnd(5, 9), color: '#d9a441' });
        }
        if (e >= 1) {
          this.blocks = false;
          G.audio.tada();
          this.P.parts.burst(this.P.car.x, this.P.car.y - 60, 20, { shape: 'star', colors: ['#ffd23f', '#fff', '#4cc93f'], speed: 280, size: 10, g: 180 });
          this.P.prompt(this.selfSolved ? 'SUPER CLEVER!' : 'RESCUED!', this.selfSolved ? 'star' : null,
            this.praiseText('Great winching' + G.commaName() + '! Safe and clear!'));
          this.finish(this.selfSolved ? 20 : 15);
        }
      }
    }
    drawGround(ctx) {
      // Bubbling golden quicksand pit across the track
      G.fillRR(ctx, this.x, RT() + 6, this.width, RB() - RT() - 12, 26, '#d9a441');
      G.fillRR(ctx, this.x + 18, RT() + 24, this.width - 36, RB() - RT() - 48, 20, '#bd892c');
      for (let i = 0; i < 6; i++) {
        const bx = this.x + 36 + i * 36, by = RT() + 50 + (i % 3) * 52;
        const p = (G.time * 1.1 + i * 0.3) % 1;
        G.circ(ctx, bx, by - p * 8, 5 + p * 8, null, 'rgba(255,244,185,' + (0.75 * (1 - p)) + ')', 2.5);
      }
    }
    drawBack(ctx) {
      // Sturdy Acacia winch anchor tree!
      const x = this.tx, y = this.ty;
      G.fillRR(ctx, x - 11, y - 92, 22, 102, 5, '#7a4a22', OUT, 2);
      G.ell(ctx, x, y - 102, 62, 20, '#5c913b');
      if (this.active && !this.hooked) {
        const pul = 1 + Math.sin(G.time * 6) * 0.14;
        G.circ(ctx, x, y - 28, 24 * pul, 'rgba(255,210,63,0.35)', '#ffd23f', 4);
      }
    }
    drawFront(ctx) {
      if (!this.hook || this.done) return;
      const fp = this.P.carPoint(this.P.geo.front + 6, -20);
      G.line(ctx, fp.x, fp.y, this.hook.x, this.hook.y, '#4a4f58', 5);
      G.line(ctx, fp.x, fp.y, this.hook.x, this.hook.y, '#c5ccd6', 2.5);
      lift(ctx, this.hook, () => {
        G.circ(ctx, 0, 0, 18, '#cfd8e3', OUT, 3);
        G.circ(ctx, 0, 0, 8, '#ff8c1a');
      });
    }
    hint() {
      if (this.hooked || !this.hook) return null;
      return { type: 'drag', from: this.hook, to: { x: this.tx, y: this.ty - 28 } };
    }
  }

  G.EVENTS = {
    safety: Safety, friend: Friend, dropfriend: DropFriend, tool: Tool, block: Block,
    planks: Planks, raft: Raft, drawbridge: DrawBridge, tyres: TyreStack, litter: Litter, sheep: Sheep,
    lights: Lights, crossing: Crossing, tunnel: Tunnel, fuel: Fuel, wash: Wash, flat: Flat,
    ramp: Ramp, treasure: Treasure, turnaround: Turnaround, finish: Finish, ring: BoostRing, winch: Winch
  };
})();
