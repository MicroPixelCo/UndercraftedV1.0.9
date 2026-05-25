import * as THREE from 'three';
import { BlockType } from './blocks';
import { CHUNK_HEIGHT } from './worldgen';

const GRAVITY = -28;
const JUMP_SPEED = 9;
const PLAYER_HEIGHT = 1.8;
const PLAYER_WIDTH = 0.6;
const PLAYER_HALF = PLAYER_WIDTH / 2;
const MAX_FALL_SPEED = -50;
const WALK_SPEED = 5.5;
const SPRINT_SPEED = 9.0;
const SNEAK_SPEED = 2.0;
const AIR_CONTROL = 0.6;
const FRICTION = 12.0;
const AIR_FRICTION = 2.0;

const SAFE_FALL = 3.0;
const FALL_DAMAGE_PER_BLOCK = 0.5;

export interface PlayerState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  onGround: boolean;
  inWater: boolean;
  health: number;
  maxHealth: number;
  hunger: number;
  maxHunger: number;
  fallHeight: number;
  sprinting: boolean;
  sneaking: boolean;
  dead: boolean;
}

export function createPlayerState(spawnX: number, spawnY: number, spawnZ: number): PlayerState {
  return {
    position: new THREE.Vector3(spawnX, spawnY, spawnZ),
    velocity: new THREE.Vector3(0, 0, 0),
    onGround: false,
    inWater: false,
    health: 20,
    maxHealth: 20,
    hunger: 20,
    maxHunger: 20,
    fallHeight: spawnY,
    sprinting: false,
    sneaking: false,
    dead: false,
  };
}

type GetBlockFn = (wx: number, wy: number, wz: number) => BlockType;

function isSolidBlock(type: BlockType): boolean {
  return type !== BlockType.AIR && type !== BlockType.WATER && type !== BlockType.LEAVES;
}
function isLiquid(type: BlockType): boolean {
  return type === BlockType.WATER;
}

export function stepPhysics(
  state: PlayerState,
  input: { forward: number; right: number; jump: boolean; sprint: boolean; sneak: boolean },
  camera: THREE.Camera,
  getBlock: GetBlockFn,
  dt: number
): { damage: number } {
  if (state.dead) return { damage: 0 };

  const { velocity, position } = state;
  let damage = 0;

  state.sprinting = input.sprint && input.forward > 0;
  state.sneaking = input.sneak && state.onGround;

  const speed = state.sneaking ? SNEAK_SPEED : state.sprinting ? SPRINT_SPEED : WALK_SPEED;
  const control = state.onGround ? 1.0 : AIR_CONTROL;
  const friction = state.onGround ? FRICTION : AIR_FRICTION;

  const yaw = Math.atan2(
    -camera.getWorldDirection(new THREE.Vector3()).x,
    -camera.getWorldDirection(new THREE.Vector3()).z
  );
  const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));

  const moveDir = new THREE.Vector3();
  moveDir.addScaledVector(fwd, input.forward);
  moveDir.addScaledVector(right, input.right);
  if (moveDir.length() > 1) moveDir.normalize();

  if (state.inWater) {
    velocity.x += (moveDir.x * speed * 0.6 - velocity.x) * Math.min(1, friction * 0.5 * dt);
    velocity.z += (moveDir.z * speed * 0.6 - velocity.z) * Math.min(1, friction * 0.5 * dt);
    velocity.y += (GRAVITY * 0.15) * dt;
    velocity.y = Math.max(velocity.y, -3);
    if (input.jump) velocity.y = 2.5;
  } else {
    velocity.x += (moveDir.x * speed * control - velocity.x * control) * Math.min(1, friction * dt);
    velocity.z += (moveDir.z * speed * control - velocity.z * control) * Math.min(1, friction * dt);
    velocity.y = Math.max(velocity.y + GRAVITY * dt, MAX_FALL_SPEED);

    if (input.jump && state.onGround) {
      velocity.y = JUMP_SPEED;
      state.onGround = false;
    }

    if (state.onGround && moveDir.length() < 0.1) {
      velocity.x *= Math.max(0, 1 - friction * dt);
      velocity.z *= Math.max(0, 1 - friction * dt);
    }
  }

  if (velocity.y > 0) {
    state.fallHeight = position.y + PLAYER_HEIGHT;
  }

  const newPos = position.clone();

  newPos.x += velocity.x * dt;
  if (checkCollisionAxis(newPos, 'x', getBlock)) {
    velocity.x = 0;
    newPos.x = position.x;
  }

  newPos.z += velocity.z * dt;
  if (checkCollisionAxis(newPos, 'z', getBlock)) {
    velocity.z = 0;
    newPos.z = position.z;
    newPos.x = position.x + velocity.x * dt;
    if (checkCollisionAxis(newPos, 'x', getBlock)) {
      newPos.x = position.x;
      velocity.x = 0;
    }
  }

  const prevY = newPos.y;
  newPos.y += velocity.y * dt;
  const wasAboveGround = velocity.y < 0;
  if (checkCollisionAxis(newPos, 'y', getBlock)) {
    if (wasAboveGround && velocity.y < 0) {
      const fallen = state.fallHeight - newPos.y;
      if (fallen > SAFE_FALL) {
        damage = Math.floor((fallen - SAFE_FALL) * FALL_DAMAGE_PER_BLOCK);
      }
      state.fallHeight = newPos.y;
    }
    velocity.y = 0;
    newPos.y = prevY;
    state.onGround = true;
  } else {
    state.onGround = false;
  }

  newPos.y = Math.max(1.0, Math.min(CHUNK_HEIGHT - 2, newPos.y));
  position.copy(newPos);

  const waterCheck = getBlock(Math.floor(position.x), Math.floor(position.y), Math.floor(position.z));
  state.inWater = isLiquid(waterCheck);

  const gY = Math.floor(position.y - 0.05);
  let groundFound = false;
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (isSolidBlock(getBlock(Math.floor(position.x + dx * PLAYER_HALF), gY, Math.floor(position.z + dz * PLAYER_HALF)))) {
        groundFound = true;
      }
    }
  }
  state.onGround = groundFound;

  return { damage };
}

function checkCollisionAxis(pos: THREE.Vector3, _axis: string, getBlock: GetBlockFn): boolean {
  const bMinX = Math.floor(pos.x - PLAYER_HALF);
  const bMaxX = Math.floor(pos.x + PLAYER_HALF);
  const bMinZ = Math.floor(pos.z - PLAYER_HALF);
  const bMaxZ = Math.floor(pos.z + PLAYER_HALF);
  const bMinY = Math.floor(pos.y);
  const bMaxY = Math.floor(pos.y + PLAYER_HEIGHT - 0.01);

  for (let y = bMinY; y <= bMaxY; y++) {
    for (let x = bMinX; x <= bMaxX; x++) {
      for (let z = bMinZ; z <= bMaxZ; z++) {
        if (y < 0 || y >= CHUNK_HEIGHT) continue;
        const bt = getBlock(x, y, z);
        if (isSolidBlock(bt)) return true;
      }
    }
  }
  return false;
}

export function raycast(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  maxDist: number,
  getBlock: GetBlockFn
): { hit: boolean; pos: THREE.Vector3; normal: THREE.Vector3; blockType: BlockType } | null {
  const step = 0.05;
  const dir = direction.clone().normalize();
  let lastPos = origin.clone();

  for (let d = 0; d < maxDist; d += step) {
    const p = origin.clone().addScaledVector(dir, d);
    const bx = Math.floor(p.x);
    const by = Math.floor(p.y);
    const bz = Math.floor(p.z);
    const bt = getBlock(bx, by, bz);

    if (bt !== BlockType.AIR && bt !== BlockType.WATER) {
      const lastBx = Math.floor(lastPos.x);
      const lastBy = Math.floor(lastPos.y);
      const lastBz = Math.floor(lastPos.z);
      const normal = new THREE.Vector3(lastBx - bx, lastBy - by, lastBz - bz);
      return { hit: true, pos: new THREE.Vector3(bx, by, bz), normal, blockType: bt };
    }
    lastPos.copy(p);
  }
  return null;
}
