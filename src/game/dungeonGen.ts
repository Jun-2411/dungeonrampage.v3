import { FLOOR_PALETTES, MAX_FLOORS } from './constants';
import type {
  DestructibleProp,
  DungeonFloorData,
  EnemyEntity,
  EnemyKind,
  PropKind,
  RoomRect,
  TileKind,
  TorchLight,
} from './types';

const GRID_W = 42;
const GRID_H = 42;

export interface Rng {
  next: () => number;
}

export function createSeededRng(seed: number): Rng {
  let s = (seed >>> 0) || 123456789;
  return {
    next: () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    },
  };
}

function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng.next() * (max - min + 1)) + min;
}

function pickOne<T>(rng: Rng, arr: T[]): T {
  return arr[Math.floor(rng.next() * arr.length)];
}

export function isWalkableTile(tile: TileKind): boolean {
  return tile === 'floor' || tile === 'spikes' || tile === 'portal';
}

export function createArenaEnemy(
  id: number,
  kind: EnemyKind,
  x: number,
  y: number,
  threatScale: number,
  roomId: number,
  rng: Rng,
  forceElite?: boolean
): EnemyEntity {
  const hpScale = 1 + (threatScale - 1) * 0.45;
  const dmgScale = 1 + (threatScale - 1) * 0.22;
  const spdBonus = Math.min(0.65, (threatScale - 1) * 0.08);
  const eliteChance = Math.min(0.55, 0.24 + (threatScale - 1) * 0.04);
  const isElite = kind !== 'boss' && (forceElite ?? rng.next() < eliteChance);
  const eliteHpMult = isElite ? 2.65 : 1.0;
  const eliteDmgMult = isElite ? 1.38 : 1.0;

  switch (kind) {
    case 'skeleton': {
      const hp = Math.round(120 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Champion Bone Guard' : 'Crimson Marauder',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.44 : 0.35,
        speed: (3.05 + spdBonus) * (isElite ? 1.12 : 1.0),
        damage: Math.round(18 * dmgScale * eliteDmgMult),
        state: 'chase',
        stateTimer: 0,
        windupDuration: isElite ? 0.3 : 0.35,
        attackCooldown: 0.35 + rng.next() * 0.3,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
      };
    }
    case 'goblin': {
      const hp = Math.round(92 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Dread Skull Wisp' : 'Crypt Skull Fiend',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.4 : 0.32,
        speed: (3.25 + spdBonus) * (isElite ? 1.14 : 1.0),
        damage: Math.round(20 * dmgScale * eliteDmgMult),
        state: 'kite',
        stateTimer: 0,
        windupDuration: isElite ? 0.42 : 0.48,
        attackCooldown: 0.55 + rng.next() * 0.4,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
      };
    }
    case 'orc': {
      const hp = Math.round(285 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Plague Warlord' : 'Poison Hulk',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.54 : 0.45,
        speed: (2.45 + spdBonus * 0.8) * (isElite ? 1.14 : 1.0),
        damage: Math.round(30 * dmgScale * eliteDmgMult),
        state: 'chase',
        stateTimer: 0,
        windupDuration: isElite ? 0.48 : 0.56,
        attackCooldown: 0.65 + rng.next() * 0.35,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
      };
    }
    case 'cultist': {
      const hp = Math.round(165 * hpScale * eliteHpMult);
      return {
        id,
        kind,
        name: isElite ? 'Arch-Pyromancer' : 'Hellfire Pyromancer',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: rng.next() * Math.PI * 2,
        hp,
        maxHp: hp,
        radius: isElite ? 0.43 : 0.35,
        speed: (2.55 + spdBonus * 0.7) * (isElite ? 1.1 : 1.0),
        damage: Math.round(27 * dmgScale * eliteDmgMult),
        state: 'kite',
        stateTimer: 0,
        windupDuration: isElite ? 0.52 : 0.62,
        attackCooldown: 0.9 + rng.next() * 0.4,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: rng.next() * 4,
        deathTimer: 0,
        hasToken: false,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 0,
        roomId,
        isElite,
      };
    }
    case 'boss': {
      const hp = Math.round(1800 * hpScale);
      return {
        id,
        kind: 'boss',
        name: 'Lord Dinglepus',
        x,
        y,
        vx: 0,
        vy: 0,
        facing: Math.PI * 0.75,
        hp,
        maxHp: hp,
        radius: 0.65,
        speed: 2.75 + Math.min(0.4, (threatScale - 1) * 0.05),
        damage: Math.round(38 * dmgScale),
        state: 'chase',
        stateTimer: 0,
        windupDuration: 0.58,
        attackCooldown: 0.8,
        hitFlash: 0,
        squashX: 1,
        squashY: 1,
        gaitDist: 0,
        deathTimer: 0,
        hasToken: true,
        aimAngle: 0,
        targetX: x,
        targetY: y,
        phase: 1,
        roomId,
        isElite: true,
      };
    }
  }
}

function addPropCluster(
  props: DestructibleProp[],
  nextPropIdRef: { val: number },
  tiles: TileKind[][],
  kind: PropKind,
  cx: number,
  cy: number,
  count: number,
  rng: Rng
): void {
  for (let i = 0; i < count; i++) {
    const ox = (i % 3) * 0.95 + (rng.next() - 0.5) * 0.3;
    const oy = Math.floor(i / 3) * 0.95 + (rng.next() - 0.5) * 0.3;
    const px = cx + ox;
    const py = cy + oy;
    const tx = Math.floor(px);
    const ty = Math.floor(py);
    if (tx >= 3 && tx < GRID_W - 3 && ty >= 3 && ty < GRID_H - 3 && tiles[ty][tx] === 'floor') {
      props.push({
        id: nextPropIdRef.val++,
        kind,
        x: px,
        y: py,
        hp: kind === 'chest' ? 999 : kind === 'barrel' ? 24 : 18,
        maxHp: kind === 'chest' ? 999 : kind === 'barrel' ? 24 : 18,
        hitFlash: 0,
        opened: false,
      });
    }
  }
}

export function generateEndlessArena(seed: number, includeInitialBoss = false): DungeonFloorData {
  const rng = createSeededRng(seed + 7919);
  const palette = FLOOR_PALETTES[1];

  const tiles: TileKind[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => 'void' as TileKind)
  );
  // tileVariant encodes visual ground variation: 0..2 = sandy earth variants, 3 = weathered stone/bone decal
  const tileVariant: number[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => (rng.next() < 0.14 ? 3 : Math.floor(rng.next() * 3)))
  );
  // Pre-discover entire grand battlefield so minimap and sightlines feel open like classic arena
  const discovered: boolean[][] = Array.from({ length: GRID_H }, () =>
    Array.from({ length: GRID_W }, () => true)
  );

  // Carve main colossal open desert/crypt battlefield (x: 6..35, y: 6..35)
  for (let ty = 6; ty < GRID_H - 6; ty++) {
    for (let tx = 6; tx < GRID_W - 6; tx++) {
      tiles[ty][tx] = 'floor';
    }
  }

  // Carve 4 broad side/corner crypt gateways & irregular rocky alcoves around the perimeter
  const alcoves = [
    { x: 17, y: 3, w: 8, h: 4 },  // North spawn gate
    { x: 17, y: GRID_H - 7, w: 8, h: 4 }, // South spawn gate
    { x: 3, y: 17, w: 4, h: 8 },  // West spawn gate
    { x: GRID_W - 7, y: 17, w: 4, h: 8 }, // East spawn gate
  ];
  for (const alc of alcoves) {
    for (let ty = alc.y; ty < alc.y + alc.h; ty++) {
      for (let tx = alc.x; tx < alc.x + alc.w; tx++) {
        tiles[ty][tx] = 'floor';
      }
    }
  }

  // Sculpt natural jagged rock outcroppings strictly on the outer corners (keeping center wide open!)
  const cornerCuts = [
    { x: 6, y: 6, w: 3, h: 2 },
    { x: GRID_W - 9, y: 6, w: 3, h: 2 },
    { x: 6, y: GRID_H - 8, w: 3, h: 2 },
    { x: GRID_W - 9, y: GRID_H - 8, w: 3, h: 2 },
  ];
  for (const cut of cornerCuts) {
    for (let ty = cut.y; ty < cut.y + cut.h; ty++) {
      for (let tx = cut.x; tx < cut.x + cut.w; tx++) {
        if (rng.next() < 0.7) tiles[ty][tx] = 'void';
      }
    }
  }

  // Place perimeter ruined stone knight statues / monolith pillars strictly along the outer edge framing
  const pillarCoords = [
    [10, 10],
    [10, 12],
    [GRID_W - 11, 10],
    [GRID_W - 11, 12],
    [10, GRID_H - 11],
    [10, GRID_H - 13],
    [GRID_W - 11, GRID_H - 11],
    [GRID_W - 11, GRID_H - 13],
    [15, 7],
    [26, 7],
    [15, GRID_H - 8],
    [26, GRID_H - 8],
  ];
  for (const [px, py] of pillarCoords) {
    if (tiles[py]?.[px] === 'floor') {
      tiles[py][px] = 'pillar';
    }
  }

  // Wrap all walkable tiles & pillars with solid sandstone rock walls
  for (let y = 1; y < GRID_H - 1; y++) {
    for (let x = 1; x < GRID_W - 1; x++) {
      if (tiles[y][x] === 'void') {
        let touchesFloor = false;
        for (let dy = -1; dy <= 1 && !touchesFloor; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const nt = tiles[y + dy][x + dx];
            if (nt === 'floor' || nt === 'spikes' || nt === 'pillar') {
              touchesFloor = true;
              break;
            }
          }
        }
        if (touchesFloor) {
          tiles[y][x] = 'wall';
        }
      }
    }
  }

  const spawnX = GRID_W * 0.5;
  const spawnY = GRID_H * 0.5;

  // Logical sectors mapping the open arena (keeps compatibility with room structures)
  const rooms: RoomRect[] = [
    { id: 0, x: 17, y: 17, w: 8, h: 8, cx: spawnX, cy: spawnY, template: 'entry_courtyard', cleared: true, discovered: true },
    { id: 1, x: 17, y: 3, w: 8, h: 8, cx: 21, cy: 7, template: 'ossuary_hall', cleared: false, discovered: true },
    { id: 2, x: 17, y: GRID_H - 11, w: 8, h: 8, cx: 21, cy: GRID_H - 7, template: 'pillar_arena', cleared: false, discovered: true },
    { id: 3, x: 3, y: 17, w: 8, h: 8, cx: 7, cy: 21, template: 'cross_bridge', cleared: false, discovered: true },
    {
      id: 4,
      x: GRID_W - 11,
      y: 17,
      w: 8,
      h: 8,
      cx: GRID_W - 7,
      cy: 21,
      template: includeInitialBoss ? 'boss_sanctum' : 'vault_treasury',
      cleared: false,
      discovered: true,
    },
  ];

  // Decorative portal at far edge alcove (unused in endless mode, preserved for schema completeness)
  const portalX = GRID_W - 6.5;
  const portalY = Math.floor(GRID_H * 0.5) + 0.5;
  tiles[Math.floor(portalY)][Math.floor(portalX)] = 'portal';

  // Ring of warm torches illuminating the sandy ruins
  const torches: TorchLight[] = [];
  const torchCoords = [
    [13, 13], [28, 13], [13, 28], [28, 28],
    [17, 7], [24, 7], [17, 34], [24, 34],
    [7, 17], [7, 24], [34, 17], [34, 24],
    [21, 21],
  ];
  for (const [tx, ty] of torchCoords) {
    torches.push({ x: tx + 0.5, y: ty + 0.5, phase: rng.next() * Math.PI * 2 });
  }

  // Barrel & crate clusters + treasure chests just like the reference screenshot!
  const props: DestructibleProp[] = [];
  const nextPropId = { val: 1 };
  addPropCluster(props, nextPropId, tiles, 'barrel', 13.5, 25.5, 5, rng);
  addPropCluster(props, nextPropId, tiles, 'barrel', 26.5, 13.5, 4, rng);
  addPropCluster(props, nextPropId, tiles, 'crate', 14.5, 14.2, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'crate', 26.2, 26.5, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'urn', 19.5, 9.5, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'urn', 19.5, 31.5, 3, rng);
  addPropCluster(props, nextPropId, tiles, 'chest', 11.5, 21.0, 1, rng);
  addPropCluster(props, nextPropId, tiles, 'chest', 30.5, 21.0, 1, rng);

  // Populate initial endless swarm outside center spawn buffer!
  const enemies: EnemyEntity[] = [];
  let nextEnemyId = 1;
  const initialCount = 26;
  const enemyPool: EnemyKind[] = ['skeleton', 'skeleton', 'skeleton', 'goblin', 'orc', 'cultist'];

  for (let i = 0; i < initialCount; i++) {
    for (let attempt = 0; attempt < 25; attempt++) {
      const tx = randInt(rng, 7, GRID_W - 8);
      const ty = randInt(rng, 7, GRID_H - 8);
      if (tiles[ty][tx] === 'floor') {
        const ex = tx + 0.5;
        const ey = ty + 0.5;
        // Never spawn inside entry safe courtyard so hero has clean room on frame 1
        const inEntry =
          ex >= rooms[0].x && ex <= rooms[0].x + rooms[0].w && ey >= rooms[0].y && ey <= rooms[0].y + rooms[0].h;
        const nearProp = props.some((p) => Math.hypot(p.x - ex, p.y - ey) < 0.8);
        if (!inEntry && !nearProp && Math.hypot(ex - spawnX, ey - spawnY) >= 5.5) {
          const kind = pickOne(rng, enemyPool);
          enemies.push(createArenaEnemy(nextEnemyId++, kind, ex, ey, 1.0, 1 + (i % 4), rng));
          break;
        }
      }
    }
  }

  if (includeInitialBoss) {
    enemies.push(createArenaEnemy(nextEnemyId++, 'boss', rooms[4].cx - 2, rooms[4].cy, 1.4, 4, rng, true));
  }

  return {
    floorNumber: 1,
    themeName: palette.name,
    width: GRID_W,
    height: GRID_H,
    tiles,
    tileVariant,
    discovered,
    rooms,
    spawnX,
    spawnY,
    portalX,
    portalY,
    portalOpen: false,
    torches,
    props,
    enemies,
  };
}

export function generateDungeonFloor(floorNumber: number, seed: number): DungeonFloorData {
  const data = generateEndlessArena(seed + floorNumber * 131, floorNumber === MAX_FLOORS);
  const palette = FLOOR_PALETTES[floorNumber] ?? FLOOR_PALETTES[1];
  return {
    ...data,
    floorNumber,
    themeName: palette.name,
  };
}
