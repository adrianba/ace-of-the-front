export const WIDTH = 1100;
export const HEIGHT = 620;
export const MAX_HULL = 5;
export const REPAIR_HULL = 2;
export const GUN = Object.freeze({ interval: 0.18, heatPerShot: 0.14, cooling: 0.48, jamCooling: 0.24, coolingDelay: 0.24, unlockHeat: 0.22 });
const ATTACKS = {
  aim: { offsets: [0] },
  fan: { offsets: [-0.25, 0, 0.25] },
  wide: { offsets: [-0.48, -0.24, 0, 0.24, 0.48] },
  burst: { offsets: [0], repeats: [0.2, 0.4] },
  bracket: { offsets: [-0.12, 0.12] },
  hammer: { offsets: [-0.32, 0, 0.32], repeats: [0.32], windup: 1.2, speedBoost: -25 },
  sweep: { offsets: [-0.48, -0.24, 0, 0.24, 0.48], spacing: 0.16 },
};
const ATTACK_CYCLES = {
  mixed: ["wide", "aim"],
  bracket: ["bracket", "aim"],
  tempest: ["bracket", "burst", "wide"],
};

export function repairNote(health) {
  const missing = MAX_HULL - health;
  if (missing <= 0) return "Your airframe is untouched; no repairs needed.";
  if (missing <= REPAIR_HULL) return "The ground crew will fully repair your airframe before your next sortie.";
  return `The ground crew will repair ${REPAIR_HULL} hull points before your next sortie.`;
}

export const ACES = [
  { name: 'Otto "Needle" Weiss', short: "NEEDLE", tell: "One shot. One tell. Leave the amber line.", pattern: "aim", color: "#b65d43" },
  { name: 'Emil "Rook" Adler', short: "ROOK", tell: "A three-shot fan. Find the space between.", pattern: "fan", color: "#6d7885" },
  { name: 'Kurt "Viper" Falk', short: "VIPER", tell: "Three shots on one line. Dodge, then hold your nerve.", pattern: "burst", color: "#72835b" },
  { name: "The Crimson Baron", short: "BARON", tell: "Wide fans and aimed volleys. Read every wind-up.", pattern: "mixed", color: "#af3c36" },
  { name: 'Lukas "Wraith" Nebel', short: "WRAITH", tell: "Twin lanes, then a centre shot. Hold the gap, then break.", pattern: "bracket", color: "#637e91", tempo: 1.15, climb: 110 },
  { name: 'Bruno "Hammer" Stein', short: "HAMMER", tell: "A heavy double fan. Find a gap and stay there.", pattern: "hammer", color: "#8f7146", tempo: 0.55, climb: 90 },
  { name: 'Felix "Lark" Vogel', short: "LARK", tell: "Five lanes fire in sequence. Watch the amber sweep.", pattern: "sweep", color: "#427e78", tempo: 1.6, climb: 130 },
  { name: 'Ada "Tempest" Sturm', short: "TEMPEST", tell: "Brackets, bursts, wide fans. Keep a cool gun.", pattern: "tempest", color: "#845c8c", tempo: 1.3, climb: 145 },
];

export const MISSIONS = ["First light", "Balloon alley", "Low country", "The red horizon", "Ghost patrol", "Iron thunder", "On a wing", "Eye of the storm"];
const WWII = [
  ["Channel watch", "coast", "Erik", "Kestrel", "Lind", "#b25c37"],
  ["Scramble", "airfield", "Ansel", "Bishop", "Keller", "#43576c"],
  ["Chalk and spray", "coast", "Rudi", "Mako", "Brandt", "#3c777e"],
  ["Silver pass", "alpine", "Greta", "Frost", "Winter", "#67729c"],
  ["Orchard run", "airfield", "Hans", "Mirage", "Auer", "#87673d"],
  ["Convoy dusk", "coast", "Anton", "Anvil", "Kraus", "#9b4339"],
  ["Glacier lake", "alpine", "Karl", "Swift", "Berg", "#497560"],
  ["Last summit", "alpine", "Ilse", "Eclipse", "Kern", "#714373"],
].map(([mission, terrain, first, call, last, color], i) => ({
  mission, terrain,
  ace: { ...ACES[i], name: `${first} "${call}" ${last}`, short: call.toUpperCase(), color },
}));

const WESTERN_FRONT = ACES.map((ace, i) => ({ ace, mission: MISSIONS[i], terrain: "front" }));
const KOREA = [
  ["Morning patrol", "korea-ridge", "Min", "Falcon", "Kang", "#b45c52"],
  ["Frozen river", "korea-valley", "Jin", "Frost", "Han", "#6d8494"],
  ["Coastal sweep", "korea-coast", "Sung", "Gull", "Pak", "#66817e"],
  ["Mountain pass", "korea-ridge", "Tae", "Shadow", "Ri", "#a46c53"],
  ["Northern watch", "korea-valley", "Jun", "Vigil", "Kim", "#6f7a94"],
  ["Silver wings", "korea-coast", "Hyun", "Comet", "Choe", "#95705c"],
  ["Winter crossing", "korea-ridge", "Chol", "Northwind", "O", "#638780"],
  ["Last contrail", "korea-valley", "Yong", "Thunder", "Nam", "#856479"],
].map(([mission, terrain, first, call, last, color], i) => ({
  mission, terrain,
  ace: { ...ACES[i], name: `${first} "${call}" ${last}`, short: call.toUpperCase(), color },
}));
const DESERT_STORM = [
  ["Dune patrol", "dunes", "Sami", "Sirocco", "Hadi", "#a03e30"],
  ["Salt horizon", "gulf", "Nabil", "Osprey", "Karim", "#285967"],
  ["Red canyon", "wadi", "Faris", "Scorpion", "Nuri", "#994d23"],
  ["Burning sky", "oilfield", "Zaid", "Ember", "Salim", "#903c44"],
  ["Shifting sands", "dunes", "Rami", "Phantom", "Aziz", "#594775"],
  ["Gulf thunder", "gulf", "Adil", "Breaker", "Jasim", "#255474"],
  ["Razor ridge", "wadi", "Khalil", "Harrier", "Zaki", "#376554"],
  ["Black sunrise", "oilfield", "Tariq", "Jackal", "Mazin", "#38374b"],
].map(([mission, terrain, first, call, last, color], i) => ({
  mission, terrain,
  ace: { ...ACES[i], name: `${first} "${call}" ${last}`, short: call.toUpperCase(), color },
}));
const campaigns = { wwi: WESTERN_FRONT, wwii: WWII, korea: KOREA, desert: DESERT_STORM };
export const GATE_RADIUS = 32;
export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function seededRandom(seed = 1917) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function difficulty(level, era = "wwi") {
  const rank = Math.min(Math.max(1, level), 12);
  const pace = era === "desert" ? 1.16 : era === "korea" ? 1.13 : era === "wwii" ? 1.1 : 1;
  return {
    duration: 36 + Math.min(level, 4) * 3,
    scrollSpeed: (115 + rank * 5) * (era === "desert" ? 1.55 : pace),
    enemySpeed: (150 + rank * 9) * pace,
    climbSpeed: 310 * pace,
    shotSpeed: 740 * pace,
    enemyInterval: Math.max(1.05, 2.8 - rank * 0.16),
    bulletSpeed: (205 + rank * 11) * pace,
    balloonInterval: Math.max(3.2, 6.5 - rank * 0.3),
    aceHull: 14 + rank * 2,
    aceRecovery: Math.max(0.7, 1.65 - rank * 0.055),
  };
}

export const WATERLINE = 553;

export function groundHeight(worldX, terrain = "front") {
  if (terrain === "korea-ridge") return 516 + 20 * Math.sin(worldX * 0.005) - 25 * Math.max(0, Math.sin(worldX * 0.011));
  if (terrain === "korea-valley") return 535 + 16 * Math.sin(worldX * 0.004) + 10 * Math.cos(worldX * 0.009);
  if (terrain === "korea-coast") return WATERLINE - Math.max(0, 70 * Math.cos(worldX * 0.0037));
  if (terrain === "dunes") return 518 + 29 * Math.sin(worldX * 0.009) + 8 * Math.sin(worldX * 0.018);
  if (terrain === "wadi") return 541 - 79 * clamp(1.6 * Math.sin(worldX * 0.006), 0, 1);
  if (terrain === "oilfield") return 527 + 14 * Math.cos(worldX * 0.006) + 6 * Math.sin(worldX * 0.014);
  if (terrain === "gulf") return WATERLINE - Math.max(0, 54 * Math.cos(worldX * 0.004));
  if (terrain === "coast") {
    const cliff = clamp((Math.cos(worldX * 0.0036) - 0.48) * 4, 0, 1);
    return WATERLINE - cliff * (72 + 7 * Math.sin(worldX * 0.012));
  }
  if (terrain === "alpine") {
    return WATERLINE - Math.max(0, 64 * Math.sin(worldX * 0.004) + 21 * Math.cos(worldX * 0.008) + 30);
  }
  if (terrain === "airfield") return 526 + 8 * Math.sin(worldX * 0.003);
  return 531 + Math.sin(worldX * 0.0035) * 23 + Math.sin(worldX * 0.009) * 10;
}

export function treeAt(index, terrain = "front") {
  const variation = (Math.sin(index * 127.1 + 43.7) + 1) / 2;
  const x = index * 155 + 45;
  const ground = groundHeight(x, terrain);
  if (terrain === "coast" || ground === WATERLINE || (terrain === "airfield" && index % 6 < 4)) return null;
  return { x, ground, height: (34 + variation * 28) * (terrain === "alpine" || terrain.startsWith("korea-") ? 0.62 : 1) };
}

function overlap(a, b, xRadius, yRadius) {
  return Math.abs(a.x - b.x) < xRadius && Math.abs(a.y - b.y) < yRadius;
}

export class Game {
  constructor(random = Math.random, era = "wwi") {
    this.random = random;
    this.era = Object.hasOwn(campaigns, era) ? era : "wwi";
    this.level = 1;
    this.score = 0;
    this.bankedScore = 0;
    this.health = MAX_HULL;
    this.state = "briefing";
    this.paused = false;
    this.scroll = 0;
    this.time = 0;
    this.player = this.newPlayer(0);
    this.enemies = [];
    this.balloons = [];
    this.gates = [];
    this.bullets = [];
    this.events = [];
    this.boss = null;
    this.config = difficulty(1, this.era);
  }

  get sortie() {
    const roster = campaigns[this.era];
    return roster[(this.level - 1) % roster.length];
  }

  get ace() {
    return this.sortie.ace;
  }

  newPlayer(invulnerable) {
    return { x: 180, y: 310, invulnerable, cooldown: 0, tilt: 0, heat: 0, coolingDelay: 0, overheated: false };
  }

  get mission() {
    return this.sortie.mission;
  }

  get accuracy() {
    return this.stats?.shots ? Math.floor(this.stats.hits * 100 / this.stats.shots) : 0;
  }

  get active() {
    return ["playing", "aceIntro", "boss"].includes(this.state);
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }

  launch() {
    if (this.state === "debrief") {
      this.level += 1;
      this.health = Math.min(MAX_HULL, this.health + REPAIR_HULL);
    } else if (this.state === "gameover" || this.state === "briefing") {
      this.health = MAX_HULL;
    } else {
      return;
    }
    this.config = difficulty(this.level, this.era);
    this.stats = { shots: 0, hits: 0, jams: 0, damage: 0 };
    this.bonuses = [];
    this.score = this.bankedScore;
    this.state = "playing";
    this.paused = false;
    this.time = 0;
    this.scroll = 0;
    this.player = this.newPlayer(1.2);
    this.enemies = [];
    this.balloons = [];
    this.bullets = [];
    this.boss = null;
    this.enemyTimer = 1.5;
    this.balloonTimer = 3;
    this.gates = [];
    this.gateTimer = 2;
    this.gatesCleared = 0;
    this.emit("launch");
  }

  togglePause() {
    if (this.active) {
      this.paused = !this.paused;
      this.emit("pause");
    }
  }

  obstacleTop(x) {
    const worldX = x + this.scroll;
    const { terrain } = this.sortie;
    let top = groundHeight(worldX, terrain);
    if (this.era === "desert") return top;
    const nearby = Math.floor(worldX / 155);
    for (let i = nearby - 1; i <= nearby + 1; i += 1) {
      const tree = treeAt(i, terrain);
      if (tree && Math.abs(tree.x - worldX) < 23) {
        top = Math.min(top, tree.ground - tree.height + 8);
      }
    }
    return top;
  }

  damage(source) {
    if (this.player.invulnerable > 0 || !this.active) return false;
    this.health -= 1;
    this.stats.damage += 1;
    this.player.invulnerable = 1.6;
    this.emit("damage", { x: this.player.x, y: this.player.y, source });
    if (this.health <= 0) {
      this.state = "gameover";
      this.emit("defeat");
    }
    return true;
  }

  spawnEnemy() {
    const armored = this.level >= 2 && this.random() < Math.min(0.5, this.level * 0.09);
    const baseY = 240 + this.random() * 175;
    this.enemies.push({
      x: WIDTH + 55,
      y: baseY,
      baseY,
      phase: this.random() * Math.PI * 2,
      age: 0,
      hp: armored ? 2 : 1,
      armored,
      fireTimer: 1.6 + this.random() * 0.9,
    });
  }

  aimedBullet(x, y, angle, speed, ace = false) {
    this.bullets.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      friendly: false,
      radius: ace ? 5 : 4,
      ace,
    });
  }

  beginAce() {
    this.state = "aceIntro";
    this.introTimer = 2.8;
    this.enemies = [];
    this.balloons = [];
    this.gates = [];
    this.bullets = [];
    this.boss = {
      x: WIDTH + 80, y: 295, age: 0, movementTime: 0,
      hp: this.config.aceHull, maxHp: this.config.aceHull,
      cooldown: 1.3, warning: null, bursts: [], attackCount: 0, enraged: false,
    };
    this.player.invulnerable = Math.max(this.player.invulnerable, 1.2);
    this.emit("ace");
  }

  prepareAttack() {
    const boss = this.boss;
    const cycle = ATTACK_CYCLES[this.ace.pattern];
    const kind = cycle ? cycle[boss.attackCount % cycle.length] : this.ace.pattern;
    const attack = ATTACKS[kind];
    const angle = Math.atan2(this.player.y - boss.y, this.player.x - (boss.x - 35));
    const duration = attack.windup ?? 0.95;
    // Freeze the muzzle and trajectory during the tell: a warning is a promise.
    boss.warning = {
      x: boss.x - 35, y: boss.y, kind,
      angles: attack.offsets.map((offset) => angle + offset),
      remaining: duration, duration,
    };
    boss.attackCount += 1;
    this.emit("warning");
  }

  updateBoss(dt) {
    const boss = this.boss;
    boss.age += dt;
    boss.enraged = boss.hp <= boss.maxHp / 2;
    if (!boss.warning && boss.bursts.length === 0) {
      const rank = Math.min(this.level, 8);
      boss.movementTime += dt;
      boss.y = 295 + Math.sin(boss.movementTime * (this.ace.tempo ?? 0.65 + rank * 0.07)) * (this.ace.climb ?? 65 + rank * 9);
      boss.x = 865 + Math.sin(boss.movementTime * 0.42) * 48;
    }
    for (const burst of boss.bursts) {
      burst.delay -= dt;
      if (burst.delay <= 0) {
        this.aimedBullet(burst.x, burst.y, burst.angle, burst.speed, true);
        burst.fired = true;
        this.emit("enemyShot", { x: burst.x, y: burst.y });
      }
    }
    boss.bursts = boss.bursts.filter((burst) => !burst.fired);
    if (boss.warning) {
      const warning = boss.warning;
      warning.remaining -= dt;
      if (warning.remaining <= 0) {
        const attack = ATTACKS[warning.kind];
        const speed = this.config.bulletSpeed + (attack.speedBoost ?? 30);
        for (const [index, angle] of warning.angles.entries()) {
          if (attack.spacing && index > 0) {
            boss.bursts.push({ x: warning.x, y: warning.y, angle, delay: index * attack.spacing, speed });
          } else {
            this.aimedBullet(warning.x, warning.y, angle, speed, true);
          }
          for (const delay of attack.repeats ?? []) {
            boss.bursts.push({ x: warning.x, y: warning.y, angle, delay, speed });
          }
        }
        this.emit("enemyShot", { x: warning.x, y: warning.y });
        boss.warning = null;
        boss.cooldown = this.config.aceRecovery * (boss.enraged ? 0.7 : 1);
      }
    } else {
      boss.cooldown -= dt;
      if (boss.cooldown <= 0) this.prepareAttack();
    }
  }

  completeMission() {
    this.score += 1000 + this.level * 250;
    const { jams, damage } = this.stats;
    if (damage === 0) this.bonuses.push({ name: "Clean flight", points: 300 });
    if (this.accuracy >= 40 && jams === 0) this.bonuses.push({ name: "Sharpshooter", points: 500 });
    for (const bonus of this.bonuses) this.score += bonus.points;
    this.bankedScore = this.score;
    this.state = "debrief";
    this.bullets = [];
    this.emit("victory", { x: this.boss.x, y: this.boss.y });
  }

  updateGates(dt) {
    this.gateTimer -= dt;
    if (this.gateTimer <= 0 && this.config.duration - this.time > (WIDTH - this.player.x) / this.config.scrollSpeed + 1) {
      this.gates.push({ x: WIDTH + 35, y: 115 + this.random() * 290 });
      this.gateTimer = 6;
    }
    for (const gate of this.gates) {
      gate.x -= this.config.scrollSpeed * dt;
      if (gate.x <= this.player.x && Math.abs(this.player.y - gate.y) <= GATE_RADIUS) {
        this.gatesCleared += 1;
        this.score += 150;
        if (!this.player.overheated) this.player.heat = 0;
        this.emit("gate", { x: gate.x, y: gate.y });
      }
    }
    this.gates = this.gates.filter((gate) => gate.x > this.player.x);
  }

  step(dt, input = {}) {
    if (!this.active || this.paused) return;
    dt = clamp(dt, 0, 0.05);
    const player = this.player;
    this.scroll += this.config.scrollSpeed * dt;
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.cooldown = Math.max(0, player.cooldown - dt);
    player.coolingDelay = Math.max(0, player.coolingDelay - dt);
    if (player.coolingDelay <= 0 || player.overheated) {
      player.heat = Math.max(0, player.heat - (player.overheated ? GUN.jamCooling : GUN.cooling) * dt);
    }
    if (player.overheated && player.heat <= GUN.unlockHeat) {
      player.overheated = false;
      this.emit("gunReady");
    }
    const vertical = Number(Boolean(input.down)) - Number(Boolean(input.up));
    player.y = clamp(player.y + vertical * this.config.climbSpeed * dt, 32, HEIGHT - 25);
    player.tilt += (vertical * 0.15 - player.tilt) * Math.min(1, dt * 12);
    const floor = this.obstacleTop(player.x) - 13;
    if (player.y > floor) {
      player.y = floor - 4;
      this.damage("terrain");
    }
    if (!this.active) return;
    if (input.fire && !player.overheated && player.cooldown <= 0 && this.state !== "aceIntro"
        && !(this.state === "playing" && this.time + dt >= this.config.duration)) {
      this.stats.shots += 1;
      this.bullets.push({ x: player.x + 35, y: player.y, vx: this.config.shotSpeed, vy: 0, friendly: true, radius: 3 });
      player.cooldown = GUN.interval;
      player.coolingDelay = GUN.coolingDelay;
      player.heat = Math.min(1, player.heat + GUN.heatPerShot);
      this.emit("shot", { x: player.x + 38, y: player.y });
      if (player.heat >= 1) {
        player.overheated = true;
        this.stats.jams += 1;
        this.emit("overheat");
      }
    }
    if (this.state === "playing") {
      this.time += dt;
      if (this.time >= this.config.duration) {
        this.beginAce();
      } else {
        this.enemyTimer -= dt;
        if (this.enemyTimer <= 0) {
          this.spawnEnemy();
          this.enemyTimer = this.config.enemyInterval * (0.85 + this.random() * 0.3);
        }
        if (this.era === "desert") {
          this.updateGates(dt);
        } else if (this.era !== "korea") {
          this.balloonTimer -= dt;
          if (this.balloonTimer <= 0) {
            this.balloons.push({ x: WIDTH + 65, y: 90 + this.random() * 95 });
            this.balloonTimer = this.config.balloonInterval * (0.9 + this.random() * 0.2);
          }
        }
      }
    } else if (this.state === "aceIntro") {
      this.introTimer -= dt;
      this.boss.x += (865 - this.boss.x) * dt * 1.8;
      if (this.introTimer <= 0) {
        this.state = "boss";
        this.emit("duel");
      }
    } else if (this.state === "boss") {
      this.updateBoss(dt);
    }

    for (const enemy of this.enemies) {
      enemy.x -= this.config.enemySpeed * dt;
      enemy.age += dt;
      enemy.y = enemy.baseY + Math.sin(enemy.age * 1.6 + enemy.phase) * 29;
      enemy.fireTimer -= dt;
      if (enemy.fireTimer <= 0 && enemy.x > player.x + 100 && enemy.x < WIDTH - 40) {
        const angle = Math.atan2(player.y - enemy.y, player.x - (enemy.x - 28));
        this.aimedBullet(enemy.x - 28, enemy.y, angle, this.config.bulletSpeed);
        enemy.fireTimer = Math.max(1.3, 3.2 - this.level * 0.1);
        this.emit("enemyShot", { x: enemy.x - 28, y: enemy.y });
      }
      if (overlap(enemy, player, 44, 21)) {
        if (this.damage("aircraft")) enemy.hp = 0;
      }
      if (!this.active) return;
    }
    for (const balloon of this.balloons) {
      balloon.x -= this.config.scrollSpeed * dt;
      const dx = (player.x - balloon.x) / 61;
      const dy = (player.y - balloon.y) / 34;
      if (dx * dx + dy * dy < 1) this.damage("balloon");
      if (!this.active) return;
    }
    for (const bullet of this.bullets) {
      bullet.x += bullet.vx * dt;
      bullet.y += bullet.vy * dt;
      if (bullet.friendly) {
        for (const enemy of this.enemies) {
          if (enemy.hp > 0 && overlap(bullet, enemy, 29, 17)) {
            enemy.hp -= 1;
            this.stats.hits += 1;
            bullet.spent = true;
            this.emit("hit", { x: bullet.x, y: bullet.y });
            if (enemy.hp === 0) {
              this.score += enemy.armored ? 175 : 100;
              this.emit("kill", { x: enemy.x, y: enemy.y });
            }
            break;
          }
        }
        if (!bullet.spent && this.state === "boss" && overlap(bullet, this.boss, 38, 21)) {
          this.boss.hp -= 1;
          this.stats.hits += 1;
          bullet.spent = true;
          this.emit("hit", { x: bullet.x, y: bullet.y });
          if (this.boss.hp <= 0) {
            this.completeMission();
            break;
          }
        }
        if (!bullet.spent && this.balloons.some((balloon) => overlap(bullet, balloon, 44, 23))) {
          bullet.spent = true;
        }
      } else if (overlap(bullet, player, 19, 11)) {
        bullet.spent = true;
        this.damage("gunfire");
        if (!this.active) return;
      }
    }
    this.enemies = this.enemies.filter((enemy) => enemy.x > -70 && enemy.hp > 0);
    this.balloons = this.balloons.filter((balloon) => balloon.x > -90);
    this.bullets = this.bullets.filter((bullet) =>
      !bullet.spent && bullet.x > -30 && bullet.x < WIDTH + 40 && bullet.y > -30 && bullet.y < HEIGHT + 30);
  }
}
