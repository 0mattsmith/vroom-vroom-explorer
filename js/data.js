/* Vroom Vroom Explorer - game data (vehicles, upgrades, scenes) and save system */
(function () {
  'use strict';

  G.VEHICLES = {
    car:       { id: 'car', kind: 'land', name: 'Car', price: 0, helmet: false, seats: 2, wheels: 4, speed: 1.0, color: '#e63946', pitch: 1.0, horn: 'beep',
                 fact: 'Car! It has four wheels and a cosy cabin.' },
    jeep:      { id: 'jeep', kind: 'land', name: 'Jeep', price: 60, helmet: false, seats: 3, wheels: 4, speed: 1.0, color: '#2fb34a', pitch: 0.85,
                 fact: 'Jeep! Strong and sturdy for bumpy off-road tracks.' },
    tractor:   { id: 'tractor', kind: 'land', name: 'Tractor', price: 100, helmet: false, seats: 3, wheels: 4, speed: 0.88, color: '#2fb34a', pitch: 0.65,
                 fact: 'Tractor! Huge wheels at the back and smaller wheels at the front.' },
    dirtbike:  { id: 'dirtbike', kind: 'land', name: 'Dirt Bike', price: 120, helmet: true, seats: 1, wheels: 2, speed: 1.22, color: '#ff8c1a', pitch: 1.45,
                 fact: 'Dirt bike! Fast on off-road tracks and loves jumping ramps. Always wear a helmet!' },
    roadbike:  { id: 'roadbike', kind: 'land', name: 'Road Bike', price: 120, helmet: true, seats: 1, wheels: 2, speed: 1.25, color: '#2f80ed', pitch: 1.35,
                 fact: 'Road bike! Two wheels and super speedy on smooth roads. Helmet on!' },
    quad:      { id: 'quad', kind: 'land', name: 'Quad', price: 150, helmet: true, seats: 1, wheels: 4, speed: 1.05, color: '#e63946', pitch: 1.25,
                 fact: 'Quad bike! Four chunky wheels and handlebars. Helmet on!' },
    atv:       { id: 'atv', kind: 'land', name: 'ATV', price: 200, helmet: true, seats: 1, wheels: 4, speed: 1.1, color: '#ffc914', pitch: 1.1,
                 fact: 'A T V! All-terrain vehicle — built to go almost anywhere! Helmet on!' },
    bmx:       { id: 'bmx', kind: 'land', name: 'BMX', price: 40, helmet: true, seats: 1, wheels: 2, speed: 1.2, color: '#17bebb', pitch: 1.55,
                 fact: 'B M X bike! Lightweight stunt bike with trick pegs for huge jumps. Helmet on!' },
    crawler:   { id: 'crawler', kind: 'land', name: 'Off-Road 4x4', price: 180, helmet: false, seats: 3, wheels: 4, speed: 1.06, color: '#ff8c1a', pitch: 0.78,
                 fact: 'Four by four crawler! High suspension, roof lights, and a front winch for climbing rocks and deep mud!' },
    monster:   { id: 'monster', kind: 'land', name: 'Monster Truck', price: 300, helmet: false, seats: 2, wheels: 4, speed: 1.08, color: '#8e44ad', pitch: 0.72,
                 fact: 'Monster truck! Giant bouncy wheels for climbing big hills and ramps!' },
    raft:      { id: 'raft', kind: 'water', name: 'Raft', price: 0, helmet: true, lifejacket: true, seats: 2, wheels: 0, speed: 0.92, color: '#ff8c1a', pitch: 0.85,
                 fact: 'Wooden raft! Logs float right on top of the water. Lifejacket on!' },
    rowboat:   { id: 'rowboat', kind: 'water', name: 'Rowing Boat', price: 50, helmet: true, lifejacket: true, seats: 2, wheels: 0, speed: 0.98, color: '#2f80ed', pitch: 0.9,
                 fact: 'Rowing boat! Pull the two wooden oars to row across the water!' },
    canoe:     { id: 'canoe', kind: 'water', name: 'Canoe', price: 80, helmet: true, lifejacket: true, seats: 2, wheels: 0, speed: 1.04, color: '#2fb34a', pitch: 0.95,
                 fact: 'Canoe! Dip your paddle in the water to glide along the river!' },
    kayak:     { id: 'kayak', kind: 'water', name: 'Kayak', price: 110, helmet: true, lifejacket: true, seats: 1, wheels: 0, speed: 1.1, color: '#ffc914', pitch: 1.0,
                 fact: 'Kayak! Its paddle has a blade on both ends so you can zip left and right!' },
    jetski:    { id: 'jetski', kind: 'water', name: 'Jet Ski', price: 160, helmet: true, lifejacket: true, seats: 1, wheels: 0, speed: 1.24, color: '#ff6fae', pitch: 1.35,
                 fact: 'Jet ski! An engine shoots a jet of water out the back to zoom across the waves!' },
    speedboat: { id: 'speedboat', kind: 'water', name: 'Speedboat', price: 230, helmet: true, lifejacket: true, seats: 2, wheels: 0, speed: 1.34, color: '#e63946', pitch: 1.2,
                 fact: 'Speedboat! A powerful outboard engine spins the propeller underneath!' },
    submarine: { id: 'submarine', kind: 'sub', name: 'Submarine', price: 0, helmet: false, seats: 2, wheels: 0, speed: 1.05, color: '#ffc914', pitch: 0.8,
                 fact: 'Submarine! It dives deep under the sea with a periscope and a spinning propeller!' },
    biplane:   { id: 'biplane', kind: 'air', name: 'Biplane', price: 0, helmet: true, seats: 2, wheels: 0, speed: 1.02, color: '#e63946', pitch: 1.15,
                 fact: 'Biplane! Two stacked wings and a spinning propeller at the front. Pilot helmet on!' },
    propplane: { id: 'propplane', kind: 'air', name: 'Prop Plane', price: 90, helmet: false, seats: 2, wheels: 0, speed: 1.14, color: '#2f80ed', pitch: 1.05,
                 fact: 'Propeller plane! Smooth single wings and a fast nose propeller to zoom through the clouds!' },
    helicopter:{ id: 'helicopter', kind: 'air', name: 'Helicopter', price: 150, helmet: false, seats: 2, wheels: 0, speed: 1.16, color: '#2fb34a', pitch: 0.9,
                 fact: 'Helicopter! Giant spinning rotor blades lift it straight up into the sky!' },
    jet:       { id: 'jet', kind: 'air', name: 'Supersonic Jet', price: 250, helmet: true, seats: 1, wheels: 0, speed: 1.38, color: '#ffd23f', pitch: 1.5,
                 fact: 'Supersonic jet! Swept wings and a roaring jet engine for super speedy flying!' },
    rocket:    { id: 'rocket', kind: 'space', name: 'Rocket Ship', price: 0, helmet: true, astronaut: true, seats: 2, wheels: 0, speed: 1.08, color: '#e63946', pitch: 0.95,
                 fact: 'Rocket ship! Blasts off into outer space with fiery boosters! Space helmet on!' },
    shuttle:   { id: 'shuttle', kind: 'space', name: 'Space Shuttle', price: 110, helmet: true, astronaut: true, seats: 2, wheels: 0, speed: 1.18, color: '#f2f2f2', pitch: 0.88,
                 fact: 'Space shuttle! Flies like a rocket in space and glides home like an aeroplane!' },
    ufo:       { id: 'ufo', kind: 'space', name: 'Alien UFO', price: 180, helmet: false, seats: 2, wheels: 0, speed: 1.24, color: '#2ec4b6', pitch: 1.3,
                 fact: 'Flying saucer U F O! Glowing rainbow lights zoom smoothly around the stars!' },
    starfighter:{ id: 'starfighter', kind: 'space', name: 'Star Cruiser', price: 280, helmet: true, astronaut: true, seats: 2, wheels: 0, speed: 1.36, color: '#8e44ad', pitch: 1.25,
                 fact: 'Star cruiser! Twin glowing star boosters for exploring the whole galaxy!' }
  };
  G.LAND_ORDER = ['car', 'jeep', 'tractor', 'bmx', 'dirtbike', 'roadbike', 'quad', 'atv', 'crawler', 'monster'];
  G.WATER_ORDER = ['raft', 'rowboat', 'canoe', 'kayak', 'jetski', 'speedboat', 'submarine'];
  G.AIR_ORDER = ['biplane', 'propplane', 'helicopter', 'jet', 'rocket', 'shuttle', 'ufo', 'starfighter'];
  G.VEHICLE_ORDER = G.LAND_ORDER.concat(G.WATER_ORDER, G.AIR_ORDER);

  G.COLOURS = [
    { id: 'red', name: 'Red', c: '#e63946', price: 0 },
    { id: 'blue', name: 'Blue', c: '#2f80ed', price: 0 },
    { id: 'green', name: 'Green', c: '#2fb34a', price: 0 },
    { id: 'yellow', name: 'Yellow', c: '#ffc914', price: 0 },
    { id: 'orange', name: 'Orange', c: '#ff8c1a', price: 0 },
    { id: 'purple', name: 'Purple', c: '#8e44ad', price: 15 },
    { id: 'pink', name: 'Pink', c: '#ff6fae', price: 15 },
    { id: 'white', name: 'White', c: '#f2f2f2', price: 15 },
    { id: 'black', name: 'Black', c: '#34373e', price: 15 }
  ];

  // Superhero-inspired visual skins (purely visual icon on vehicle, no character names needed)
  G.SKINS = [
    { id: '',       base: null,      price: 0, say: 'Plain paint!' },
    { id: 'web',    base: '#e0242c', price: 0, say: 'Awesome look!' },
    { id: 'smash',  base: '#49b635', price: 0, say: 'Super cool!' },
    { id: 'iron',   base: '#c81e28', price: 0, say: 'Awesome look!' },
    { id: 'shield', base: '#1c4fb8', price: 0, say: 'Super cool!' },
    { id: 'merc',   base: '#cc1f2a', price: 0, say: 'Awesome look!' },
    { id: 'puma',   base: '#20222b', price: 0, say: 'Super cool!' }
  ];
  G.SKIN_BY_ID = {};
  G.SKINS.forEach((sk) => { G.SKIN_BY_ID[sk.id] = sk; });

  G.TYRES = {
    road: { id: 'road', name: 'Road tyres', short: 'Road', price: 0, say: 'Road tyres! Smooth for the road.' },
    snow: { id: 'snow', name: 'Snow tyres', short: 'Snow', price: 25, say: 'Snow tyres! They grip the snow and ice.' },
    mud:  { id: 'mud', name: 'Mud tyres', short: 'Mud', price: 25, say: 'Mud tyres! Big chunky bumps grip the mud.' }
  };
  G.TYRE_ORDER = ['road', 'snow', 'mud'];
  G.SIZES = [
    { id: 0, name: 'Small', price: 0, mul: 1.0, say: 'Small tyres.' },
    { id: 1, name: 'Medium', price: 30, mul: 1.22, say: 'Medium tyres. A bit bigger!' },
    { id: 2, name: 'Big', price: 60, mul: 1.45, say: 'Big tyres! Great for off road.' }
  ];
  G.ENGINES = [
    { lvl: 1, name: 'Engine 1', price: 0, mul: 1.0 },
    { lvl: 2, name: 'Engine 2', price: 80, mul: 1.2 },
    { lvl: 3, name: 'Engine 3', price: 150, mul: 1.4 }
  ];
  G.HORNS = [
    { id: 'beep', name: 'Beep beep', price: 0 },
    { id: 'trumpet', name: 'Trumpet', price: 20 },
    { id: 'clown', name: 'Silly', price: 20 },
    { id: 'tune', name: 'Tune', price: 30 }
  ];

  // What each ground type needs
  G.TERRAIN = {
    road:      { name: 'Road', need: null },
    dirt:      { name: 'Dirt', need: null },
    snow:      { name: 'Snow', need: { type: 'snow' } },
    mud:       { name: 'Mud', need: { type: 'mud' } },
    deepmud:   { name: 'Deep mud', need: { type: 'mud', size: 2 } },
    sand:      { name: 'Sand', need: { size: 2 } },
    ford:      { name: 'Shallow river', need: null },
    rocks:     { name: 'Boulders', need: { size: 2 } },
    quicksand: { name: 'Quicksand', need: { type: 'mud', size: 2 } },
    water:     { name: 'Water', need: null },
    seabed:    { name: 'Ocean floor', need: null },
    sky:       { name: 'Sky', need: null },
    space:     { name: 'Outer space', need: null }
  };

  // Character customisation palettes (used for both Driver and all 6 Friends)
  G.SKIN_TONES = ['#ffe0c8', '#f4cfb0', '#e2ad84', '#c68a5e', '#8d5a3b', '#5e3a26'];
  G.HAIR_COLOURS = ['#f3c94c', '#e49b36', '#c84b28', '#9a6538', '#6b3e1f', '#342016', '#171210'];
  G.HAIR_STYLES = [
    { id: 'short', name: 'Short' },
    { id: 'spiky', name: 'Spiky' },
    { id: 'curly', name: 'Curly' },
    { id: 'buzz', name: 'Buzz' },
    { id: 'bob', name: 'Bob' },
    { id: 'long', name: 'Long' },
    { id: 'ponytail', name: 'Ponytail' },
    { id: 'bunches', name: 'Bunches' },
    { id: 'puffs', name: 'Puffs' }
  ];
  G.SHIRT_COLOURS = ['#e63946', '#2f80ed', '#2fb34a', '#ffc914', '#ff8c1a', '#8e44ad', '#ff6fae', '#17bebb', '#f2f2f2'];
  G.PANTS_COLOURS = ['#3d5a99', '#2d343e', '#7c5c3e', '#e63946', '#8e44ad', '#2fb34a'];
  G.OUTFIT_STYLES = [
    { id: 'jeans', name: 'Trousers' },
    { id: 'shorts', name: 'Shorts' },
    { id: 'dungarees', name: 'Dungarees' },
    { id: 'dress', name: 'Dress' }
  ];

  G.DEFAULT_FRIEND_LOOKS = [
    { skin: '#f4cfb0', hair: '#6b3e1f', style: 'short', shirt: '#2f80ed', pants: '#3d5a99', outfit: 'jeans', glasses: false },
    { skin: '#8d5a3b', hair: '#171210', style: 'bunches', shirt: '#ff6fae', pants: '#8e44ad', outfit: 'dress', glasses: false },
    { skin: '#ffe0c8', hair: '#f3c94c', style: 'spiky', shirt: '#2fb34a', pants: '#3d5a99', outfit: 'shorts', glasses: false },
    { skin: '#c68a5e', hair: '#342016', style: 'long', shirt: '#ffc914', pants: '#3d5a99', outfit: 'dungarees', glasses: false },
    { skin: '#ffe0c8', hair: '#c84b28', style: 'curly', shirt: '#8e44ad', pants: '#2d343e', outfit: 'jeans', glasses: true },
    { skin: '#5e3a26', hair: '#171210', style: 'puffs', shirt: '#ff8c1a', pants: '#3d5a99', outfit: 'shorts', glasses: false }
  ];
  G.DEFAULT_PLAYER_LOOK = { skin: '#f4cfb0', hair: '#6b3e1f', style: 'short', shirt: '#e63946', pants: '#3d5a99', outfit: 'jeans', glasses: false };
  G.FRIEND_LOOKS = G.DEFAULT_FRIEND_LOOKS.map((l) => Object.assign({}, l));
  G.DEFAULT_FRIENDS = ['Sam', 'Mia', 'Leo', 'Zoe', 'Max', 'Ava'];
  G.PLAYER_LOOK = Object.assign({}, G.DEFAULT_PLAYER_LOOK);

  // ---- Scenes (16 flowing levels in an endless Land -> Sea -> Sky -> Space loop!) ----
  G.SCENES = [
    { id: 'town', name: 'Town', bg: 'town', mode: 'land', terrain: 'road', reward: 45,
      obstacles: ['cone', 'stopSign', 'giveWay', 'speedSign', 'barrel', 'box'] },
    { id: 'farm', name: 'Farm', bg: 'farm', mode: 'land', terrain: 'road', reward: 50,
      obstacles: ['hay', 'pumpkin', 'churn', 'cone', 'box'] },
    { id: 'forest', name: 'Forest', bg: 'forest', mode: 'land', terrain: 'dirt', reward: 55,
      obstacles: ['mushroom', 'log', 'cone', 'crate', 'pinecone'] },
    { id: 'mud', name: 'Mud', bg: 'mud', mode: 'land', terrain: 'dirt', reward: 60,
      obstacles: ['barrel', 'cone', 'crate', 'tyre'] },
    { id: 'dirttrack', name: 'Dirt Track', bg: 'dirttrack', mode: 'land', prefVeh: 'dirtbike', speedMul: 1.24, terrain: 'dirt', reward: 65,
      obstacles: ['cone', 'tyre', 'barrel', 'log'] },
    { id: 'bmx', name: 'BMX Dunes', bg: 'bmx', mode: 'land', prefVeh: 'bmx', speedMul: 1.26, terrain: 'dirt', reward: 65,
      obstacles: ['cone', 'tyre', 'barrel', 'beachball'] },
    { id: 'monsterhills', name: 'Monster Hills', bg: 'monsterhills', mode: 'land', prefVeh: 'monster', speedMul: 1.14, terrain: 'dirt', reward: 70,
      obstacles: ['barrel', 'tyre', 'crate', 'cone'] },
    { id: 'snow', name: 'Snow', bg: 'snow', mode: 'land', terrain: 'road', reward: 65,
      obstacles: ['snowman', 'present', 'ice', 'cone'] },
    { id: 'jurassic', name: 'Jurassic', bg: 'jurassic', mode: 'land', prefVeh: 'crawler', anyOffroad: true, terrain: 'dirt', reward: 75,
      obstacles: ['dinoegg', 'fern', 'amber', 'log'] },
    { id: 'safari', name: 'Safari', bg: 'safari', mode: 'land', prefVeh: 'jeep', anyOffroad: true, terrain: 'dirt', reward: 75,
      obstacles: ['acacia', 'drum', 'crate', 'barrel'] },
    { id: 'site', name: 'Building Site', bg: 'site', mode: 'land', terrain: 'road', reward: 65,
      obstacles: ['cone', 'barrel', 'roadworks', 'bricks', 'crate'] },
    { id: 'beach', name: 'Beach', bg: 'beach', mode: 'land', terrain: 'road', reward: 65,
      obstacles: ['sandcastle', 'beachball', 'bucket', 'cone'] },
    { id: 'river', name: 'Boat Bay', bg: 'river', mode: 'water', terrain: 'water', reward: 70,
      obstacles: ['buoy', 'driftwood', 'rubberduck', 'lifering'] },
    { id: 'undersea', name: 'Under the Sea', bg: 'undersea', mode: 'sub', terrain: 'seabed', reward: 75,
      obstacles: ['coral', 'clam', 'seaweed'] },
    { id: 'sky', name: 'Sky Clouds', bg: 'sky', mode: 'air', terrain: 'sky', reward: 80,
      obstacles: ['cloud', 'balloon'] },
    { id: 'space', name: 'Outer Space', bg: 'space', mode: 'space', terrain: 'space', reward: 90,
      obstacles: ['asteroid', 'starorb'] }
  ];
  G.sceneById = (id) => G.SCENES.find((s) => s.id === id);

  function flatSteps(arr) {
    const out = [];
    for (const x of arr) {
      if (!x) continue;
      if (Array.isArray(x)) out.push(...x);
      else out.push(Object.assign({}, x));
    }
    return out;
  }
  function pickN(pool, n) {
    return G.shuffle(pool.slice()).slice(0, n);
  }

  // Randomized outbound event sequence ending at Halfway Turnaround!
  G.buildOutSeq = function (def) {
    let steps = [];
    switch (def.id) {
      case 'town': {
        const p = pickN([{ t: 'lights' }, { t: 'crossing', animal: 'ducks' }, { t: 'litter' }, { t: 'fuel' }, { t: 'flat' }], 3);
        steps = [p[0], { t: 'friend' }, p[1], p[2]];
        break;
      }
      case 'farm': {
        const p = pickN([{ t: 'sheep' }, [{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }], { t: 'planks' }, { t: 'crossing', animal: 'cows' }], 2);
        steps = [{ t: 'tool', tool: 'key' }, { t: 'terrain', terrain: 'dirt' }, { t: 'block', kind: 'gate' }, { t: 'friend' }, p[0], p[1]];
        break;
      }
      case 'forest': {
        const p = pickN([[{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }], { t: 'tunnel' }, { t: 'drawbridge' }], 2);
        steps = [[{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }], { t: 'friend' }, p[0], p[1]];
        break;
      }
      case 'mud': {
        const p = G.pick([{ t: 'tyres' }, { t: 'raft' }]);
        steps = [{ t: 'terrain', terrain: 'mud' }, p, { t: 'terrain', terrain: 'deepmud' }, { t: 'friend' }, { t: 'terrain', terrain: 'dirt' }, { t: 'wash' }];
        break;
      }
      case 'dirttrack': {
        const p = G.pick([{ t: 'tyres' }, { t: 'planks' }, [{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }]]);
        steps = [{ t: 'ramp' }, { t: 'ramp' }, { t: 'friend' }, p, { t: 'ramp', big: true }];
        break;
      }
      case 'bmx': {
        const p = G.pick([{ t: 'tyres' }, { t: 'litter' }, { t: 'planks' }]);
        steps = [{ t: 'ramp' }, { t: 'ramp', big: true }, { t: 'friend' }, p, { t: 'ramp', big: true }];
        break;
      }
      case 'monsterhills': {
        const p = G.pick([{ t: 'drawbridge' }, { t: 'tyres' }, [{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }]]);
        steps = [{ t: 'ramp', big: true }, [{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }], { t: 'friend' }, { t: 'ramp', big: true }, p];
        break;
      }
      case 'jurassic': {
        const p = G.pick([[{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }], [{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }]]);
        steps = [{ t: 'crossing', animal: 'dinos' }, { t: 'terrain', terrain: 'ford' }, { t: 'friend' }, { t: 'terrain', terrain: 'rocks' }, p, { t: 'terrain', terrain: 'dirt' }, { t: 'ramp' }];
        break;
      }
      case 'safari': {
        const p = G.pick([{ t: 'crossing', animal: 'elephants' }, { t: 'wash' }, { t: 'litter' }]);
        steps = [{ t: 'crossing', animal: 'safari' }, { t: 'terrain', terrain: 'ford' }, { t: 'friend' }, { t: 'terrain', terrain: 'sand' }, { t: 'winch' }, { t: 'terrain', terrain: 'rocks' }, p];
        break;
      }
      case 'sky': {
        steps = [{ t: 'ring' }, { t: 'crossing', animal: 'birds' }, { t: 'friend' }, { t: 'ring' }, { t: 'ring' }];
        break;
      }
      case 'space': {
        steps = [{ t: 'ring' }, { t: 'crossing', animal: 'aliens' }, { t: 'friend' }, { t: 'litter' }, { t: 'ring' }];
        break;
      }
      case 'snow': {
        const p = pickN([{ t: 'crossing', animal: 'penguins' }, { t: 'tunnel' }, { t: 'drawbridge' }], 2);
        steps = [{ t: 'friend' }, { t: 'terrain', terrain: 'snow' }, [{ t: 'tool', tool: 'shovel' }, { t: 'block', kind: 'snowpile' }], p[0], p[1]];
        break;
      }
      case 'site': {
        const p = pickN([{ t: 'tyres' }, [{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }], { t: 'flat' }, { t: 'lights' }], 2);
        const br = G.pick([{ t: 'planks' }, { t: 'drawbridge' }]);
        steps = [p[0], { t: 'friend' }, br, p[1]];
        break;
      }
      case 'beach': {
        const p = pickN([{ t: 'crossing', animal: 'crabs' }, { t: 'litter' }, [{ t: 'tool', tool: 'key' }, { t: 'treasure' }]], 2);
        steps = [{ t: 'terrain', terrain: 'sand' }, p[0], { t: 'friend' }, p[1], { t: 'raft' }];
        break;
      }
      case 'river': {
        const p = pickN([{ t: 'crossing', animal: 'dolphins' }, { t: 'crossing', animal: 'turtles' }, { t: 'ramp' }], 2);
        steps = [p[0], { t: 'friend' }, { t: 'litter' }, p[1]];
        break;
      }
      case 'undersea': {
        const an = G.pick(['octopus', 'fish', 'turtles']);
        steps = [{ t: 'crossing', animal: an }, [{ t: 'tool', tool: 'key' }, { t: 'treasure' }], { t: 'friend' }, { t: 'tunnel' }, { t: 'litter' }];
        break;
      }
    }
    steps.push({ t: 'turnaround' });
    return flatSteps(steps);
  };

  // Randomized return-trip event sequence (including dropping off your friend!)
  G.buildRetSeq = function (def, hasFriend) {
    let pool = [];
    switch (def.id) {
      case 'town':
        pool = pickN([{ t: 'lights' }, { t: 'crossing', animal: 'ducks' }, { t: 'litter' }, { t: 'wash' }], 2);
        break;
      case 'farm':
        pool = pickN([{ t: 'crossing', animal: 'cows' }, { t: 'sheep' }, [{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }]], 2);
        break;
      case 'forest':
        pool = [{ t: 'ramp' }, G.pick([[{ t: 'tool', tool: 'axe' }, { t: 'block', kind: 'tree' }], [{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }]])];
        break;
      case 'mud':
        pool = [{ t: 'ramp' }, G.pick([{ t: 'wash' }, { t: 'tyres' }, { t: 'litter' }])];
        break;
      case 'dirttrack':
        pool = [{ t: 'ramp', big: true }, { t: 'ramp' }, { t: 'ramp' }];
        break;
      case 'bmx':
        pool = [{ t: 'ramp', big: true }, { t: 'ramp' }, { t: 'ramp', big: true }];
        break;
      case 'monsterhills':
        pool = [{ t: 'ramp', big: true }, G.pick([[{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }], { t: 'tyres' }]), { t: 'ramp', big: true }];
        break;
      case 'jurassic':
        pool = [{ t: 'ramp' }, { t: 'crossing', animal: 'dinos' }];
        break;
      case 'safari':
        pool = [{ t: 'crossing', animal: G.pick(['safari', 'elephants']) }, { t: 'wash' }];
        break;
      case 'sky':
        pool = [{ t: 'ring' }, { t: 'crossing', animal: 'birds' }, { t: 'ring' }];
        break;
      case 'space':
        pool = [{ t: 'ring' }, { t: 'crossing', animal: 'aliens' }, { t: 'ring' }];
        break;
      case 'snow':
        pool = [G.pick([{ t: 'crossing', animal: 'penguins' }, [{ t: 'tool', tool: 'shovel' }, { t: 'block', kind: 'snowpile' }]])];
        break;
      case 'site':
        pool = pickN([{ t: 'lights' }, { t: 'tyres' }, [{ t: 'tool', tool: 'hammer' }, { t: 'block', kind: 'rock' }]], 2);
        break;
      case 'beach':
        pool = [G.pick([{ t: 'crossing', animal: 'crabs' }, { t: 'litter' }]), { t: 'ramp' }];
        break;
      case 'river':
        pool = [{ t: 'ramp' }, { t: 'crossing', animal: G.pick(['dolphins', 'turtles']) }];
        break;
      case 'undersea':
        pool = [{ t: 'crossing', animal: G.pick(['octopus', 'fish', 'turtles']) }, [{ t: 'tool', tool: 'key' }, { t: 'treasure' }]];
        break;
    }
    const list = [];
    if (pool[0]) list.push(pool[0]);
    if (hasFriend) list.push({ t: 'dropfriend' });
    for (let i = 1; i < pool.length; i++) list.push(pool[i]);
    list.push({ t: 'finish' });
    return flatSteps(list).map((it) => Object.assign({}, it, { dir: -1 }));
  };

  G.TOOLS = {
    axe: { name: 'Axe', target: 'tree' },
    hammer: { name: 'Hammer', target: 'rock' },
    shovel: { name: 'Spade', target: 'snowpile' },
    key: { name: 'Key', target: 'gate' }
  };

  // ---- Save system ----
  const KEY = 'vroomExplorer_v1';
  function defaults() {
    return {
      coins: 30,
      owned: { car: true, raft: true, submarine: true, biplane: true, rocket: true },
      vehicle: 'car',
      landVehicle: 'car',
      waterVehicle: 'raft',
      airVehicle: 'biplane',
      spaceVehicle: 'rocket',
      colors: {},
      skins: {},
      coloursOwned: {},
      tyresOwned: { road: true },
      sizesOwned: { 0: true },
      tyre: 'road', size: 0,
      engine: 1,
      horn: 'beep', hornsOwned: { beep: true },
      done: {},
      lastScene: 'town',
      friendIdx: 0,
      settings: {
        voice: true, voiceName: '', music: true, sfx: true, drive: 'hold',
        welcomed: false,
        child: '',
        playerLook: Object.assign({}, G.DEFAULT_PLAYER_LOOK),
        friends: G.DEFAULT_FRIENDS.slice(),
        friendLooks: G.DEFAULT_FRIEND_LOOKS.map((l) => Object.assign({}, l))
      }
    };
  }
  G.syncLooksFromSave = function () {
    const s = G.save && G.save.settings;
    if (!s) return;
    Object.assign(G.PLAYER_LOOK, G.DEFAULT_PLAYER_LOOK, s.playerLook || {});
    s.playerLook = Object.assign({}, G.PLAYER_LOOK);
    if (!Array.isArray(s.friendLooks)) s.friendLooks = [];
    for (let i = 0; i < 6; i++) {
      G.FRIEND_LOOKS[i] = Object.assign({}, G.DEFAULT_FRIEND_LOOKS[i], s.friendLooks[i] || {});
      s.friendLooks[i] = Object.assign({}, G.FRIEND_LOOKS[i]);
    }
  };
  G.loadSave = function () {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    const d = defaults();
    if (!s || typeof s !== 'object') s = d;
    for (const k in d) if (s[k] === undefined) s[k] = d[k];
    for (const k in d.settings) if (s.settings[k] === undefined) s.settings[k] = d.settings[k];
    G.save = s;
    s.owned.car = true; s.owned.raft = true; s.owned.submarine = true; s.owned.biplane = true; s.owned.rocket = true;
    if (!s.landVehicle || !G.VEHICLES[s.landVehicle] || G.VEHICLES[s.landVehicle].kind !== 'land') s.landVehicle = 'car';
    if (!s.waterVehicle || !G.VEHICLES[s.waterVehicle] || G.VEHICLES[s.waterVehicle].kind !== 'water') s.waterVehicle = 'raft';
    if (!s.airVehicle || !G.VEHICLES[s.airVehicle] || G.VEHICLES[s.airVehicle].kind !== 'air') s.airVehicle = 'biplane';
    if (!s.spaceVehicle || !G.VEHICLES[s.spaceVehicle] || G.VEHICLES[s.spaceVehicle].kind !== 'space') s.spaceVehicle = 'rocket';
    G.syncLooksFromSave();
  };
  G.persist = function () {
    G.syncLooksFromSave();
    try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch (e) { /* storage full or blocked */ }
  };
  G.resetSave = function () { G.save = defaults(); G.persist(); };

  G.vehicleSkin = function (vid) {
    return (G.save && G.save.skins && G.save.skins[vid]) || '';
  };
  G.vehicleColour = function (vid) {
    const sk = G.vehicleSkin(vid);
    if (sk && G.SKIN_BY_ID[sk] && G.SKIN_BY_ID[sk].base) return G.SKIN_BY_ID[sk].base;
    return G.save.colors[vid] || G.VEHICLES[vid].color;
  };
  G.colourOwned = function (cid) {
    const c = G.COLOURS.find((x) => x.id === cid);
    return !c || c.price === 0 || !!G.save.coloursOwned[cid];
  };
  G.friendName = function (i) {
    const n = (G.save.settings.friends || [])[i % 6];
    return (n && n.trim()) || G.DEFAULT_FRIENDS[i % 6];
  };
  G.friendLook = function (i) { return G.FRIEND_LOOKS[i % 6]; };
  G.playerLook = function () { return G.PLAYER_LOOK; };
  G.childName = function () { return (G.save.settings.child || '').trim(); };
  G.commaName = function () { const n = G.childName(); return n ? ', ' + n : ''; };

  // ---- Shared Character Swatch & Preview Helpers ----
  function renderSwatches(containerId, colours, curVal, onPick) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    colours.forEach((col) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch' + (curVal === col ? ' active' : '');
      b.style.background = col;
      b.addEventListener('click', () => { G.audio.unlock(); G.audio.click(); onPick(col); });
      el.appendChild(b);
    });
  }
  function renderPills(containerId, items, isActive, onPick) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = '';
    items.forEach((it) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill' + (isActive(it) ? ' active' : '');
      b.textContent = it.name;
      b.addEventListener('click', () => { G.audio.unlock(); G.audio.click(); onPick(it); });
      el.appendChild(b);
    });
  }
  function drawKidCanvas(canvas, look, pose, scale, yFoot) {
    if (!canvas || !G.Art) return;
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    G.Art.kid(c, canvas.width / 2, yFoot || (canvas.height - 14), scale || 1.38, look, pose || 'wave');
  }

  function updateVoiceBadge(elId, rawName) {
    const el = document.getElementById(elId);
    if (!el) return;
    const t = (rawName || '').trim();
    if (!t || !G.audio || !G.audio.matchName) { el.textContent = ''; return; }
    const m = G.audio.matchName(t);
    if (m) {
      el.style.color = '#2f9e2f';
      const nice = m.key.replace(/\b\w/g, (c) => c.toUpperCase());
      el.textContent = m.kind === 'exact' ? 'Natural UK Voice ready' : ('Natural UK Voice ready (sounds like ' + nice + ')');
    } else {
      el.style.color = '#7c6a99';
      el.textContent = 'Uses device voice for this custom name';
    }
  }

  // ---- First-time Welcome Name & Look Card ----
  let welcomeDraftLook = null;
  function refreshWelcomeUI() {
    if (!welcomeDraftLook) return;
    renderSwatches('wSkin', G.SKIN_TONES, welcomeDraftLook.skin, (c) => { welcomeDraftLook.skin = c; refreshWelcomeUI(); });
    renderPills('wStyle', G.HAIR_STYLES, (it) => welcomeDraftLook.style === it.id, (it) => { welcomeDraftLook.style = it.id; refreshWelcomeUI(); });
    renderSwatches('wHair', G.HAIR_COLOURS, welcomeDraftLook.hair, (c) => { welcomeDraftLook.hair = c; refreshWelcomeUI(); });
    renderSwatches('wShirt', G.SHIRT_COLOURS, welcomeDraftLook.shirt, (c) => { welcomeDraftLook.shirt = c; refreshWelcomeUI(); });
    drawKidCanvas(document.getElementById('wPreview'), welcomeDraftLook, 'wave', 1.38, 138);
    const inp = document.getElementById('wName');
    if (inp) updateVoiceBadge('wVoiceMatch', inp.value);
  }
  G.openWelcome = function () {
    const el = document.getElementById('welcome');
    if (!el) return;
    welcomeDraftLook = Object.assign({}, G.PLAYER_LOOK);
    const inp = document.getElementById('wName');
    if (inp) inp.value = G.childName();
    refreshWelcomeUI();
    el.style.display = 'block';
    G.welcomeOpen = true;
    startPreviewTicker();
  };
  G.maybeOpenWelcome = function () {
    if (!G.save.settings.welcomed && !G.childName()) G.openWelcome();
  };
  function finishWelcome(skip) {
    G.audio.unlock();
    G.audio.click();
    const s = G.save.settings;
    const inp = document.getElementById('wName');
    if (!skip && inp) s.child = inp.value.trim();
    if (!skip && welcomeDraftLook) s.playerLook = Object.assign({}, welcomeDraftLook);
    s.welcomed = true;
    G.persist();
    document.getElementById('welcome').style.display = 'none';
    G.welcomeOpen = false;
    const nm = G.childName();
    if (nm) {
      G.greetedSession = true;
      G.say('Hello ' + nm + '! Welcome to Vroom Vroom Explorer! Tap the big green button when you\'re ready to go driving!', { priority: 2, interrupt: true });
    }
  }

  // ---- Grown-ups' Corner (Driver + 6 Friends Appearance & Name Editor) ----
  let editIdx = -1; // -1 = Driver, 0..5 = Friends 1..6
  let draftChild = '';
  let draftPlayerLook = null;
  let draftFriends = [];
  let draftFriendLooks = [];
  let previewTimer = null;

  function curDraftLook() {
    return editIdx < 0 ? draftPlayerLook : draftFriendLooks[editIdx];
  }
  function saveCurrentNameField() {
    const inp = document.getElementById('pCharName');
    if (!inp) return;
    if (editIdx < 0) draftChild = inp.value.trim();
    else draftFriends[editIdx] = inp.value.trim() || G.DEFAULT_FRIENDS[editIdx];
  }
  function renderRoster() {
    const el = document.getElementById('pRoster');
    if (!el) return;
    el.innerHTML = '';
    for (let idx = -1; idx < 6; idx++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster-btn' + (editIdx === idx ? ' active' : '');
      const cv = document.createElement('canvas');
      cv.width = 56; cv.height = 56;
      const cx = cv.getContext('2d');
      const lk = idx < 0 ? draftPlayerLook : draftFriendLooks[idx];
      if (G.Art) G.Art.kidHead(cx, 28, 30, 18, lk, {});
      const sp = document.createElement('span');
      sp.textContent = idx < 0 ? ('★ ' + (draftChild || 'Driver')) : (draftFriends[idx] || G.DEFAULT_FRIENDS[idx]);
      btn.appendChild(cv);
      btn.appendChild(sp);
      btn.addEventListener('click', () => {
        G.audio.unlock(); G.audio.click();
        saveCurrentNameField();
        editIdx = idx;
        refreshParentStudio();
      });
      el.appendChild(btn);
    }
  }
  function refreshParentStudio() {
    const lk = curDraftLook();
    if (!lk) return;
    const lbl = document.getElementById('pCharLabel');
    const inp = document.getElementById('pCharName');
    if (editIdx < 0) {
      lbl.textContent = "Driver's name (your child)";
      inp.placeholder = 'e.g. Mikey';
      inp.value = draftChild;
    } else {
      lbl.textContent = 'Friend ' + (editIdx + 1) + "'s name";
      inp.placeholder = G.DEFAULT_FRIENDS[editIdx];
      inp.value = draftFriends[editIdx];
    }
    renderRoster();
    renderSwatches('pSkin', G.SKIN_TONES, lk.skin, (c) => { lk.skin = c; refreshParentStudio(); });
    renderPills('pStyle', G.HAIR_STYLES, (it) => lk.style === it.id, (it) => { lk.style = it.id; refreshParentStudio(); });
    renderSwatches('pHair', G.HAIR_COLOURS, lk.hair, (c) => { lk.hair = c; refreshParentStudio(); });
    const outfitItems = G.OUTFIT_STYLES.concat([{ id: '__glasses', name: lk.glasses ? 'Glasses: On' : 'Glasses: Off' }]);
    renderPills('pOutfit', outfitItems,
      (it) => (it.id === '__glasses' ? !!lk.glasses : (lk.outfit || 'jeans') === it.id),
      (it) => {
        if (it.id === '__glasses') lk.glasses = !lk.glasses;
        else lk.outfit = it.id;
        refreshParentStudio();
      });
    renderSwatches('pShirt', G.SHIRT_COLOURS, lk.shirt, (c) => { lk.shirt = c; refreshParentStudio(); });
    renderSwatches('pPants', G.PANTS_COLOURS, lk.pants || '#3d5a99', (c) => { lk.pants = c; refreshParentStudio(); });
    drawKidCanvas(document.getElementById('pPreview'), lk, 'wave', 1.38, 138);
    updateVoiceBadge('pVoiceMatch', inp.value);
  }

  function startPreviewTicker() {
    if (previewTimer) return;
    previewTimer = setInterval(() => {
      if (!G.parentOpen && !G.welcomeOpen) {
        clearInterval(previewTimer);
        previewTimer = null;
        return;
      }
      if (G.welcomeOpen && welcomeDraftLook) {
        drawKidCanvas(document.getElementById('wPreview'), welcomeDraftLook, 'wave', 1.38, 138);
      }
      if (G.parentOpen && curDraftLook()) {
        drawKidCanvas(document.getElementById('pPreview'), curDraftLook(), 'wave', 1.38, 138);
      }
    }, 50);
  }

  G.populateVoiceSelect = function () {
    const sel = document.getElementById('pVoiceSel');
    if (!sel || !G.audio.listVoices) return;
    const voices = G.audio.listVoices();
    const cur = G.save.settings.voiceName || '';
    sel.innerHTML = '<option value="">Automatic (Best Friendly UK Voice)</option>';
    voices.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.id;
      opt.textContent = v.label;
      if (v.id === cur) opt.selected = true;
      sel.appendChild(opt);
    });
  };

  G.GAME_VERSION = '3.0.0';
  G.GAME_BUILD = 300;
  G.UPDATE_URL = 'https://0mattsmith.github.io/vroom-vroom-explorer/version.json';

  G.onUpdateStatus = function (msg, isLink, linkUrl) {
    const st = document.getElementById('pUpdateStatus');
    if (!st) return;
    st.innerHTML = '';
    if (isLink && linkUrl) {
      const a = document.createElement('a');
      a.href = linkUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = msg;
      a.style.color = '#2f9e2f';
      a.style.textDecoration = 'underline';
      a.addEventListener('click', (e) => {
        if (window.AndroidTTS && window.AndroidTTS.openExternalUrl) {
          e.preventDefault();
          window.AndroidTTS.openExternalUrl(linkUrl);
        }
      });
      st.appendChild(a);
    } else {
      st.textContent = msg || '';
    }
  };

  G.checkForUpdates = function (manual) {
    if (window.AndroidTTS && window.AndroidTTS.checkForUpdates) {
      try { window.AndroidTTS.checkForUpdates(!!manual); } catch (e) { /* ignore */ }
      return;
    }
    if (manual) G.onUpdateStatus('Checking for updates...', false, '');
    fetch(G.UPDATE_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then((remote) => {
        if (remote && remote.build > G.GAME_BUILD) {
          if (location.hostname.indexOf('github.io') >= 0) {
            G.onUpdateStatus('Updating to v' + remote.version + '...', false, '');
            setTimeout(() => location.reload(), 600);
          } else {
            const url = remote.winUrl || remote.zipUrl || remote.baseUrl;
            G.onUpdateStatus('New v' + remote.version + ' ready! Click to download update', true, url);
          }
        } else if (manual) {
          G.onUpdateStatus('Up to date! (v' + G.GAME_VERSION + ')', false, '');
        }
      })
      .catch(() => {
        if (manual) G.onUpdateStatus('Could not reach update server — check internet.', false, '');
      });
  };

  G.openParent = function () {
    const el = document.getElementById('parent');
    const s = G.save.settings;
    G.syncLooksFromSave();
    editIdx = -1;
    draftChild = s.child || '';
    draftPlayerLook = Object.assign({}, G.PLAYER_LOOK);
    draftFriends = [0, 1, 2, 3, 4, 5].map((i) => G.friendName(i));
    draftFriendLooks = G.FRIEND_LOOKS.map((l) => Object.assign({}, l));
    document.getElementById('pVoice').checked = s.voice !== false;
    document.getElementById('pMusic').checked = s.music !== false;
    document.getElementById('pSfx').checked = s.sfx !== false;
    document.getElementById('pDrive').value = s.drive || 'hold';
    let ver = G.GAME_VERSION;
    if (window.AndroidTTS && window.AndroidTTS.getInstalledVersion) {
      try { ver = window.AndroidTTS.getInstalledVersion() || ver; } catch (e) { /* ignore */ }
    }
    G.onUpdateStatus('Installed: v' + ver, false, '');
    G.populateVoiceSelect();
    refreshParentStudio();
    el.style.display = 'block';
    G.parentOpen = true;
    startPreviewTicker();
  };
  function closeParent() {
    saveCurrentNameField();
    const s = G.save.settings;
    s.child = draftChild;
    s.playerLook = Object.assign({}, draftPlayerLook);
    s.friends = draftFriends.map((n, i) => (n && n.trim()) || G.DEFAULT_FRIENDS[i]);
    s.friendLooks = draftFriendLooks.map((l) => Object.assign({}, l));
    s.voice = document.getElementById('pVoice').checked;
    const vs = document.getElementById('pVoiceSel');
    if (vs) s.voiceName = vs.value || '';
    s.music = document.getElementById('pMusic').checked;
    s.sfx = document.getElementById('pSfx').checked;
    s.drive = document.getElementById('pDrive').value;
    s.welcomed = true;
    G.persist();
    G.audio.applySettings();
    document.getElementById('parent').style.display = 'none';
    G.parentOpen = false;
  }
  window.addEventListener('DOMContentLoaded', () => {
    const on = (id, fn) => { const e = document.getElementById(id); if (e) e.addEventListener('click', fn); };
    on('wGo', () => finishWelcome(false));
    on('wSkip', () => finishWelcome(true));
    const wInp = document.getElementById('wName');
    if (wInp) {
      wInp.addEventListener('input', () => updateVoiceBadge('wVoiceMatch', wInp.value));
      wInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); finishWelcome(false); } });
    }
    const pInp = document.getElementById('pCharName');
    if (pInp) pInp.addEventListener('input', () => { saveCurrentNameField(); renderRoster(); updateVoiceBadge('pVoiceMatch', pInp.value); });
    on('pHearName', () => {
      G.audio.unlock();
      saveCurrentNameField();
      const vs = document.getElementById('pVoiceSel');
      if (vs) G.save.settings.voiceName = vs.value || '';
      if (editIdx < 0) {
        const nm = draftChild || 'driver';
        G.say('Hello ' + nm + '! Well done, ' + nm + '!', { priority: 2, interrupt: true });
      } else {
        const fn = draftFriends[editIdx] || G.DEFAULT_FRIENDS[editIdx];
        const cn = draftChild ? ', ' + draftChild : '';
        G.say('Look' + cn + ', it\'s ' + fn + '! Now drag ' + fn + ' into the car!', { priority: 2, interrupt: true });
      }
    });
    on('pTestVoice', () => {
      G.audio.unlock();
      const vs = document.getElementById('pVoiceSel');
      if (vs) { G.save.settings.voiceName = vs.value || ''; G.audio.applySettings(); }
      const nm = draftChild || G.childName() || 'little driver';
      G.say('Hello ' + nm + '! Let\'s go for a wonderful drive together!', { priority: 2, interrupt: true });
    });
    on('pUpdate', () => { if (G.checkForUpdates) G.checkForUpdates(true); });
    on('pSave', closeParent);
    on('pSave2', closeParent);
    on('pCoins', () => { G.save.coins += 200; G.persist(); alert('Added 200 coins.'); });
    on('pUnlock', () => { G.VEHICLE_ORDER.forEach((v) => { G.save.owned[v] = true; }); G.persist(); alert('All vehicles unlocked.'); });
    on('pReset', () => {
      if (confirm('Reset all coins, vehicles and progress?')) {
        const keep = G.save.settings; G.resetSave(); G.save.settings = keep; G.persist(); closeParent(); G.setScene(G.Title);
      }
    });
  });
})();
