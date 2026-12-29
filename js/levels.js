// Level 1 – Neon Training Zone. Each phase is pure data; game.js runs it.
// Platform: { x, y, w, h, move?: { dx, dy, speed } }  (dx/dy = travel distance)
const G = 600; // ground line

const PHASES = [
  {
    name: 'PHASE 1 — BASIC MOVEMENT',
    desc: 'Run, jump and climb',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 1400, h: 200 },
      { x: 1560, y: G,   w: 700,  h: 200 },
      { x: 2420, y: G,   w: 400,  h: 200 },
      { x: 2600, y: 480, w: 180,  h: 24 },
      { x: 2900, y: G,   w: 900,  h: 200 },
      { x: 3050, y: 470, w: 160,  h: 24 },
      { x: 3300, y: 360, w: 160,  h: 24 },
      { x: 3550, y: 250, w: 220,  h: 24 },
      { x: 3900, y: G,   w: 300,  h: 200 },
      { x: 4350, y: G,   w: 900,  h: 200 },
    ],
    tutorial: [
      { x: 0,    t: 'MOVE',        s: 'Use  A / D  or  ← / →  to run' },
      { x: 1050, t: 'JUMP',        s: 'Press  SPACE / W / ↑  to jump the gap' },
      { x: 2200, t: 'HIGH JUMP',   s: 'Hold jump longer to go higher — tap for short hops' },
      { x: 2950, t: 'CLIMB',       s: 'Chain jumps up the platforms' },
      { x: 3800, t: 'LONG JUMP',   s: 'Build speed, then jump at the edge' },
      { x: 4500, t: 'EXIT PORTAL', s: 'Reach the portal to complete Phase 1' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1600, y: G }, { x: 2950, y: G }, { x: 3950, y: G }, { x: 4400, y: G }],
    orbs: [[700,540],[1480,470],[2000,540],[2700,420],[3130,410],[3380,300],[3660,190],[4060,450],[4800,540]],
    portal: { x: 5050, y: G - 120 },
  },
  {
    name: 'PHASE 2 — PLATFORM JUMPING',
    desc: 'Floating, shrinking and moving platforms',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 400, h: 200 },
      // floating hops
      { x: 560,  y: 560, w: 140, h: 24 },
      { x: 840,  y: 500, w: 120, h: 24 },
      { x: 1100, y: 420, w: 120, h: 24 },
      { x: 1360, y: 500, w: 120, h: 24 },
      { x: 1620, y: 560, w: 160, h: 24 },
      // horizontal mover
      { x: 1900, y: 520, w: 120, h: 24, move: { dx: 200, dy: 0, speed: 1.2 } },
      // rising staircase
      { x: 2320, y: 460, w: 120, h: 24 },
      { x: 2570, y: 380, w: 100, h: 24 },
      { x: 2800, y: 300, w: 100, h: 24 },
      // vertical mover
      { x: 3020, y: 260, w: 120, h: 24, move: { dx: 0, dy: 260, speed: 1.0 } },
      { x: 3300, y: 420, w: 120, h: 24 },
      // shrinking precision hops
      { x: 3560, y: 460, w: 90,  h: 24 },
      { x: 3790, y: 500, w: 70,  h: 24 },
      { x: 4010, y: 540, w: 60,  h: 24 },
      // final long mover
      { x: 4200, y: 560, w: 120, h: 24, move: { dx: 300, dy: 0, speed: 0.9 } },
      { x: 4750, y: G,   w: 600, h: 200 },
    ],
    tutorial: [
      { x: 0,    t: 'MIND THE VOID',   s: 'No floor here — falling sends you to the last checkpoint' },
      { x: 450,  t: 'PLATFORM HOPS',   s: 'Jump from platform to platform' },
      { x: 1780, t: 'MOVING PLATFORM', s: 'Wait for it to come close, then jump on — it carries you' },
      { x: 2250, t: 'GOING UP',        s: 'Hold jump for full height to climb' },
      { x: 2920, t: 'ELEVATOR',        s: 'Ride the lift and time your jump off' },
      { x: 3450, t: 'PRECISION',       s: 'Platforms shrink — tap jump for short, careful hops' },
      { x: 4100, t: 'FINAL RIDE',      s: 'Ride across and jump to the exit' },
    ],
    checkpoints: [
      { x: 80, y: G }, { x: 1640, y: 560 }, { x: 2330, y: 460 }, { x: 3310, y: 420 }, { x: 4020, y: 540 },
    ],
    orbs: [[630,500],[970,400],[1160,360],[1700,500],[2100,440],[2620,320],[3080,150],[3820,440],[4500,480]],
    portal: { x: 5150, y: G - 120 },
  },
];
