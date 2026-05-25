import * as THREE from 'three';
import { generateTextures, BlockTextures } from './textures';
import { BlockType } from './blocks';
import { CHUNK_SIZE, CHUNK_HEIGHT, SEA_LEVEL, ChunkData, WorldGenerator, BIOME_NAMES, Biome, setSeed } from './worldgen';
import { setBlock, getBlock } from './worldgen';
import { buildChunkMesh } from './chunkMesh';
import { createPlayerState, PlayerState, stepPhysics, raycast } from './physics';
import { Inventory } from './inventory';
import { soundEngine } from './sounds';

const CHUNK_UNLOAD_DIST = 7;

export interface DroppedItem {
  block: BlockType;
  count: number;
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  pickupTimer: number;
}

export interface BreakAnimation {
  x: number; y: number; z: number;
  progress: number;
  mesh: THREE.Mesh;
  stage: number;
}

export interface GameState {
  player: PlayerState;
  inventory: Inventory;
  selectedHotbar: number;
  fps: number;
  biome: string;
  chunkCount: number;
  inInventory: boolean;
  paused: boolean;
  damageFade: number;
  droppedItems: DroppedItem[];
  breakAnim: BreakAnimation | null;
  breakProgress: number;
  currentBreakBlock: string | null;
}

export interface GameSettings {
  renderQuality: 'low' | 'medium' | 'high';
  sfxVolume: number;
  fov: number;
  renderDistance: number;
}

export const DEFAULT_SETTINGS: GameSettings = {
  renderQuality: 'medium',
  sfxVolume: 0.7,
  fov: 75,
  renderDistance: 4,
};

export class GameEngine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  tex: BlockTextures;
  gen: WorldGenerator;
  chunks: Map<string, ChunkData> = new Map();
  chunkMeshes: Map<string, { solid: THREE.Mesh | null; trans: THREE.Mesh | null }> = new Map();
  player: PlayerState;
  inventory: Inventory;
  selectedHotbar = 0;
  keys: Record<string, boolean> = {};
  mouseDX = 0; mouseDY = 0;
  mouseButtons: Record<number, boolean> = {};
  mouseJustPressed: Record<number, boolean> = {};
  pointerLocked = false;
  onStateUpdate?: (state: GameState) => void;
  private lastTime = 0;
  private fps = 0;
  private frameCount = 0;
  private fpsTimer = 0;
  private animFrame = 0;
  private inInventory = false;
  private paused = false;
  private damageFade = 0;
  private droppedItems: DroppedItem[] = [];
  private breakProgress = 0;
  private currentBreakBlock: string | null = null;
  private breakAnim: BreakAnimation | null = null;
  private itemMeshGeom: THREE.BoxGeometry;
  private itemMeshMats: Map<number, THREE.MeshLambertMaterial> = new Map();
  private hungerTimer = 0;
  private regenTimer = 0;
  private lastCX = 9999;
  private lastCZ = 9999;
  private chunkLoadTimer = 0;
  private outlineMesh: THREE.LineSegments | null = null;
  private settings: GameSettings;
  private isMoving = false;
  private breakSoundTimer = 0;

  constructor(canvas: HTMLCanvasElement, seed?: number, settings: GameSettings = DEFAULT_SETTINGS) {
    this.settings = settings;

    if (seed !== undefined) setSeed(seed);

    // Init sound
    soundEngine.init();
    soundEngine.setVolume(settings.sfxVolume);

    // Pixel ratio based on quality
    const pixelRatio = settings.renderQuality === 'low' ? 0.75
      : settings.renderQuality === 'medium' ? 1.0 : 1.5;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: settings.renderQuality === 'high',
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio * pixelRatio, 2));
    this.renderer.setClearColor(0x87ceeb);
    this.renderer.shadowMap.enabled = settings.renderQuality === 'high';

    this.scene = new THREE.Scene();
    const renderDist = settings.renderDistance;
    this.scene.fog = new THREE.Fog(0x87ceeb, renderDist * CHUNK_SIZE * 0.5, renderDist * CHUNK_SIZE * 0.85);

    this.camera = new THREE.PerspectiveCamera(
      settings.fov,
      canvas.clientWidth / canvas.clientHeight,
      0.05, 512
    );

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xfff8e7, 1.0);
    sun.position.set(100, 200, 80);
    this.scene.add(sun);
    const fillLight = new THREE.DirectionalLight(0xaaccff, 0.15);
    fillLight.position.set(-50, -100, -50);
    this.scene.add(fillLight);

    // Sky dome
    const skyGeo = new THREE.SphereGeometry(450, 8, 8);
    const skyMat = new THREE.MeshBasicMaterial({ color: 0x87ceeb, side: THREE.BackSide });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Block outline
    const outlineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.001, 1.001, 1.001));
    const outlineMat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 });
    this.outlineMesh = new THREE.LineSegments(outlineGeo, outlineMat);
    this.outlineMesh.visible = false;
    this.scene.add(this.outlineMesh);

    this.tex = generateTextures();
    this.gen = new WorldGenerator();
    this.inventory = new Inventory();
    this.player = createPlayerState(0, SEA_LEVEL + 20, 0);
    this.itemMeshGeom = new THREE.BoxGeometry(0.35, 0.35, 0.35);

    this.setupInput(canvas);
    this.findSpawn();
    this.startLoop();
  }

  private findSpawn() {
    const cx = 0, cz = 0;
    const chunk = this.getOrGenChunk(cx, cz);
    for (let y = CHUNK_HEIGHT - 1; y > 0; y--) {
      const bt = getBlock(chunk, 8, y, 8);
      if (bt !== BlockType.AIR && bt !== BlockType.WATER) {
        this.player.position.set(cx * CHUNK_SIZE + 8.5, y + 2, cz * CHUNK_SIZE + 8.5);
        this.player.fallHeight = this.player.position.y;
        return;
      }
    }
    this.player.position.set(8.5, SEA_LEVEL + 5, 8.5);
  }

  getOrGenChunk(cx: number, cz: number): ChunkData {
    const key = `${cx},${cz}`;
    if (!this.chunks.has(key)) {
      const data = this.gen.generateChunk(cx, cz);
      this.chunks.set(key, data);
    }
    return this.chunks.get(key)!;
  }

  private loadChunksAround(cx: number, cz: number) {
    const rd = this.settings.renderDistance;
    for (let dx = -rd - 1; dx <= rd + 1; dx++) {
      for (let dz = -rd - 1; dz <= rd + 1; dz++) {
        const x = cx + dx, z = cz + dz;
        const key = `${x},${z}`;
        if (!this.chunks.has(key)) {
          this.chunks.set(key, this.gen.generateChunk(x, z));
        }
      }
    }
    for (let dx = -rd; dx <= rd; dx++) {
      for (let dz = -rd; dz <= rd; dz++) {
        if (Math.abs(dx) > rd || Math.abs(dz) > rd) continue;
        const x = cx + dx, z = cz + dz;
        const key = `${x},${z}`;
        if (!this.chunkMeshes.has(key)) {
          this.buildChunkMesh(x, z);
        }
      }
    }
  }

  private buildChunkMesh(cx: number, cz: number) {
    const key = `${cx},${cz}`;
    const chunk = this.chunks.get(key);
    if (!chunk) return;

    const old = this.chunkMeshes.get(key);
    if (old) {
      if (old.solid) { this.scene.remove(old.solid); old.solid.geometry.dispose(); }
      if (old.trans) { this.scene.remove(old.trans); old.trans.geometry.dispose(); }
    }

    const neighbors = {
      px: this.chunks.get(`${cx + 1},${cz}`),
      nx: this.chunks.get(`${cx - 1},${cz}`),
      pz: this.chunks.get(`${cx},${cz + 1}`),
      nz: this.chunks.get(`${cx},${cz - 1}`),
    };

    const result = buildChunkMesh(chunk, neighbors, this.tex, cx, cz);
    if (result.solidMesh) this.scene.add(result.solidMesh);
    if (result.transparentMesh) this.scene.add(result.transparentMesh);
    this.chunkMeshes.set(key, { solid: result.solidMesh, trans: result.transparentMesh });
  }

  private rebuildChunkAt(wx: number, wz: number) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const lx = wx - cx * CHUNK_SIZE;
    const lz = wz - cz * CHUNK_SIZE;
    this.buildChunkMesh(cx, cz);
    if (lx === 0) this.buildChunkMesh(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.buildChunkMesh(cx + 1, cz);
    if (lz === 0) this.buildChunkMesh(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.buildChunkMesh(cx, cz + 1);
  }

  getWorldBlock(wx: number, wy: number, wz: number): BlockType {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return BlockType.AIR;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (!chunk) return BlockType.AIR;
    return getBlock(chunk, lx, wy, lz);
  }

  setWorldBlock(wx: number, wy: number, wz: number, type: BlockType) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const chunk = this.chunks.get(`${cx},${cz}`);
    if (!chunk) return;
    setBlock(chunk, lx, wy, lz, type);
    this.rebuildChunkAt(wx, wz);
  }

  private setupInput(canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', (e) => {
      if (this.keys[e.code]) return;
      this.keys[e.code] = true;
      if (e.code.startsWith('Digit')) {
        const n = parseInt(e.code.replace('Digit', '')) - 1;
        if (n >= 0 && n < 9) this.selectedHotbar = n;
      }
      if (e.code === 'KeyE') {
        this.inInventory = !this.inInventory;
        if (!this.inInventory && this.pointerLocked) {
          // keep locked
        } else if (this.inInventory) {
          document.exitPointerLock();
        }
      }
      if (e.code === 'Escape') {
        if (this.inInventory) {
          this.inInventory = false;
        } else {
          this.paused = !this.paused;
          if (this.paused) document.exitPointerLock();
        }
      }
      if (e.code === 'KeyQ') {
        this.dropSelectedItem();
      }
    });

    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    canvas.addEventListener('mousedown', (e) => {
      this.mouseButtons[e.button] = true;
      this.mouseJustPressed[e.button] = true;
      if (!this.pointerLocked && !this.inInventory && !this.paused) {
        canvas.requestPointerLock();
      }
    });

    canvas.addEventListener('mouseup', (e) => {
      this.mouseButtons[e.button] = false;
      if (e.button === 0) {
        this.breakProgress = 0;
        this.currentBreakBlock = null;
        if (this.breakAnim) {
          this.scene.remove(this.breakAnim.mesh);
          this.breakAnim.mesh.geometry.dispose();
          this.breakAnim = null;
        }
        this.breakSoundTimer = 0;
      }
    });

    canvas.addEventListener('mousemove', (e) => {
      if (this.pointerLocked) {
        this.mouseDX += e.movementX;
        this.mouseDY += e.movementY;
      }
    });

    canvas.addEventListener('wheel', (e) => {
      this.selectedHotbar = ((this.selectedHotbar + Math.sign(e.deltaY)) + 9) % 9;
    });

    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === canvas;
    });

    window.addEventListener('resize', () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    });

    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  private dropSelectedItem() {
    const hotbarIdx = 27 + this.selectedHotbar;
    const slot = this.inventory.slots[hotbarIdx];
    if (!slot?.block || slot.count === 0) return;
    const block = slot.block;
    this.inventory.removeBlock(hotbarIdx, 1);
    const dropPos = this.player.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    this.spawnDroppedItem(block, dropPos);
  }

  spawnDroppedItem(block: BlockType, pos: THREE.Vector3, count = 1) {
    if (!this.itemMeshMats.has(block)) {
      this.itemMeshMats.set(block, new THREE.MeshLambertMaterial({ color: this.getBlockColor(block) }));
    }
    const mesh = new THREE.Mesh(this.itemMeshGeom, this.itemMeshMats.get(block)!);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    const vel = new THREE.Vector3(
      (Math.random() - 0.5) * 4,
      3.5 + Math.random() * 2,
      (Math.random() - 0.5) * 4
    );
    this.droppedItems.push({ block, count, mesh, position: pos.clone(), velocity: vel, pickupTimer: 0.8 });
  }

  private getBlockColor(block: BlockType): number {
    const colors: Record<number, number> = {
      [BlockType.GRASS]: 0x55aa22, [BlockType.DIRT]: 0x886644,
      [BlockType.STONE]: 0x888888, [BlockType.SAND]: 0xddcc88,
      [BlockType.WATER]: 0x3355cc, [BlockType.LOG]: 0x664422,
      [BlockType.LEAVES]: 0x336622, [BlockType.SNOW]: 0xeeeeff,
      [BlockType.GRAVEL]: 0x999999, [BlockType.COAL_ORE]: 0x444455,
      [BlockType.IRON_ORE]: 0xbb9977, [BlockType.CACTUS]: 0x336633,
      [BlockType.BEDROCK]: 0x222222,
    };
    return colors[block] ?? 0x888888;
  }

  private getSurface(block: BlockType) {
    if (block === BlockType.GRASS) return 'grass';
    if (block === BlockType.DIRT) return 'dirt';
    if (block === BlockType.STONE || block === BlockType.COAL_ORE || block === BlockType.IRON_ORE || block === BlockType.BEDROCK) return 'stone';
    if (block === BlockType.SAND) return 'sand';
    if (block === BlockType.LOG) return 'wood';
    if (block === BlockType.GRAVEL) return 'gravel';
    return 'grass';
  }

  private updateDroppedItems(dt: number) {
    const toRemove: number[] = [];
    const t = Date.now() * 0.001;

    for (let i = 0; i < this.droppedItems.length; i++) {
      const item = this.droppedItems[i];
      if (item.pickupTimer > 0) item.pickupTimer -= dt;

      // Bob animation
      item.mesh.rotation.y = t * 2;
      item.mesh.position.set(
        item.position.x,
        item.position.y + Math.sin(t * 3 + i) * 0.1,
        item.position.z
      );

      // Physics
      item.velocity.y -= 22 * dt;
      item.position.x += item.velocity.x * dt;
      item.position.y += item.velocity.y * dt;
      item.position.z += item.velocity.z * dt;

      const bx = Math.floor(item.position.x);
      const by = Math.floor(item.position.y - 0.1);
      const bz = Math.floor(item.position.z);
      if (this.getWorldBlock(bx, by, bz) !== BlockType.AIR) {
        item.position.y = by + 1.1;
        item.velocity.y = Math.abs(item.velocity.y) * 0.3;
        if (item.velocity.y < 1) item.velocity.y = 0;
        item.velocity.x *= 0.7;
        item.velocity.z *= 0.7;
      }

      // Pickup
      if (item.pickupTimer <= 0) {
        const dist = item.position.distanceTo(this.player.position);
        if (dist < 1.5) {
          const added = this.inventory.addBlock(item.block, item.count);
          if (added) {
            soundEngine.playPickup();
            this.scene.remove(item.mesh);
            toRemove.push(i);
          }
        }
      }
    }

    for (let i = toRemove.length - 1; i >= 0; i--) {
      this.droppedItems.splice(toRemove[i], 1);
    }
  }

  private updateOutline() {
    if (!this.pointerLocked || this.inInventory || this.paused) {
      if (this.outlineMesh) this.outlineMesh.visible = false;
      return;
    }
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));
    if (hit && this.outlineMesh) {
      this.outlineMesh.visible = true;
      this.outlineMesh.position.set(hit.pos.x + 0.5, hit.pos.y + 0.5, hit.pos.z + 0.5);
    } else if (this.outlineMesh) {
      this.outlineMesh.visible = false;
    }
  }

  private handleBreaking(dt: number) {
    if (!this.pointerLocked || this.inInventory || this.paused) return;
    if (!this.mouseButtons[0]) return;

    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));

    if (!hit) {
      this.breakProgress = 0;
      this.currentBreakBlock = null;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh);
        this.breakAnim.mesh.geometry.dispose();
        this.breakAnim = null;
      }
      return;
    }

    const bkey = `${hit.pos.x},${hit.pos.y},${hit.pos.z}`;
    if (bkey !== this.currentBreakBlock) {
      this.breakProgress = 0;
      this.currentBreakBlock = bkey;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh);
        this.breakAnim.mesh.geometry.dispose();
        this.breakAnim = null;
      }

      // Create crack overlay mesh with better shader-like approach
      const geo = new THREE.BoxGeometry(1.02, 1.02, 1.02);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0,
        depthTest: true,
        wireframe: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(hit.pos.x + 0.5, hit.pos.y + 0.5, hit.pos.z + 0.5);
      this.scene.add(mesh);
      this.breakAnim = { x: hit.pos.x, y: hit.pos.y, z: hit.pos.z, progress: 0, mesh, stage: 0 };
      this.breakSoundTimer = 0;
    }

    const blockType = hit.blockType;
    const hardness = this.getHardness(blockType);
    if (hardness >= 999) return;

    this.breakProgress += dt;

    // Play break sound periodically while mining
    this.breakSoundTimer += dt;
    if (this.breakSoundTimer > 0.35) {
      this.breakSoundTimer = 0;
      soundEngine.playBlockBreak(blockType);
    }

    const progress = Math.min(1, this.breakProgress / hardness);

    if (this.breakAnim) {
      this.breakAnim.progress = progress;
      const newStage = Math.floor(progress * 10);

      if (newStage !== this.breakAnim.stage) {
        this.breakAnim.stage = newStage;
        // Rebuild crack mesh with canvas texture for each stage
        const crackCanvas = document.createElement('canvas');
        crackCanvas.width = 16; crackCanvas.height = 16;
        const ctx = crackCanvas.getContext('2d')!;

        // Draw progressive cracks
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.clearRect(0, 0, 16, 16);

        const crackOpacity = progress * 0.85;
        ctx.strokeStyle = `rgba(0,0,0,${crackOpacity})`;
        ctx.lineWidth = 1;

        // Draw cracks progressively
        const numCracks = Math.floor(progress * 8) + 1;
        for (let c = 0; c < numCracks; c++) {
          const seed = c * 7919;
          const sx = ((seed * 1664525 + 1013904223) & 0xffff) % 16;
          const sy = ((seed * 22695477 + 1) & 0xffff) % 16;
          const ex = ((seed * 6364136223846793005 + 1442695040888963407) & 0xffff) % 16;
          const ey = ((seed * 1103515245 + 12345) & 0xffff) % 16;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }

        const crackTex = new THREE.CanvasTexture(crackCanvas);
        const oldMat = this.breakAnim.mesh.material as THREE.MeshBasicMaterial;
        this.breakAnim.mesh.material = new THREE.MeshBasicMaterial({
          map: crackTex,
          transparent: true,
          opacity: crackOpacity,
          depthTest: true,
          depthWrite: false,
        });
        oldMat.dispose();
      }

      // Vibration shake effect
      const shake = Math.sin(Date.now() * 0.05) * progress * 0.025;
      const sc = 1.0 + progress * 0.04;
      this.breakAnim.mesh.scale.set(sc, sc, sc);
      this.breakAnim.mesh.position.set(
        hit.pos.x + 0.5 + shake,
        hit.pos.y + 0.5 + shake * 0.5,
        hit.pos.z + 0.5 + shake
      );
    }

    if (this.breakProgress >= hardness) {
      soundEngine.playBlockBreak(blockType);
      this.setWorldBlock(hit.pos.x, hit.pos.y, hit.pos.z, BlockType.AIR);
      const drop = this.getDrop(blockType);
      if (drop !== BlockType.AIR) {
        this.spawnDroppedItem(drop, new THREE.Vector3(hit.pos.x + 0.5, hit.pos.y + 1.0, hit.pos.z + 0.5));
      }
      this.breakProgress = 0;
      this.currentBreakBlock = null;
      this.breakSoundTimer = 0;
      if (this.breakAnim) {
        this.scene.remove(this.breakAnim.mesh);
        this.breakAnim.mesh.geometry.dispose();
        this.breakAnim = null;
      }
    }
  }

  private handlePlacing() {
    if (!this.pointerLocked || this.inInventory || this.paused) return;
    if (!this.mouseJustPressed[2]) return;
    this.mouseJustPressed[2] = false;

    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    const hit = raycast(this.camera.position, dir, 5, (x, y, z) => this.getWorldBlock(x, y, z));
    if (!hit) return;

    const placeX = hit.pos.x + hit.normal.x;
    const placeY = hit.pos.y + hit.normal.y;
    const placeZ = hit.pos.z + hit.normal.z;

    const px = this.player.position;
    const pMinX = px.x - 0.3, pMaxX = px.x + 0.3;
    const pMinY = px.y, pMaxY = px.y + 1.8;
    const pMinZ = px.z - 0.3, pMaxZ = px.z + 0.3;

    if (placeX + 1 > pMinX && placeX < pMaxX &&
        placeY + 1 > pMinY && placeY < pMaxY &&
        placeZ + 1 > pMinZ && placeZ < pMaxZ) return;

    const block = this.inventory.getSelectedBlock(this.selectedHotbar);
    if (block === null) return;

    const hotbarIdx = 27 + this.selectedHotbar;
    if (!this.inventory.removeBlock(hotbarIdx, 1)) return;

    this.setWorldBlock(placeX, placeY, placeZ, block);
    soundEngine.playBlockPlace(block);
  }

  private getHardness(block: BlockType): number {
    const h: Record<number, number> = {
      [BlockType.GRASS]: 0.45, [BlockType.DIRT]: 0.4,
      [BlockType.STONE]: 1.4, [BlockType.SAND]: 0.45,
      [BlockType.LOG]: 0.9, [BlockType.LEAVES]: 0.15,
      [BlockType.SNOW]: 0.2, [BlockType.GRAVEL]: 0.5,
      [BlockType.COAL_ORE]: 2.0, [BlockType.IRON_ORE]: 2.5,
      [BlockType.CACTUS]: 0.25, [BlockType.BEDROCK]: 9999,
    };
    return h[block] ?? 1.0;
  }

  private getDrop(block: BlockType): BlockType {
    switch (block) {
      case BlockType.GRASS: return BlockType.DIRT;
      case BlockType.LEAVES: return Math.random() < 0.05 ? BlockType.LOG : BlockType.AIR;
      default: return block;
    }
  }

  private loop(time: number) {
    this.animFrame = requestAnimationFrame(t => this.loop(t));
    const dt = Math.min((time - this.lastTime) / 1000, 0.05);
    this.lastTime = time;

    this.frameCount++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    if (!this.paused && !this.inInventory) {
      const sens = 0.0018;
      const euler = new THREE.Euler(0, 0, 0, 'YXZ');
      euler.setFromQuaternion(this.camera.quaternion);
      euler.y -= this.mouseDX * sens;
      euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, euler.x - this.mouseDY * sens));
      this.camera.quaternion.setFromEuler(euler);
      this.mouseDX = 0;
      this.mouseDY = 0;

      const input = {
        forward: (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0),
        right: (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0),
        jump: !!this.keys['Space'],
        sprint: !!this.keys['ShiftLeft'] || !!this.keys['ShiftRight'],
        sneak: !!this.keys['ControlLeft'] || !!this.keys['ControlRight'],
      };

      const result = stepPhysics(this.player, input, this.camera, (x, y, z) => this.getWorldBlock(x, y, z), dt);

      if (result.damage > 0) {
        this.player.health = Math.max(0, this.player.health - result.damage);
        this.damageFade = 1.0;
        soundEngine.playDamage();
        if (this.player.health <= 0) this.player.dead = true;
      }

      if (this.damageFade > 0) this.damageFade = Math.max(0, this.damageFade - dt * 1.5);

      // Footsteps
      const moving = input.forward !== 0 || input.right !== 0;
      this.isMoving = moving && this.player.onGround;
      if (this.isMoving) {
        const belowBlock = this.getWorldBlock(
          Math.floor(this.player.position.x),
          Math.floor(this.player.position.y - 0.2),
          Math.floor(this.player.position.z)
        );
        const surface = this.getSurface(belowBlock) as any;
        soundEngine.tickFootsteps(dt, true, surface, this.player.inWater);
      } else {
        soundEngine.tickFootsteps(dt, false, 'grass', false);
      }

      // Hunger
      this.hungerTimer += dt;
      if (this.hungerTimer > 30) {
        this.hungerTimer = 0;
        if (this.player.hunger > 0) this.player.hunger--;
        if (this.player.hunger === 0 && this.player.health > 2) {
          this.player.health = Math.max(2, this.player.health - 1);
          this.damageFade = 0.5;
        }
      }

      // Regen
      if (this.player.hunger >= 18 && this.player.health < 20) {
        this.regenTimer += dt;
        if (this.regenTimer > 0.4) {
          this.regenTimer = 0;
          this.player.health = Math.min(20, this.player.health + 1);
        }
      }

      this.camera.position.set(
        this.player.position.x,
        this.player.position.y + 1.62,
        this.player.position.z
      );

      this.handleBreaking(dt);
      this.handlePlacing();
      this.updateDroppedItems(dt);

      const cx = Math.floor(this.player.position.x / CHUNK_SIZE);
      const cz = Math.floor(this.player.position.z / CHUNK_SIZE);
      this.chunkLoadTimer += dt;
      if (this.chunkLoadTimer > 0.15 || cx !== this.lastCX || cz !== this.lastCZ) {
        this.chunkLoadTimer = 0;
        if (cx !== this.lastCX || cz !== this.lastCZ) {
          this.lastCX = cx;
          this.lastCZ = cz;
          this.loadChunksAround(cx, cz);

          for (const [key, meshes] of this.chunkMeshes) {
            const [kcx, kcz] = key.split(',').map(Number);
            const d = Math.max(Math.abs(kcx - cx), Math.abs(kcz - cz));
            if (d > CHUNK_UNLOAD_DIST) {
              if (meshes.solid) { this.scene.remove(meshes.solid); meshes.solid.geometry.dispose(); }
              if (meshes.trans) { this.scene.remove(meshes.trans); meshes.trans.geometry.dispose(); }
              this.chunkMeshes.delete(key);
            }
          }
        }
      }
    }

    this.updateOutline();
    this.mouseJustPressed = {};
    this.renderer.render(this.scene, this.camera);

    const biomeId = this.gen.getBiome(
      Math.floor(this.player.position.x),
      Math.floor(this.player.position.z)
    );
    const biomeName = BIOME_NAMES[biomeId as Biome] ?? 'Unknown';

    this.onStateUpdate?.({
      player: this.player,
      inventory: this.inventory,
      selectedHotbar: this.selectedHotbar,
      fps: this.fps,
      biome: biomeName,
      chunkCount: this.chunkMeshes.size,
      inInventory: this.inInventory,
      paused: this.paused,
      damageFade: this.damageFade,
      droppedItems: this.droppedItems,
      breakAnim: this.breakAnim,
      breakProgress: this.breakProgress,
      currentBreakBlock: this.currentBreakBlock,
    });
  }

  private startLoop() {
    this.loadChunksAround(0, 0);
    this.lastCX = 0;
    this.lastCZ = 0;
    this.lastTime = performance.now();
    this.animFrame = requestAnimationFrame(t => this.loop(t));
  }

  resume() {
    this.paused = false;
    this.inInventory = false;
  }

  destroy() {
    cancelAnimationFrame(this.animFrame);
    this.renderer.dispose();
    soundEngine.destroy();
    for (const m of this.chunkMeshes.values()) {
      if (m.solid) m.solid.geometry.dispose();
      if (m.trans) m.trans.geometry.dispose();
    }
  }
}
