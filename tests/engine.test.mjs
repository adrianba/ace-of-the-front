import test from "node:test";
import assert from "node:assert/strict";
import { Game, GUN, HEIGHT, MAX_HULL, ACES, difficulty, repairNote, seededRandom } from "../src/ace_of_the_front/static/engine.mjs";

test("debrief repair note matches the hull actually restored", () => {
  assert.match(repairNote(MAX_HULL), /no repairs needed/);
  assert.match(repairNote(MAX_HULL - 1), /fully repair/);
  assert.match(repairNote(MAX_HULL - 2), /fully repair/);
  assert.match(repairNote(MAX_HULL - 3), /repair 2 hull points/);
});

function advance(game, seconds, input = {}) {
  for (let i = 0; i < Math.ceil(seconds * 120); i += 1) {
    game.step(1 / 120, typeof input === "function" ? input(game) : input);
  }
}

function quietGame() {
  const game = new Game(seededRandom());
  game.launch();
  game.enemyTimer = 1000;
  game.balloonTimer = 1000;
  game.config.duration = 1000;
  game.player.invulnerable = 0;
  return game;
}

test("altitude is bounded, terrain damages once during the grace period, and pause freezes play", () => {
  const game = quietGame();
  advance(game, 2, { up: true });
  assert.equal(game.player.y, 32);
  assert.equal(game.health, 5);
  advance(game, 1.7, { down: true });
  assert.equal(game.health, 4);
  assert.ok(game.player.y < HEIGHT - 80);
  game.togglePause();
  const snapshot = JSON.stringify(game);
  advance(game, 2, { down: true, fire: true });
  assert.equal(JSON.stringify(game), snapshot);
});

test("holding fire destroys armored aircraft and awards points only once", () => {
  const game = quietGame();
  game.spawnEnemy();
  Object.assign(game.enemies[0], { x: 260, y: 310, baseY: 310, phase: 0, hp: 2, armored: true, fireTimer: 100 });
  advance(game, 0.3, { fire: true });
  assert.equal(game.enemies.length, 0);
  assert.equal(game.score, 175);
  advance(game, 0.5, { fire: true });
  assert.equal(game.score, 175);
});

test("sustained fire overheats, cannot bypass the lock with taps, and recovers even while held", () => {
  const game = quietGame();
  advance(game, 1.3, { fire: true });
  assert.equal(game.player.overheated, true);
  assert.equal(game.events.filter((event) => event.type === "shot").length, 8);
  advance(game, 1, (g) => ({ fire: Math.floor(g.scroll) % 2 === 0 }));
  assert.equal(game.events.filter((event) => event.type === "shot").length, 8);
  assert.equal(game.player.overheated, true);
  advance(game, 3.5, { fire: true });
  assert.ok(game.events.some((event) => event.type === "gunReady"));
  assert.ok(game.events.filter((event) => event.type === "shot").length > 8);
});

test("controlled bursts avoid a jam; cooling freezes on pause and resets on retry", () => {
  const game = quietGame();
  for (let i = 0; i < 10; i += 1) {
    advance(game, 0.4, { fire: true });
    advance(game, 1.5);
  }
  assert.equal(game.events.filter((event) => event.type === "overheat").length, 0);
  advance(game, 0.4, { fire: true });
  const heat = game.player.heat;
  game.togglePause();
  advance(game, 5);
  assert.equal(game.player.heat, heat);
  game.togglePause();
  game.state = "gameover";
  game.launch();
  assert.equal(game.player.heat, 0);
  assert.equal(game.player.overheated, false);
  assert.ok(GUN.unlockHeat < GUN.heatPerShot * 2);
});

test("controlled bursts sustain higher firing output than a held trigger", () => {
  function shots(controlled) {
    const game = quietGame();
    advance(game, 30, (g) => ({ fire: !controlled || g.time % 2.2 < 0.6 }));
    return game.events.filter((event) => event.type === "shot").length;
  }
  assert.ok(shots(true) > shots(false));
});

test("a stationary held trigger cannot steamroll the opening patrol", () => {
  for (const seed of [1, 42, 1917]) {
    const game = new Game(seededRandom(seed));
    game.launch();
    advance(game, 180, { fire: true });
    assert.equal(game.state, "gameover", `seed ${seed}: ${game.state}`);
  }
});

test("balloon bodies damage the player; cables do not, and balloons stop friendly fire", () => {
  const game = quietGame();
  game.balloons.push({ x: 180, y: 130 });
  advance(game, 0.05);
  assert.equal(game.health, 5);
  game.player.y = 130;
  game.balloons[0].x = 180;
  advance(game, 0.05);
  assert.equal(game.health, 4);

  const blocked = quietGame();
  blocked.balloons.push({ x: 260, y: 310 });
  advance(blocked, 0.06, { fire: true });
  assert.equal(blocked.bullets.filter((bullet) => bullet.friendly).length, 0);
});

test("enemy gunfire and aircraft collisions respect the damage grace period", () => {
  const game = quietGame();
  const bullet = { x: 185, y: 310, vx: -200, vy: 0, friendly: false };
  game.bullets.push({ ...bullet }, { ...bullet });
  advance(game, 0.02);
  assert.equal(game.health, 4);
  assert.equal(game.bullets.length, 0);
  game.player.invulnerable = 0;
  game.spawnEnemy();
  Object.assign(game.enemies[0], { x: 180, baseY: 310, phase: 0 });
  advance(game, 0.02);
  assert.equal(game.health, 3);
  assert.equal(game.enemies.length, 0);
});

test("patrol transition clears hazards and gives an ace introduction before attacks", () => {
  const game = quietGame();
  game.config.duration = 0.05;
  game.balloons.push({ x: 700, y: 130 });
  game.spawnEnemy();
  advance(game, 0.06);
  assert.equal(game.state, "aceIntro");
  assert.equal(game.enemies.length, 0);
  assert.equal(game.balloons.length, 0);
  assert.equal(game.bullets.length, 0);
  advance(game, 2.85);
  assert.equal(game.state, "boss");
  assert.equal(game.bullets.length, 0);
});

test("a patrol-ending tick does not count a shot that the ace transition would erase", () => {
  const game = quietGame();
  game.time = game.config.duration - 1 / 240;
  game.player.heat = 1 - GUN.heatPerShot;
  game.step(1 / 120, { fire: true });
  assert.equal(game.state, "aceIntro");
  assert.equal(game.stats.shots, 0);
  assert.equal(game.stats.jams, 0);
  assert.equal(game.events.filter((event) => event.type === "shot").length, 0);
});

test("enemy fire is aimed from its muzzle at the player", () => {
  const game = quietGame();
  game.player.y = 100;
  game.spawnEnemy();
  Object.assign(game.enemies[0], { x: 700, baseY: 300, phase: 0, fireTimer: 0 });
  game.step(1 / 120);
  const bullet = game.bullets.find((item) => !item.friendly);
  const crossingY = bullet.y + bullet.vy / bullet.vx * (game.player.x - bullet.x);
  assert.ok(Math.abs(crossingY - game.player.y) < 1e-8);
});

for (const [level, count] of [[1, 1], [2, 3], [3, 3], [4, 5], [5, 2], [6, 3], [7, 3], [8, 2]]) {
  test(`ace ${level} advertises its locked trajectory and fires its signature pattern`, () => {
    const game = quietGame();
    game.level = level;
    game.config = difficulty(level);
    game.beginAce();
    game.state = "boss";
    game.boss.x = 865;
    game.boss.y = 300;
    game.prepareAttack();
    const warning = structuredClone(game.boss.warning);
    game.player.y = 100;
    advance(game, 0.7);
    assert.equal(game.bullets.length, 0, "no firing before the tell expires");
    assert.equal(game.boss.x, 865);
    assert.equal(game.boss.y, 300);
    advance(game, 0.7);
    assert.equal(game.bullets.length, count);
    if (level === 7) {
      advance(game, 0.5);
      assert.equal(game.bullets.length, 5, "Lark finishes the advertised five-lane sweep");
    }
    if (level === 6) {
      advance(game, 0.4);
      assert.equal(game.bullets.length, 6, "Hammer follows the first fan with a second locked fan");
    }
    for (const bullet of game.bullets) {
      const speed = Math.hypot(bullet.vx, bullet.vy);
      assert.ok(warning.angles.some((angle) =>
        Math.abs(Math.cos(angle) - bullet.vx / speed) < 1e-10
        && Math.abs(Math.sin(angle) - bullet.vy / speed) < 1e-10));
    }
    if (level === 4) {
      game.prepareAttack();
      assert.equal(game.boss.warning.angles.length, 1, "Baron alternates fan and aimed shots");
    }
  });
}

test("Wraith brackets leave a clear gap but alternate with a centre shot", () => {
  const game = quietGame();
  game.level = 5;
  game.beginAce();
  game.boss.x = 865;
  game.boss.y = game.player.y;
  game.prepareAttack();
  for (const angle of game.boss.warning.angles) {
    const y = game.boss.y + Math.tan(angle) * (game.player.x - game.boss.warning.x);
    assert.ok(Math.abs(y - game.player.y) > 60);
  }
  game.prepareAttack();
  assert.equal(game.boss.warning.kind, "aim");
  assert.deepEqual(game.boss.warning.angles, [Math.PI]);
});

test("every ace resumes continuous flight after frozen tells and bursts", () => {
  for (let level = 1; level <= ACES.length; level += 1) {
    const game = quietGame();
    game.level = level;
    game.config = difficulty(level);
    game.beginAce();
    game.state = "boss";
    game.boss.x = 865;
    game.player.invulnerable = 1000;
    for (let frame = 0; frame < 40 * 120; frame += 1) {
      const { x, y } = game.boss;
      game.step(1 / 120);
      assert.ok(Math.abs(game.boss.y - y) < 2, `ace ${level} jumped vertically`);
      assert.ok(Math.abs(game.boss.x - x) < 0.2, `ace ${level} jumped horizontally`);
    }
  }
});

test("no ace or veteran can be defeated by a stationary held trigger", () => {
  for (let level = 1; level <= ACES.length * 2; level += 1) {
    const game = quietGame();
    game.level = level;
    game.config = difficulty(level);
    game.beginAce();
    game.state = "boss";
    game.boss.x = 865;
    game.player.invulnerable = 0;
    advance(game, 180, { fire: true });
    assert.equal(game.state, "gameover", `ace ${level}: ${game.state}, hull ${game.health}`);
  }
});

test("winning banks score and repairs the next sortie; defeat retries only the current mission", () => {
  const game = quietGame();
  game.score = 200;
  game.health = 3;
  game.damage("gunfire");
  game.beginAce();
  game.state = "boss";
  game.boss.hp = 1;
  game.boss.x = 500;
  game.boss.y = 300;
  game.boss.warning = { x: 465, y: 300, angles: [Math.PI], remaining: 1, duration: 1 };
  game.bullets.push({ x: 480, y: 300, vx: 740, vy: 0, friendly: true });
  advance(game, 0.01);
  assert.equal(game.state, "debrief");
  assert.equal(game.bankedScore, 1450);
  game.launch();
  assert.equal(game.level, 2);
  assert.equal(game.health, 4);
  assert.equal(game.score, 1450);
  game.score += 300;
  game.health = 1;
  game.player.invulnerable = 0;
  game.damage("gunfire");
  assert.equal(game.state, "gameover");
  game.launch();
  assert.equal(game.level, 2);
  assert.equal(game.health, 5);
  assert.equal(game.score, 1450);
  assert.equal(game.time, 0);
  assert.equal(game.enemies.length, 0);
});

test("veteran pressure increases without unbounded speed, health, or spawn density", () => {
  const first = difficulty(1);
  const fourth = difficulty(4);
  const veteran = difficulty(12);
  assert.ok(fourth.enemyInterval < first.enemyInterval);
  assert.ok(fourth.aceHull > first.aceHull);
  assert.ok(veteran.bulletSpeed > fourth.bulletSpeed);
  assert.deepEqual(difficulty(1000), veteran);
});

function pilot(game) {
  const player = game.player;
  const target = game.state === "boss" ? game.boss : game.enemies.find((enemy) => enemy.x > player.x);
  const preferred = target?.y ?? 310;
  let destination = 310;
  let lowestCost = Infinity;
  for (let y = game.state === "boss" ? 85 : 225; y < Math.min(450, game.obstacleTop(player.x) - 30); y += 10) {
    let cost = Math.abs(y - preferred) * 0.7 + Math.abs(y - player.y) * 0.12;
    for (const bullet of game.bullets) {
      if (bullet.friendly || bullet.vx >= 0) continue;
      const arrival = (player.x - bullet.x) / bullet.vx;
      if (arrival < -0.06 || arrival > 1.2) continue;
      const impactY = bullet.y + bullet.vy * Math.max(0, arrival);
      cost += Math.max(0, 60 - Math.abs(y - impactY)) * 8;
    }
    for (const enemy of game.enemies) {
      if (Math.abs(enemy.x - player.x) < 140) cost += Math.max(0, 55 - Math.abs(y - enemy.y)) * 10;
    }
    const warning = game.boss?.warning;
    if (warning) {
      for (const angle of warning.angles) {
        const impactY = warning.y + Math.tan(angle) * (player.x - warning.x);
        cost += Math.max(0, 60 - Math.abs(y - impactY)) * 8;
      }
    }
    if (cost < lowestCost) { destination = y; lowestCost = cost; }
  }
  const aligned = target && Math.abs(player.y - target.y) < (game.state === "boss" ? 23 : 26);
  return { up: player.y > destination + 3, down: player.y < destination - 3, fire: aligned && player.heat < 0.7 };
}

function flyCampaign(era) {
  const game = new Game(seededRandom(1917), era);
  for (let level = 1; level <= ACES.length; level += 1) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      game.launch();
      advance(game, 155, pilot);
      if (game.state === "debrief") break;
      assert.equal(game.state, "gameover", `mission ${level} stalled: ace ${game.boss?.hp}`);
    }
    assert.equal(game.state, "debrief", `mission ${level}: ${game.state}, hull ${game.health}, ace ${game.boss?.hp}`);
    assert.ok(game.score >= 1000 + level * 250);
  }
}

test("a burst-firing pilot can clear WWI with bounded retries", () => flyCampaign("wwi"));
test("a burst-firing pilot can clear WWII with bounded retries", () => flyCampaign("wwii"));
test("a burst-firing pilot can clear Korea with bounded retries", () => flyCampaign("korea"));
test("a burst-firing pilot can clear Desert Storm with bounded retries", () => flyCampaign("desert"));

test("Korea has eight distinct rivals and snowy terrains without balloons or rings", () => {
  const game = new Game(seededRandom(), "korea");
  const classic = new Game();
  const calls = new Set();
  const terrains = new Set();
  const missions = new Set();
  for (let level = 1; level <= 8; level += 1) {
    game.level = classic.level = level;
    assert.equal(game.ace.pattern, classic.ace.pattern);
    calls.add(game.ace.short);
    terrains.add(game.sortie.terrain);
    missions.add(game.mission);
  }
  assert.equal(calls.size, 8);
  assert.equal(missions.size, 8);
  assert.equal(terrains.size, 3);
  assert.ok(difficulty(1, "korea").climbSpeed > difficulty(1, "wwii").climbSpeed);
  assert.ok(difficulty(1, "korea").climbSpeed < difficulty(1, "desert").climbSpeed);
  game.level = 1;
  game.launch();
  game.enemyTimer = 100;
  advance(game, 12);
  assert.equal(game.balloons.length, 0);
  assert.equal(game.gates.length, 0);
  game.level = 9;
  assert.equal(game.ace.short, "FALCON");
});

test("Korean terrain damages aircraft in each landscape", () => {
  for (const level of [1, 2, 3]) {
    const game = new Game(seededRandom(), "korea");
    game.level = level;
    game.launch();
    game.player.invulnerable = 0;
    game.player.y = game.obstacleTop(game.player.x);
    game.step(1 / 120);
    assert.equal(game.health, 4, `landscape ${game.sortie.terrain}`);
    assert.ok(game.player.y < game.obstacleTop(game.player.x));
  }
});

test("Desert Storm replaces balloons with optional cooling rings and clears them for duels", () => {
  const game = new Game(seededRandom(), "desert");
  game.launch();
  game.enemyTimer = 100;
  advance(game, 4);
  assert.equal(game.balloons.length, 0);
  assert.equal(game.gates.length, 1);
  game.player.y = game.gates[0].y;
  game.gates[0].x = game.player.x + 1;
  game.player.heat = 0.7;
  advance(game, 0.1);
  assert.equal(game.player.heat, 0);
  assert.equal(game.score, 150);
  assert.equal(game.gatesCleared, 1);
  game.gates.push({ x: 181, y: game.player.y + 33 });
  advance(game, 0.1);
  assert.equal(game.score, 150);
  assert.equal(game.health, 5);
  game.player.overheated = true;
  game.player.heat = 1;
  game.gates.push({ x: 181, y: game.player.y });
  advance(game, 0.1);
  assert.equal(game.player.overheated, true);
  assert.equal(game.score, 300);
  game.gates.push({ x: 700, y: 250 });
  game.beginAce();
  assert.equal(game.gates.length, 0);
  game.health = 1;
  game.player.invulnerable = 0;
  game.damage("gunfire");
  game.launch();
  assert.equal(game.gatesCleared, 0);
  assert.equal(game.score, 0);
});

test("WWII has distinct rivals and missions, familiar tells and faster movement", () => {
  const game = new Game(seededRandom(), "wwii");
  const classic = new Game();
  const calls = new Set();
  const terrains = new Set();
  for (let level = 1; level <= 8; level += 1) {
    game.level = classic.level = level;
    assert.notEqual(game.ace.name, classic.ace.name);
    assert.notEqual(game.mission, classic.mission);
    assert.equal(game.ace.pattern, classic.ace.pattern);
    calls.add(game.ace.short);
    terrains.add(game.sortie.terrain);
  }
  assert.equal(calls.size, 8);
  assert.equal(terrains.size, 3);
  game.level = classic.level = 9;
  game.launch();
  classic.launch();
  assert.equal(game.ace.short, "KESTREL");
  advance(game, 0.1, { down: true, fire: true });
  advance(classic, 0.1, { down: true, fire: true });
  assert.ok(game.player.y > classic.player.y);
  assert.ok(game.scroll > classic.scroll);
  assert.ok(game.bullets[0].x > classic.bullets[0].x);
  assert.ok(game.config.bulletSpeed > classic.config.bulletSpeed);
});

test("clean flight and accurate cool gunnery pay independently, only on victory", () => {
  for (const [hits, jams, damage, bonus] of [[4, 0, 0, 800], [3, 0, 0, 300], [5, 1, 1, 0], [4, 0, 1, 500]]) {
    const game = quietGame();
    game.beginAce();
    game.stats = { hits, shots: 10, jams, damage };
    assert.equal(game.bankedScore, 0);
    game.completeMission();
    assert.equal(game.bankedScore, 1250 + bonus);
    game.launch();
    assert.deepEqual(game.stats, { hits: 0, shots: 0, jams: 0, damage: 0 });
    assert.deepEqual(game.bonuses, []);
  }
});

test("the sortie report counts real rounds, balloon misses, damage and jams", () => {
  const game = quietGame();
  game.balloons.push({ x: 260, y: 310 });
  advance(game, 0.08, { fire: true });
  game.balloons = [];
  game.spawnEnemy();
  Object.assign(game.enemies[0], { x: 285, baseY: 310, phase: 0 });
  advance(game, 0.25, { fire: true });
  assert.equal(game.accuracy, 50);
  assert.equal(game.stats.hits, 1);
  game.damage("gunfire");
  game.damage("gunfire");
  advance(game, 1.2, { fire: true });
  assert.equal(game.stats.damage, 1);
  assert.equal(game.stats.jams, 1);
  assert.equal(game.stats.shots, 8);
});

test("WWII water, cliffs and trees change the safe low flight corridor", () => {
  const game = new Game(seededRandom(), "wwii");
  game.launch();
  game.scroll = 700;
  const sea = game.obstacleTop(game.player.x);
  game.scroll = 0;
  const cliff = game.obstacleTop(game.player.x);
  assert.ok(sea - cliff > 60);
  game.player.y = sea - 30;
  game.player.invulnerable = 0;
  game.step(1 / 120);
  assert.equal(game.health, 4);
  assert.ok(game.player.y < cliff);
  game.level = 2;
  game.scroll = 0;
  assert.ok(game.obstacleTop(665) < game.obstacleTop(510) - 20);
});
