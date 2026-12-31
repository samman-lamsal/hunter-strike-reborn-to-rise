'use strict';
/* HunterStrike: Reborn to Rise: all tuning in one place. Ids, prices and rewards that already existed in v1 are unchanged, so old saves keep their meaning. */
const TS = 2; // metres per map tile
const HEROES = [
  { id: 'rookie', name: 'Rookie', cost: 0, spd: 3, col: '#2fd6b4', skill: 'sprint', wep: 'dagger' },
  { id: 'shadow', name: 'Shadow', cost: 0, spd: 3, col: '#9b6dff', skill: 'cloak', wep: 'katana' },
  { id: 'cyber', name: 'Cyber', cost: 150, spd: 4, col: '#19d3ff', skill: 'emp', wep: 'sword' },
  { id: 'ghost', name: 'Ghost', cost: 300, spd: 5, col: '#bfe9ff', skill: 'blink', wep: 'dagger2' },
  { id: 'crimson', name: 'Crimson', cost: 500, spd: 4, col: '#ff4a4a', skill: 'rush', wep: 'cutlass' },
  { id: 'jade', name: 'Jade', cost: 800, spd: 5, col: '#3fe08f', skill: 'heal', wep: 'axe' },
  { id: 'golden', name: 'Golden', cost: 1500, spd: 5, col: '#ffcf3c', skill: 'decoy', wep: 'claymore' },
  { id: 'reaper', name: 'Reaper', cost: 2500, spd: 6, col: '#ff2a4a', skill: 'drain', wep: 'scythe' },
  { id: 'crystal', name: 'Crystal', cost: 4000, spd: 6, col: '#7feaff', skill: 'freeze', wep: 'sword' },
  { id: 'neon', name: 'Neon', cost: 7000, spd: 7, col: '#ff3fd6', skill: 'overdrive', wep: 'katana' },
  { id: 'void', name: 'Void', cost: 12000, spd: 8, col: '#ffd75a', skill: 'slowmo', wep: 'claymore' },
  { id: 'phoenix', name: 'Phoenix', cost: 18000, spd: 7, col: '#ff9a2a', skill: 'nova', wep: 'sword' },
  { id: 'inferno', name: 'Inferno', cost: 25000, spd: 8, col: '#ff5a22', skill: 'ring', wep: 'hammer' },
  { id: 'samurai', name: 'Samurai', cost: 35000, spd: 7, col: '#ff4a3c', skill: 'wave', wep: 'katana' },
  { id: 'specter', name: 'Specter', cost: 50000, spd: 8, col: '#9be8ff', skill: 'phantom', wep: 'sickle' },
  { id: 'oblivion', name: 'Oblivion', cost: 80000, spd: 9, col: '#c04dff', skill: 'hole', wep: 'scythe' }
];
const SKILLS = {
  sprint: { name: 'Sprint', cd: 12, t: 3, ic: 'run', d: 'Run 60% faster for 3 seconds.' },
  cloak: { name: 'Cloak', cd: 16, t: 3, ic: 'hood', d: 'Nobody can see you for 3 seconds.' },
  emp: { name: 'EMP', cd: 16, t: 5, ic: 'zap', d: 'Shuts down cameras, turrets, lasers and robots for 5 seconds.' },
  blink: { name: 'Blink', cd: 10, t: 0, ic: 'star', d: 'Teleport 6 metres forward, even through walls.' },
  rush: { name: 'Blade Rush', cd: 12, t: 0, ic: 'swords', d: 'Dash forward and cut down everyone in the way.' },
  heal: { name: 'Second Breath', cd: 22, t: 0, ic: 'heart', d: 'Get back 50 health.' },
  decoy: { name: 'Coin Toss', cd: 12, t: 5, ic: 'coin', d: 'Throw a gold coin. Guards go and look at it.' },
  drain: { name: 'Soul Drain', cd: 18, t: 6, ic: 'fang', d: 'For 6 seconds every takedown heals 35 and reaches further.' },
  freeze: { name: 'Deep Freeze', cd: 18, t: 3.5, ic: 'crystal', d: 'Freeze every enemy near you for 3.5 seconds.' },
  overdrive: { name: 'Overdrive', cd: 15, t: 3.5, ic: 'boot', d: 'Super speed. Bullets pass through you.' },
  slowmo: { name: 'Time Warp', cd: 18, t: 5, ic: 'time', d: 'Enemies and bullets move at a quarter of their speed.' },
  nova: { name: 'Phoenix Nova', cd: 20, t: 0, ic: 'aura', d: 'A burst of fire that hits everyone near you and heals 25.' },
  ring: { name: 'Fire Ring', cd: 18, t: 4, ic: 'aura', d: 'Burning ring around you for 4 seconds.' },
  wave: { name: 'Sword Wave', cd: 11, t: 0, ic: 'blade', d: 'Send a cutting wave down the whole corridor.' },
  phantom: { name: 'Phantom', cd: 18, t: 5, ic: 'hood', d: 'Unseen and 30% faster for 5 seconds.' },
  hole: { name: 'Black Hole', cd: 20, t: 2.5, ic: 'swirl', d: 'Pulls enemies together and crushes them.' }
};
// len: metres in hand; reach: extra takedown distance; dmg: against heavies and bosses; fx: special
const WEAPONS = [
  { id: 'dagger', name: 'Field Dagger', cost: 0, len: .62, reach: 0, dmg: 1, d: 'Light and reliable.' },
  { id: 'katana', name: 'Katana', cost: 250, len: 1.05, reach: .3, dmg: 1.2, d: 'Longer reach.' },
  { id: 'dagger2', name: 'Duelist Dirk', cost: 400, len: .7, reach: 0, dmg: 1, fx: 'swift', d: 'Speed burst after every takedown.' },
  { id: 'cutlass', name: 'Cutlass', cost: 600, len: .85, reach: .1, dmg: 1.2, fx: 'greed', d: 'Enemies drop 50% more gems.' },
  { id: 'sickle', name: 'Blood Sickle', cost: 900, len: .7, reach: .1, dmg: 1, fx: 'leech', d: 'Heals 8 on every takedown.' },
  { id: 'axe', name: 'Hatchet', cost: 1300, len: .85, reach: .1, dmg: 1.6, fx: 'breaker', d: 'Breaks heavy armour from any side.' },
  { id: 'sword', name: 'Knight Sword', cost: 1900, len: 1.05, reach: .35, dmg: 1.6, d: 'Strong all-rounder.' },
  { id: 'cleaver', name: 'Giant Cleaver', cost: 2700, len: 1.1, reach: .2, dmg: 2.2, fx: 'boss', d: 'Double damage to bosses.' },
  { id: 'scythe', name: 'Reaping Scythe', cost: 3800, len: 1.5, reach: .5, dmg: 1.6, fx: 'sweep', d: 'Hits everyone around you.' },
  { id: 'hammer', name: 'War Hammer', cost: 5200, len: 1.15, reach: .1, dmg: 2.4, fx: 'shock', d: 'Shockwave stuns nearby guards.' },
  { id: 'claymore', name: 'Claymore', cost: 7500, len: 1.5, reach: .55, dmg: 2.6, fx: 'sweep', d: 'Huge reach and wide swings.' }
];
const WUP = [0, 120, 260, 480, 800]; // price of weapon level 2..5; each level: +12% damage, +4% speed
const UPGRADES = {
  hp: { name: 'Health', ic: 'heart', d: '+10 health', base: 40 },
  spd: { name: 'Speed', ic: 'boot', d: '+2% speed', base: 45 },
  hush: { name: 'Stealth', ic: 'eye', d: 'Seen 4% slower', base: 45 },
  luck: { name: 'Bounty', ic: 'gem', d: '+5% gems', base: 50 }
};
const UP_MAX = 10, upCost = (k, l) => Math.round(UPGRADES[k].base * Math.pow(1.5, l) / 5) * 5;
const PERKS = {
  vamp: { name: 'Vampire Blade', ic: 'fang', d: 'Takedowns heal 12', max: 2 }, vigor: { name: 'Thick Skin', ic: 'heart', d: '+30 health', max: 3 },
  wind: { name: 'Wind Walker', ic: 'boot', d: '+10% speed', max: 3 }, hush: { name: 'Soft Steps', ic: 'eye', d: 'Seen 25% slower', max: 2 },
  reach: { name: 'Long Arm', ic: 'swords', d: 'Strike from further away', max: 2 }, blades: { name: 'Bandolier', ic: 'shuriken', d: '+2 throwing blades', max: 3 },
  bounce: { name: 'Ricochet', ic: 'bounce', d: 'Blades jump to one more enemy', max: 2 }, veil: { name: 'Afterimage', ic: 'hood', d: 'Unseen for 1.2 s after a takedown', max: 2 },
  clean: { name: 'No Trace', ic: 'smoke', d: 'Bodies vanish at once', max: 1 }, greed: { name: 'Greed', ic: 'gem', d: '+30% gems', max: 2 },
  quick: { name: 'Quick Mind', ic: 'time', d: 'Skill recharges 25% faster', max: 2 }, spark: { name: 'Short Circuit', ic: 'zap', d: 'Takedowns switch off machines nearby', max: 1 },
  boom: { name: 'Booby Trap', ic: 'aura', d: 'Every third body explodes', max: 1 }, guard: { name: 'Lucky Charm', ic: 'shield', d: 'First hit in each level does nothing', max: 1 },
  power: { name: 'Heavy Hand', ic: 'fist', d: '+40% damage', max: 2 }
};
const FOES = {
  guard: { gun: 'pistol', hp: 2, walk: 1.5, run: 3.5, range: 8.5, fov: 72, dmg: 17, cd: 1, atk: 'burst', n: 2 },
  rifle: { gun: 'ar', hp: 2, walk: 1.55, run: 3.5, range: 9.5, fov: 64, dmg: 13, cd: 1.15, atk: 'burst', n: 4 },
  heavy: { gun: 'ar', hp: 5, armor: 1, walk: 1.1, run: 2.2, range: 9, fov: 66, dmg: 10, cd: 1.6, atk: 'burst', n: 8, r: .55 },
  sniper: { gun: 'rifle', hp: 2, walk: 0, run: 2.6, range: 15, fov: 24, dmg: 42, cd: 2.1, atk: 'snipe', still: 1 },
  bomber: { hp: 2, walk: 1.35, run: 3, range: 8, fov: 66, dmg: 34, cd: 2.2, atk: 'nade' },
  ninja: { wep: 'katana', hp: 2, walk: 1.9, run: 5.1, range: 8, fov: 84, dmg: 26, cd: 1.1, atk: 'melee' },
  vip: { hp: 1, walk: 1.2, run: 3.4, range: 6, fov: 60, dmg: 0, cd: 9, atk: 'flee' },
  arctic: { gun: 'ar', hp: 2, walk: 1.45, run: 3.4, range: 9.5, fov: 64, dmg: 13, cd: 1.15, atk: 'burst', n: 4, ice: 1 },
  tech: { gun: 'pistol', hp: 2, walk: 1.45, run: 3.2, range: 9, fov: 62, dmg: 22, cd: 1.6, atk: 'orb' },
  raider: { gun: 'ar', hp: 2, walk: 1.6, run: 3.7, range: 7, fov: 74, dmg: 9, cd: 1.3, atk: 'spread', n: 5 },
  dog: { beast: 1, hp: 2, walk: 1.7, run: 5.5, range: 6, fov: 110, dmg: 15, cd: .9, atk: 'melee', nose: 2.6 },
  wolf: { beast: 1, hp: 2, walk: 1.8, run: 5.8, range: 7, fov: 110, dmg: 18, cd: .9, atk: 'melee', nose: 3 },
  drone: { beast: 1, bot: 1, fly: 1.5, hp: 1, walk: 2, run: 3.4, range: 3, fov: 360, dmg: 10, cd: 1, atk: 'shot' },
  crab: { beast: 1, bot: 1, hp: 1, walk: 1.5, run: 4.7, range: 7, fov: 90, dmg: 38, cd: 1, atk: 'suicide' }
};
const BOSSES = {
  b_docks: { name: 'Harbour Boss Brutus', gun: 'ar', hp: 13, walk: 2, r: .75, dmg: 24, moves: ['charge', 'slam', 'mortar'], add: 'guard' },
  b_city: { name: 'DJ Voltage', gun: 'ar', hp: 13, walk: 2.2, r: .7, dmg: 8, moves: ['fan', 'spiral', 'slam'], add: 'guard' },
  b_shrine: { name: 'Shogun Kurogane', wep: 'katana', wl: 2, hp: 20, walk: 2.8, r: .7, dmg: 24, moves: ['charge', 'charge', 'wave', 'slam'], add: 'ninja' },
  mech: { name: 'Dune Crawler', beast: 1, bot: 1, core: '#ff4a2a', hp: 24, walk: 1.7, r: 1.3, dmg: 18, moves: ['fan', 'mortar', 'slam', 'charge'], add: 'raider' },
  yeti: { name: 'Frost Giant', beast: 1, hp: 28, walk: 2.1, r: 1.2, dmg: 24, moves: ['slam', 'charge', 'mortar', 'charge'], add: 'wolf' },
  mech2: { name: 'Warden Zero', beast: 1, bot: 1, core: '#3fd6ff', hp: 32, walk: 2, r: 1.3, dmg: 18, moves: ['spiral', 'fan', 'mortar', 'laser'], add: 'crab' }
};
/* look: sun/sky light, fog; f: floor colours, w: wall colours [side, top, trim]; glow: strip colour */
const WORLDS = [
  { id: 'docks', name: 'Container Docks', boss: 'b_docks', foe: 'guard', beast: 'dog', tex: 'concrete', f: ['#76858f', '#66747f', '#f2b632'], w: ['#5d6b7a', '#8fa0ae', '#f2b632'], glow: '#ffb347', out: '#1b4258', lights: ['#ffb866', '#7fd0ff'],
    look: { sun: '#ffe2b8', sunI: 1.05, sky: '#9fc3e6', skyI: .78, gnd: '#4a5568', rim: '#a8d8ff', fog: '#2a5068', dir: [.55, .9, .5], amb: .62 } },
  { id: 'city', name: 'Neon Rooftops', boss: 'b_city', foe: 'rifle', beast: 'drone', tex: 'asphalt', f: ['#4b4a72', '#3e3d62', '#ff4fd0'], w: ['#3c3a66', '#6a68a4', '#28e0ff'], glow: '#ff3fd6', out: '#120f2c', lights: ['#ff4fd8', '#2fd8ff', '#9a6bff'],
    look: { sun: '#b9b4ff', sunI: .72, sky: '#7a78d6', skyI: .78, gnd: '#4a2f66', rim: '#ff8ff0', fog: '#1c1740', dir: [-.5, .9, .45], amb: .5 } },
  { id: 'shrine', name: 'Shrine Gardens', boss: 'b_shrine', foe: 'ninja', beast: 'dog', tex: 'grass', f: ['#7fae5c', '#6c9a4c', '#e9dcc0'], w: ['#efe4cf', '#4a5568', '#b5432e'], glow: '#ffc266', out: '#4f8a68', lights: ['#ffc266', '#ffd9a0'],
    look: { sun: '#fff0cf', sunI: 1.15, sky: '#b9dcf2', skyI: .74, gnd: '#5a6a48', rim: '#fff2c8', fog: '#a9cfc0', dir: [.5, .85, .55], amb: .72 } },
  { id: 'desert', name: 'Desert Outpost', boss: 'mech', foe: 'raider', beast: 'dog', tex: 'sand', f: ['#e3b877', '#d3a463', '#b9793e'], w: ['#d79a5c', '#f0c78c', '#4aa7a0'], glow: '#ffd27a', out: '#d9a860', lights: ['#ffd27a', '#ff9a5a'],
    look: { sun: '#ffe6b0', sunI: 1.15, sky: '#c4d6ea', skyI: .6, gnd: '#8a6238', rim: '#fff0c8', fog: '#e2b980', dir: [.65, .8, .4], amb: .7 } },
  { id: 'arctic', name: 'Arctic Base', boss: 'yeti', foe: 'arctic', beast: 'wolf', tex: 'snow', f: ['#d3e4f2', '#bdd4e8', '#ff8a3c'], w: ['#7f9cb8', '#f2f8fd', '#ff8a3c'], glow: '#7fe6ff', out: '#9cc4de', lights: ['#7fe6ff', '#ffb070'],
    look: { sun: '#fff0dc', sunI: .82, sky: '#9cc2ec', skyI: .7, gnd: '#6d8cb0', rim: '#e6f7ff', fog: '#b4d4ea', dir: [-.55, .85, .5], amb: .66 } },
  { id: 'lab', name: 'Cyber Lab', boss: 'mech2', foe: 'tech', beast: 'crab', tex: 'metal', f: ['#a9b4c8', '#94a0b8', '#8a5cff'], w: ['#c3cede', '#eef3fa', '#8a5cff'], glow: '#8a5cff', out: '#1a1f38', lights: ['#8a6bff', '#3fe0ff', '#ff5aa8'],
    look: { sun: '#e4e8ff', sunI: .85, sky: '#a8b6f0', skyI: .76, gnd: '#4a4f80', rim: '#c8b8ff', fog: '#20264a', dir: [.45, .95, .4], amb: .54 } }
];
// second and later trips round the map happen at another hour
const HOURS = [null, { sun: '#ff9a5a', sunI: .8, sky: '#a884d8', skyI: .72, gnd: '#5a3a5c', rim: '#ffb08a', fogm: '#4a2f55', amb: .56 }, { sun: '#8fb0ff', sunI: .5, sky: '#5a74c8', skyI: .74, gnd: '#28345c', rim: '#8fc8ff', fogm: '#101a38', amb: .42 }];
for (const k in FOES) FOES[k].pack = 'f_' + k; for (const k in BOSSES) BOSSES[k].pack = 'b_' + k.replace('b_', ''); // one small file each
const FIRST = { guard: 1, dog: 3, rifle: 4, bomber: 7, drone: 8, ninja: 11, heavy: 12, raider: 16, sniper: 17, arctic: 21, wolf: 21, crab: 26, tech: 26 }; // level each enemy may first appear
const TIPS = { boss: 'Strike him when he is dizzy', front: 'He saw you! Strike twice or from behind', ice: 'Slippery ice! Steer early', belt: 'Conveyor belts carry you along', dog: 'Dogs smell you close by', bomber: 'Watch the red circle: grenade', rifle: 'Rifles fire in bursts', ninja: 'Ninjas chase and slash', heavy: 'Heavy armour: hit from behind', sniper: 'Stay out of the red laser', drone: 'Avoid the drone spotlight', camera: 'Cameras call every guard', turret: 'Turrets: sneak behind them', laser: 'Wait for the laser to switch off', crab: 'Crab bots explode. Run!', raider: 'Shotguns hurt up close', arctic: 'Ice rounds slow you down', tech: 'Plasma orbs follow you', wolf: 'Wolves are fast. Strike first', bush: 'Hide here: guards cannot see you' };
const xpForLevel = L => 100 + (L - 1) * 60;
const MILESTONES = [{ lv: 2, gems: 25 }, { lv: 3, smoke: 1 }, { lv: 5, hero: 'cyber' }, { lv: 7, gems: 50 }, { lv: 10, hero: 'ghost', knife: 1 }, { lv: 13, gems: 100 }, { lv: 15, hero: 'crimson' }, { lv: 18, smoke: 2 }, { lv: 20, gems: 200 }, { lv: 25, hero: 'jade' }, { lv: 30, gems: 500 }, { lv: 35, hero: 'golden' }, { lv: 40, gems: 750 }, { lv: 45, hero: 'reaper' }, { lv: 50, gems: 1500 }, { lv: 60, hero: 'samurai' }, { lv: 75, gems: 3000, smoke: 2 }, { lv: 100, hero: 'oblivion', knife: 3 }];
const ACH = [
  ['first_kill', 'First Strike', 'Take down 1 guard', () => S.totalKills, 1], ['stealth10', 'In the Shadows', '10 stealth takedowns', () => S.stealthKills, 10], ['stealth50', 'Ghost Protocol', '50 stealth takedowns', () => S.stealthKills, 50],
  ['combo5', 'On a Roll', 'Chain 5 takedowns', () => S.bestCombo, 5], ['combo10', 'Unstoppable', 'Chain 10 takedowns', () => S.bestCombo, 10], ['lvl10', 'Ten Down', 'Reach level 10', () => S.bestLevel, 10], ['lvl25', 'Veteran', 'Reach level 25', () => S.bestLevel, 25],
  ['boss', 'Giant Slayer', 'Beat a boss', () => S.bossKills, 1], ['knife', 'Bullseye', 'Hit with a throwing blade', () => S.knifeKills, 1], ['lvl50', 'World Tour', 'Reach level 50', () => S.bestLevel, 50], ['boss10', 'Boss Hunter', 'Beat 10 bosses', () => S.bossKills, 10], ['kill500', 'Legend', '500 takedowns', () => S.totalKills, 500]
];
const ACH_GEMS = 50;
const QUEST_POOL = [
  { id: 'kill15', text: 'Take down 15 guards', target: 15, reward: 60, track: 'kills' }, { id: 'kill30', text: 'Take down 30 guards', target: 30, reward: 110, track: 'kills' }, { id: 'gem100', text: 'Collect 100 gems', target: 100, reward: 70, track: 'gems' },
  { id: 'gem200', text: 'Collect 200 gems', target: 200, reward: 130, track: 'gems' }, { id: 'lvl3', text: 'Complete 3 levels', target: 3, reward: 80, track: 'levels' }, { id: 'lvl5', text: 'Complete 5 levels', target: 5, reward: 140, track: 'levels' },
  { id: 'stealth5', text: '5 stealth takedowns', target: 5, reward: 90, track: 'stealth' }, { id: 'knife5', text: '5 blade throw hits', target: 5, reward: 90, track: 'knife' }, { id: 'smoke2', text: 'Use 2 smoke bombs', target: 2, reward: 70, track: 'smoke' }
];
const LOGIN = [{ gems: 25 }, { gems: 40 }, { gems: 60, smoke: 1 }, { gems: 80 }, { gems: 120, knife: 1 }, { gems: 160 }, { gems: 300, smoke: 1, knife: 1 }];
const EVENTS = [
  { id: 'rush', name: 'Boss Rush', d: 'Three bosses, one health bar.', ic: 'skull' }, { id: 'dark', name: 'Blackout', d: 'The power is out. Watch for torches.', ic: 'eye' }, { id: 'pack', name: 'Dog Days', d: 'Every guard brought a dog.', ic: 'paw' }, { id: 'blade', name: 'Blade Storm', d: 'Endless throwing blades, twice the guards.', ic: 'shuriken' }
];
const EVENT_PRIZE = [60, 120, 250];
// first win over each boss gives a blade; every 10 stars open a chest
const BOSS_BLADE = ['katana', 'dagger2', 'cutlass', 'axe', 'sword', 'cleaver'], STAR_STEP = 10;
const CREDITS = [
  ['Characters, animals, robots, weapons', ['Quaternius (CC0)', 'Katana, sickle: Pichuliru (CC0)', 'Throwing star: iPoly3D (CC0)', 'Cleaver: MilkAndBanana (CC0)']],
  ['Scenery', ['Quaternius, Kenney, Kay Lousberg, iPoly3D, michu (all CC0, from Poly Pizza)']],
  ['Icons', ['Lorc, Delapouite, Skoll, sbed, DarkZaitzev and Guard13007', 'From game-icons.net, licence CC BY 3.0 (creativecommons.org/licenses/by/3.0). Changes: backgrounds removed, recoloured, outlined.']],
  ['Music', ['Infiltration: Adiutorium', 'Heavy Heist: bertsz', 'Cyber March, Desert Loop: iamoneabe', 'Jaoan: Tozan', 'Frozen Desert: Dizzy Crow', 'Tense Drive: beardalaxy', 'Fast fight: XCVG', 'All CC0, from OpenGameArt. Changes: shortened, volume evened.']],
  ['Sound effects', ['Kenney, Xenonn, Smoker858, qubodup, Glitchedtones, Deganoth (all CC0)', 'Other sounds: MASARP Studio']],
  ['Textures', ['Poly Haven (CC0)']],
  ['Font', ['Lilita One by Juan Montoreano, SIL Open Font License 1.1']],
  ['3D engine', ['three.js, MIT License, three.js authors']],
  ['Game', ['MASARP Studio']]
];
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rand = (a, b) => a + Math.random() * (b - a), angd = (a, b) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
const hexv = h => lin(h);
