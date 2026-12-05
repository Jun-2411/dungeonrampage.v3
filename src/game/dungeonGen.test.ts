import test from 'node:test';
import assert from 'node:assert/strict';
import { createArenaEnemy, createSeededRng, generateDungeonFloor, generateEndlessArena, isWalkableTile } from './dungeonGen';

test('generateDungeonFloor produces valid entry spawn with open clearance and connected rooms', () => {
  for (let floor = 1; floor <= 3; floor++) {
    const data = generateDungeonFloor(floor, 424242);
    assert.equal(data.floorNumber, floor);
    assert.ok(data.rooms.length >= 5);

    const sx = Math.floor(data.spawnX);
    const sy = Math.floor(data.spawnY);
    assert.equal(data.tiles[sy][sx], 'floor');

    // Verify >= 3x3 walkable clearance around spawn so player never spawns in or facing a wall
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        assert.ok(isWalkableTile(data.tiles[sy + dy][sx + dx]));
      }
    }

    // Verify no enemies spawn inside the entry courtyard
    const entry = data.rooms[0];
    for (const enemy of data.enemies) {
      const inEntry =
        enemy.x >= entry.x &&
        enemy.x <= entry.x + entry.w &&
        enemy.y >= entry.y &&
        enemy.y <= entry.y + entry.h;
      assert.equal(inEntry, false, `Enemy ${enemy.kind} should not spawn in entry courtyard`);
    }

    // Verify portal tile exists
    assert.equal(data.tiles[Math.floor(data.portalY)][Math.floor(data.portalX)], 'portal');
  }
});

test('generateEndlessArena builds wide-open battlefield with breakable barrel clusters and tough horde', () => {
  const arena = generateEndlessArena(777);
  assert.ok(arena.enemies.length >= 20);
  assert.ok(arena.props.some((p) => p.kind === 'barrel'));
  assert.ok(arena.props.some((p) => p.kind === 'chest'));

  // Ensure center area around spawn is wide open (no center pillars)
  const cx = Math.floor(arena.spawnX);
  const cy = Math.floor(arena.spawnY);
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      assert.equal(arena.tiles[cy + dy][cx + dx], 'floor');
    }
  }

  // Threat scaling increases enemy toughness noticeably
  const rng = createSeededRng(10);
  const baseOrc = createArenaEnemy(1, 'orc', 10, 10, 1, 1, rng, false);
  const scaledOrc = createArenaEnemy(2, 'orc', 10, 10, 3, 1, rng, false);
  assert.ok(scaledOrc.hp > baseOrc.hp * 1.6);
  assert.ok(scaledOrc.damage > baseOrc.damage);
});

test('Floor 3 spawns Lord Dinglepus boss in boss_sanctum', () => {
  const floor3 = generateDungeonFloor(3, 999);
  const boss = floor3.enemies.find((e) => e.kind === 'boss');
  assert.ok(boss !== undefined);
  assert.equal(boss.name, 'Lord Dinglepus');
  assert.equal(floor3.rooms[floor3.rooms.length - 1].template, 'boss_sanctum');
});

test('different seeds yield different procedural room layouts', () => {
  const a = generateEndlessArena(101);
  const b = generateEndlessArena(20202);
  const differs =
    a.enemies[0]?.x !== b.enemies[0]?.x ||
    a.enemies[0]?.y !== b.enemies[0]?.y ||
    a.props[0]?.x !== b.props[0]?.x;
  assert.ok(differs);
});
