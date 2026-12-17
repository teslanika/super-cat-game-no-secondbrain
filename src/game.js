/* ============================================================================
 * Pixel Mario-like — Level 1
 * Phaser 3 arcade-physics platformer. All sprites are generated at runtime from
 * tiny pixel grids (no external image files), so it runs by just opening
 * index.html — no build step, no node/npm required.
 * ========================================================================== */

const TILE = 48;          // on-screen size of one tile (16px art @ 3x)
const PX = 3;             // pixel scale for the generated art
const VIEW_W = 1024;
const VIEW_H = 14 * TILE; // 672

/* ---------------------------------------------------------------------------
 * The level. Each string is one row of 16x16 tiles, drawn top -> bottom.
 * Legend:
 *   X ground   B brick   ? coin-block   ! mushroom-block   P/p pipe (top/body)
 *   o coin     g goomba  k koopa        C cloud (deco)     = = floating platform
 *   F flag(goal)        (space) empty
 * ------------------------------------------------------------------------- */
const LEVEL = [
  "                                                                                ",
  "        C                         C                                     C       ",
  "                                                                                ",
  "              o o o                       ? B ? B                               ",
  "                            ? ! ?                                  o o o         ",
  "      C                                              C                      F    ",
  "                   = = =                                        B B B B B   F    ",
  "                                       o   o                                F    ",
  "              ?            k                      g        ==               F    ",
  "                                                                            F    ",
  "                    g              P                      g      P          F    ",
  "          g      o o o            pp        B B B        o o    pp      g    F    ",
  "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
];
const COLS = LEVEL[0].length;
const WORLD_W = COLS * TILE;
const WORLD_H = LEVEL.length * TILE;

/* --- pixel-art palettes & grids (16x16, '.'/' ' = transparent) ------------ */
const P = {
  // shared colors
  k: 0x000000, w: 0xffffff,
  // cat hero (orange tabby)
  a: 0xf2933c, A: 0xcf6a1f, i: 0xf26d9c,
  // mario (kept for reference / unused colors)
  r: 0xd11e1e, R: 0x8a1111, s: 0xf1b38a, S: 0xc98050, n: 0x5b3a1a, b: 0x1b4fd1, B: 0x12349a, y: 0x7a4a16,
  // goomba
  m: 0x9c5a2b, M: 0x6e3c17, t: 0xf2d9b0,
  // koopa
  g: 0x2fa84f, G: 0x1c7a35, O: 0xf6c343, l: 0xf2d9b0,
  // coin / qblock / brick / pipe / flag / cloud / ground
  o: 0xf6c343, O2: 0xc9962b,
  q: 0xf0a825, Q: 0xc07d12,
  u: 0xb5651d, U: 0x7d430f,
  p: 0x2fa84f, Pd: 0x1c7a35,
  c: 0xffffff, C: 0xd7e3ee,
  x: 0xc5742b, X: 0x8a4e1a, d: 0x6b3b12,
  f: 0x2fa84f, F: 0xffffff, pole: 0xcfcfcf,
};

function grid(lines) { return lines; }

const ART = {
  // --- Small Cat hero (16x16) ---------------------------------------------
  mario_small: {
    p: P, g: grid([
      "...k......k.....",
      "..kAk....kAk....",
      "..kaaaaaaaak....",
      "..kaaaaaaaak....",
      "..kakaaaakak....",
      "..kaaaaaaaak....",
      "..kawwiiwwak....",
      "..kawwwwwwak....",
      "..kaaaaaaaak....",
      ".kaaaaaaaaaak...",
      ".kaaaaaaaaaak.A.",
      ".kaaaaaaaaaak.A.",
      ".kaaaaaaaaaakAA.",
      ".kaaaaaaaaaak...",
      "..ww....ww......",
      "..kk....kk......",
    ]),
  },
  // --- Big Cat hero (16 wide x 24 tall) -----------------------------------
  mario_big: {
    p: P, g: grid([
      "...k......k.....",
      "..kAk....kAk....",
      "..kaaaaaaaak....",
      "..kaaaaaaaak....",
      "..kakaaaakak....",
      "..kaaaaaaaak....",
      "..kawwiiwwak....",
      "..kawwwwwwak....",
      "..kaaaaaaaak....",
      ".kaaaaaaaaaak...",
      ".kaaaaaaaaaak.A.",
      ".kaaaaaaaaaak.A.",
      ".kaaaaaaaaaakAA.",
      ".kaaaaaaaaaak...",
      ".kaAaaaaaaAak...",
      ".kaaaaaaaaaak...",
      ".kaAaaaaaaAak...",
      ".kaaaaaaaaaak...",
      ".kaaaaaaaaaak...",
      ".kkaaaaaaaakk...",
      "..kaaaaaaaak....",
      "..kaakaakaak....",
      "..ww....ww......",
      "..kk....kk......",
    ]),
  },
  // --- Goomba (гумба) ------------------------------------------------------
  goomba: {
    p: P, g: grid([
      "................",
      "....mmmmmmmm....",
      "..mmMMMMMMMMmm..",
      ".mmMMMMMMMMMMmm.",
      ".mMMwwMMMMwwMM m",
      "mMMMwkwMMwkwMMMm",
      "mMMMwkwMMwkwMMMm",
      "mMMMMMMMMMMMMMMm",
      "mMMMMMkkkkMMMMMm",
      "mMMMMMMMMMMMMMMm",
      ".mMMMMMMMMMMMMm.",
      "..mMMMMMMMMMMm..",
      "...ttt....ttt...",
      "..tttt....tttt..",
      "..ttt......ttt..",
      "................",
    ]),
  },
  // --- Koopa / turtle (черепаха) ------------------------------------------
  koopa: {
    p: P, g: grid([
      ".....OOOO.......",
      "....OllllO......",
      "....OlkllO......",
      "....OllllO......",
      ".....OlllOOO....",
      "......OlllllO...",
      "...gggOOOOOOO...",
      "..gGGGGGGGGGg...",
      ".gGGGgGGgGGGGg..",
      ".gGGGGGGGGGGGg..",
      ".gGGgGGGGgGGGg..",
      ".gGGGGGGGGGGGg..",
      "..ggGGGGGGGgg...",
      "...OO....OO.....",
      "..OOO....OOO....",
      "................",
    ]),
  },
  // --- Koopa shell ---------------------------------------------------------
  shell: {
    p: P, g: grid([
      "................",
      "................",
      "................",
      "....gggggg......",
      "..ggGGGGGGgg....",
      ".gGGGgGGgGGGg...",
      ".gGGGGGGGGGGg...",
      "gGGgGGGGgGGGGg..",
      "gGGGGGGGGGGGGg..",
      "gGGGGGGGGGGGGg..",
      ".gGGgGGGGgGGg...",
      ".ggGGGGGGGGgg...",
      ".. gggggggg.....",
      "................",
      "................",
      "................",
    ]),
  },
  // --- Coin (монета) -------------------------------------------------------
  coin: {
    p: P, g: grid([
      "......oooo......",
      "....ooO2O2oo....",
      "...ooO2..O2oo...",
      "..ooO2.oo.O2oo..",
      "..ooo.oo.ooo o..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "..ooO2.oo.O2oo..",
      "...ooO2..O2oo...",
      "....ooO2O2oo....",
      "......oooo......",
      "................",
    ]),
  },
  // --- Mushroom (гриб) -----------------------------------------------------
  mushroom: {
    p: P, g: grid([
      "................",
      "....rrrrrrrr....",
      "..rrwwrrrrwwrr..",
      ".rrwwwrrrrwwwrr.",
      ".rwwwrrrrrrwwwr.",
      "rrrrrrrrrrrrrrrr",
      "rwwrrrrrrrrrrwwr",
      "rrrrrrrrrrrrrrrr",
      ".rrrrrrrrrrrrrr.",
      "...ssssssssss...",
      "..sswwwwwwwwss..",
      "..swwwwwwwwwws..",
      "..swwwwwwwwwws..",
      "..sswwwwwwwwss..",
      "...ssssssssss...",
      "................",
    ]),
  },
  // --- Question block ------------------------------------------------------
  qblock: {
    p: P, g: grid([
      "kkkkkkkkkkkkkkkk",
      "kqqqqqqqqqqqqqqk",
      "kqQkkkkkkkkkkQqk",
      "kqkQQQQQQQQQQkqk",
      "kqkQQkkwwkkQQkqk",
      "kqkQkwwQQwwkQkqk",
      "kqkQkwQQQQwkQkqk",
      "kqkQQQkkwwkQQkqk",
      "kqkQQQQkwwkQQkqk",
      "kqkQQQQkwwkQQkqk",
      "kqkQQQQkkkkQQkqk",
      "kqkQQQQkwwkQQkqk",
      "kqkQQQQQQQQQQkqk",
      "kqQkkkkkkkkkkQqk",
      "kqqqqqqqqqqqqqqk",
      "kkkkkkkkkkkkkkkk",
    ]),
  },
  // --- Used (empty) block --------------------------------------------------
  usedblock: {
    p: P, g: grid([
      "kkkkkkkkkkkkkkkk",
      "kUUUUUUUUUUUUUUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUuuuuuuuuuuuuUk",
      "kUUUUUUUUUUUUUUk",
      "kkkkkkkkkkkkkkkk",
    ]),
  },
  // --- Brick ---------------------------------------------------------------
  brick: {
    p: P, g: grid([
      "kkkkkkkkkkkkkkkk",
      "kxxxxxxkxxxxxxxk",
      "kxxxxxxkxxxxxxxk",
      "kkkkkkkkkkkkkkkk",
      "kxxxkxxxxxxkxxxk",
      "kxxxkxxxxxxkxxxk",
      "kxxxkxxxxxxkxxxk",
      "kkkkkkkkkkkkkkkk",
      "kxxxxxxkxxxxxxxk",
      "kxxxxxxkxxxxxxxk",
      "kxxxxxxkxxxxxxxk",
      "kkkkkkkkkkkkkkkk",
      "kxxxkxxxxxxkxxxk",
      "kxxxkxxxxxxkxxxk",
      "kxxxkxxxxxxkxxxk",
      "kkkkkkkkkkkkkkkk",
    ]),
  },
  // --- Ground --------------------------------------------------------------
  ground: {
    p: P, g: grid([
      "xxxxxxxxxxxxxxxx",
      "xXxXxXxXxXxXxXxX",
      "xxxxxxxxxxxxxxxx",
      "xxxxxxxxxxxxxxxx",
      "xddxxxxddxxxxddx",
      "xddxxxxddxxxxddx",
      "xxxxxxxxxxxxxxxx",
      "xxxxxxxxxxxxxxxx",
      "ddxxxxddxxxxddxx",
      "ddxxxxddxxxxddxx",
      "xxxxxxxxxxxxxxxx",
      "xxxxxxxxxxxxxxxx",
      "xxddxxxxddxxxxdd",
      "xxddxxxxddxxxxdd",
      "xxxxxxxxxxxxxxxx",
      "xxxxxxxxxxxxxxxx",
    ]),
  },
  // --- Pipe top / body -----------------------------------------------------
  pipe_top: {
    p: P, g: grid([
      "kpppppppppppppppk".slice(0,16),
      "kpPdPpppppppppPdk".slice(0,16),
      "kppppppppppppppPk".slice(0,16),
      "kpPdPpppppppppPdk".slice(0,16),
      ".kpppppppppppppk.",
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdpk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdpk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdpk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdpk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kPdPdPdPdPdPdk.".slice(0,16),
    ]),
  },
  pipe_body: {
    p: P, g: grid([
      "..kpppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kpPdppppppPdk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
      "..kppppppppppppk.".slice(0,16),
    ]),
  },
  // --- Cloud (decoration) --------------------------------------------------
  cloud: {
    p: P, g: grid([
      "................",
      "......cccc......",
      "....ccccccccc...",
      "...cccccccccCc..",
      "..ccccccccccCCc.",
      ".cccccccccccCCCc",
      "cccccccccccccCCC",
      ".CCCCCCCCCCCCCC.",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
      "................",
    ]),
  },
  // --- Flag pole + flag ----------------------------------------------------
  flag: {
    p: P, g: grid([
      ".......pole.....".replace(/pole/,"kk").padEnd(16,"."),
      ".......kk.......",
      ".....FFkk.......",
      "....FFFkk.......",
      "...FFFFkk.......",
      "..FFFFFkk.......",
      ".FFFFFFkk.......",
      "..FFFFFkk.......",
      "...FFFFkk.......",
      "....FFFkk.......",
      ".....FFkk.......",
      ".......kk.......",
      ".......kk.......",
      ".......kk.......",
      ".......kk.......",
      ".......kk.......",
    ]),
  },
};

/* ---------------------------------------------------------------------------
 * Build a Phaser texture from a pixel grid.
 * ------------------------------------------------------------------------- */
function makeTexture(scene, key, def) {
  const { g, p } = def;
  const h = g.length;
  const w = g[0].length;
  const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
  for (let y = 0; y < h; y++) {
    const row = g[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ' || ch === undefined) continue;
      const color = p[ch];
      if (color === undefined) continue;
      gfx.fillStyle(color, 1);
      gfx.fillRect(x * PX, y * PX, PX, PX);
    }
  }
  gfx.generateTexture(key, w * PX, h * PX);
  gfx.destroy();
}

/* ========================================================================== */
class PlayScene extends Phaser.Scene {
  constructor() { super('play'); }

  preload() {
    for (const key in ART) makeTexture(this, key, ART[key]);
  }

  create() {
    this.score = 0;
    this.coins = 0;
    this.gameOver = false;

    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBackgroundColor('#5c94fc'); // classic sky blue

    // --- static groups ---
    this.solids = this.physics.add.staticGroup();     // ground, pipes
    this.bricks = this.physics.add.staticGroup();     // breakable-ish bricks
    this.qblocks = this.physics.add.staticGroup();    // ? and ! blocks
    this.platforms = this.physics.add.staticGroup();  // floating "=" platforms

    this.coinsGroup = this.physics.add.group({ allowGravity: false, immovable: true });
    this.goombas = this.physics.add.group();
    this.koopas = this.physics.add.group();
    this.powerups = this.physics.add.group();

    let playerStart = { x: TILE * 2, y: TILE * 10 };

    // --- parse the level grid ---
    for (let r = 0; r < LEVEL.length; r++) {
      const row = LEVEL[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        const x = c * TILE + TILE / 2;
        const y = r * TILE + TILE / 2;
        switch (ch) {
          case 'X': this.solids.create(x, y, 'ground'); break;
          case 'B': this.bricks.create(x, y, 'brick'); break;
          case '?': this.addQBlock(x, y, 'coin'); break;
          case '!': this.addQBlock(x, y, 'mushroom'); break;
          case '=': { const p = this.platforms.create(x, y, 'brick'); p.setTint(0x88c070); break; }
          case 'P': this.solids.create(x, y, 'pipe_top'); break;
          case 'p': this.solids.create(x, y, 'pipe_body'); break;
          case 'o': this.addCoin(x, y); break;
          case 'g': this.addGoomba(x, y); break;
          case 'k': this.addKoopa(x, y); break;
          case 'C': { const cl = this.add.image(x, y, 'cloud'); cl.setScrollFactor(0.6); cl.setDepth(-5); break; }
          case 'F': this.add.image(x, y, 'flag').setDepth(-1); break;
        }
      }
    }

    // --- player ---
    this.big = false;
    this.player = this.physics.add.sprite(playerStart.x, playerStart.y, 'mario_small');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(ART.mario_small.g[0].length * PX - 12, ART.mario_small.g.length * PX - 2);
    this.player.body.setOffset(6, 2);
    this.player.setDepth(10);
    this.invuln = 0;

    // goal x (last 'F' column)
    this.goalX = (LEVEL[0].indexOf('F') >= 0 ? LEVEL.map(l => l.lastIndexOf('F')).reduce((a, b) => Math.max(a, b), 0) : COLS - 2) * TILE;

    // --- colliders ---
    const world = [this.solids, this.bricks, this.qblocks, this.platforms];
    world.forEach(gr => {
      this.physics.add.collider(this.player, gr, (pl, block) => this.onBlockHit(pl, block, gr));
      this.physics.add.collider(this.goombas, gr);
      this.physics.add.collider(this.koopas, gr);
      this.physics.add.collider(this.powerups, gr);
    });

    this.physics.add.overlap(this.player, this.coinsGroup, this.collectCoin, null, this);
    this.physics.add.overlap(this.player, this.powerups, this.collectPower, null, this);
    this.physics.add.collider(this.player, this.goombas, this.hitEnemy, null, this);
    this.physics.add.collider(this.player, this.koopas, this.hitEnemy, null, this);

    // enemies turn around at ledges/walls
    this.physics.add.collider(this.goombas, this.goombas);
    this.physics.add.collider(this.koopas, this.koopas);

    // --- camera ---
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setDeadzone(220, 180);

    // --- input ---
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('Z,SPACE,SHIFT,R,LEFT,RIGHT,UP');
    this.input.keyboard.on('keydown-R', () => this.scene.restart());

    // --- HUD ---
    this.hud = this.add.text(16, 12, '', {
      fontFamily: 'Courier New, monospace', fontSize: '22px', color: '#ffffff',
      stroke: '#000000', strokeThickness: 4,
    }).setScrollFactor(0).setDepth(100);

    this.banner = this.add.text(VIEW_W / 2, VIEW_H / 2, '', {
      fontFamily: 'Courier New, monospace', fontSize: '40px', color: '#ffd166',
      stroke: '#000000', strokeThickness: 6, align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
  }

  /* ---- factory helpers ---- */
  addCoin(x, y) {
    const c = this.coinsGroup.create(x, y, 'coin');
    c.setDepth(1);
    this.tweens.add({ targets: c, y: y - 6, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return c;
  }

  addQBlock(x, y, contains) {
    const b = this.qblocks.create(x, y, 'qblock');
    b.contains = contains;   // 'coin' | 'mushroom'
    b.spent = false;
    b.homeY = y;
    return b;
  }

  addGoomba(x, y) {
    const g = this.goombas.create(x, y, 'goomba');
    g.setCollideWorldBounds(true);
    g.body.setSize(ART.goomba.g[0].length * PX - 6, 10).setOffset(3, ART.goomba.g.length * PX - 12);
    g.dir = -1;
    g.setVelocityX(60 * g.dir);
    g.setBounce(0, 0);
    return g;
  }

  addKoopa(x, y) {
    const k = this.koopas.create(x, y, 'koopa');
    k.setCollideWorldBounds(true);
    k.body.setSize(ART.koopa.g[0].length * PX - 10, ART.koopa.g.length * PX - 6).setOffset(5, 6);
    k.dir = -1;
    k.state = 'walk';     // 'walk' | 'shell' | 'slide'
    k.setVelocityX(55 * k.dir);
    return k;
  }

  /* ---- block interactions ---- */
  onBlockHit(player, block, group) {
    // hitting a ? block from below
    if (group === this.qblocks && player.body.blocked.up && !block.spent) {
      block.spent = true;
      block.setTexture('usedblock');
      this.bumpBlock(block);
      if (block.contains === 'mushroom') this.spawnMushroom(block.x, block.y - TILE);
      else { this.spawnBlockCoin(block.x, block.y - TILE); }
    }
    if (group === this.bricks && player.body.blocked.up) {
      this.bumpBlock(block);
      if (this.big) {
        // break the brick when big
        this.tweens.add({ targets: block, alpha: 0, scale: 0, duration: 150,
          onComplete: () => block.destroy() });
        this.score += 50;
      }
    }
  }

  bumpBlock(block) {
    const y0 = block.homeY ?? block.y;
    this.tweens.add({ targets: block, y: y0 - 10, duration: 80, yoyo: true,
      onComplete: () => { block.y = y0; block.refreshBody && block.refreshBody(); } });
  }

  spawnBlockCoin(x, y) {
    const c = this.add.image(x, y, 'coin').setDepth(2);
    this.score += 200; this.coins += 1;
    this.tweens.add({ targets: c, y: y - TILE, alpha: 0, duration: 450,
      onComplete: () => c.destroy() });
  }

  spawnMushroom(x, y) {
    const m = this.powerups.create(x, y, 'mushroom');
    m.setDepth(3);
    m.body.setSize(ART.mushroom.g[0].length * PX - 6, ART.mushroom.g.length * PX - 10).setOffset(3, 8);
    m.setVelocityX(80);
    m.setBounce(1, 0);
    m.setCollideWorldBounds(true);
  }

  /* ---- pickups ---- */
  collectCoin(player, coin) {
    coin.destroy();
    this.coins += 1; this.score += 100;
  }

  collectPower(player, power) {
    power.destroy();
    this.score += 1000;
    this.setBig(true);
  }

  setBig(big) {
    if (big === this.big) return;
    this.big = big;
    const bottom = this.player.body.bottom;
    if (big) {
      this.player.setTexture('mario_big');
      this.player.body.setSize(ART.mario_big.g[0].length * PX - 18, ART.mario_big.g.length * PX - 14);
      this.player.body.setOffset(9, 6);
    } else {
      this.player.setTexture('mario_small');
      this.player.body.setSize(ART.mario_small.g[0].length * PX - 12, ART.mario_small.g.length * PX - 2);
      this.player.body.setOffset(6, 2);
    }
    this.player.body.y = bottom - this.player.body.height;
    this.invuln = 1200;
  }

  /* ---- combat ---- */
  hitEnemy(player, enemy) {
    const stomped = player.body.velocity.y > 0 && player.body.bottom <= enemy.body.center.y + 8;

    // koopa in shell behaves specially
    if (this.koopas.contains(enemy) && enemy.state !== 'walk') {
      if (stomped) {
        // stop / nudge a sliding shell
        if (enemy.state === 'slide') { enemy.state = 'shell'; enemy.setVelocityX(0); }
        else { const d = player.x < enemy.x ? 1 : -1; enemy.state = 'slide'; enemy.setVelocityX(260 * d); }
        player.setVelocityY(-420);
        this.score += 100;
        return;
      } else {
        if (enemy.state === 'shell') { // kick a resting shell
          const d = player.x < enemy.x ? 1 : -1; enemy.state = 'slide'; enemy.setVelocityX(260 * d);
          return;
        }
        this.damagePlayer();            // running shell hurts
        return;
      }
    }

    if (stomped) {
      player.setVelocityY(-420);
      this.score += 100;
      if (this.koopas.contains(enemy)) {
        enemy.state = 'shell';
        enemy.setTexture('shell');
        enemy.setVelocityX(0);
        enemy.body.setSize(ART.shell.g[0].length * PX - 8, 30).setOffset(4, 16);
      } else {
        this.squash(enemy);
      }
    } else {
      this.damagePlayer();
    }
  }

  squash(enemy) {
    enemy.setVelocityX(0);
    enemy.body.enable = false;
    this.tweens.add({ targets: enemy, scaleY: 0.3, alpha: 0, duration: 200,
      onComplete: () => enemy.destroy() });
  }

  damagePlayer() {
    if (this.invuln > 0 || this.gameOver) return;
    if (this.big) { this.setBig(false); return; }
    this.die();
  }

  die() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.player.setTint(0xff4444);
    this.player.body.enable = false;
    this.player.setVelocity(0, -520);
    this.player.setCollideWorldBounds(false);
    this.banner.setText('ТЫ ПРОИГРАЛ\nнажми R');
  }

  win() {
    if (this.gameOver) return;
    this.gameOver = true;
    this.player.setVelocity(0, 0);
    this.player.body.enable = false;
    this.score += 2000;
    this.banner.setText('УРОВЕНЬ ПРОЙДЕН!\nнажми R');
  }

  /* ---- loop ---- */
  update(_, dt) {
    if (this.invuln > 0) {
      this.invuln -= dt;
      this.player.setAlpha((Math.floor(this.time.now / 80) % 2) ? 0.4 : 1);
    } else this.player.setAlpha(1);

    this.hud.setText(`SCORE ${String(this.score).padStart(6, '0')}   x${this.coins} монет` +
      (this.big ? '   [БОЛЬШОЙ]' : ''));

    // fell into a pit
    if (this.player.y > WORLD_H + 80 && !this.gameOver) this.die();
    if (this.gameOver) return;

    // reached the flag
    if (this.player.x >= this.goalX - TILE * 0.5) { this.win(); return; }

    // --- player movement ---
    const speed = (this.keys.SHIFT.isDown ? 300 : 190);
    const left = this.cursors.left.isDown || this.keys.LEFT.isDown;
    const right = this.cursors.right.isDown || this.keys.RIGHT.isDown;
    const jump = Phaser.Input.Keyboard.JustDown(this.keys.Z) ||
                 Phaser.Input.Keyboard.JustDown(this.keys.SPACE) ||
                 Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
                 Phaser.Input.Keyboard.JustDown(this.keys.UP);

    if (left) { this.player.setVelocityX(-speed); this.player.setFlipX(true); }
    else if (right) { this.player.setVelocityX(speed); this.player.setFlipX(false); }
    else this.player.setVelocityX(0);

    const onGround = this.player.body.blocked.down;
    if (jump && onGround) this.player.setVelocityY(-760);
    // variable jump height
    if (!this.cursors.up.isDown && !this.keys.Z.isDown && !this.keys.SPACE.isDown &&
        this.player.body.velocity.y < -250) {
      this.player.setVelocityY(-250);
    }

    // --- enemies: patrol & flip at walls ---
    this.goombas.children.iterate(g => {
      if (!g || !g.active) return;
      if (g.body.blocked.left) { g.dir = 1; }
      if (g.body.blocked.right) { g.dir = -1; }
      g.setVelocityX(60 * g.dir);
    });
    this.koopas.children.iterate(k => {
      if (!k || !k.active) return;
      if (k.state === 'walk') {
        if (k.body.blocked.left) k.dir = 1;
        if (k.body.blocked.right) k.dir = -1;
        k.setVelocityX(55 * k.dir);
        k.setFlipX(k.dir > 0);
      } else if (k.state === 'slide') {
        if (k.body.blocked.left) k.setVelocityX(260);
        if (k.body.blocked.right) k.setVelocityX(-260);
        // sliding shell kills goombas
        this.physics.overlap(k, this.goombas, (shell, gm) => this.squash(gm));
      }
    });

    // powerup bounce off walls
    this.powerups.children.iterate(m => {
      if (!m || !m.active) return;
      if (m.body.blocked.left) m.setVelocityX(80);
      if (m.body.blocked.right) m.setVelocityX(-80);
    });
  }
}

/* ========================================================================== */
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: VIEW_W,
  height: VIEW_H,
  backgroundColor: '#5c94fc',
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 2000 }, debug: false },
  },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [PlayScene],
};

new Phaser.Game(config);
