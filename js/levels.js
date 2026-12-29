// Level 1 – Neon Training Zone. Each phase is pure data; game.js runs it.
// Platform: { x, y, w, h, move?: { dx, dy, speed } }  (dx/dy = travel distance)
const G = 600; // ground line

// Levels group phases and set the visual theme. phase.level defaults to 0.
const LEVELS = [
  { name: 'NEON TRAINING ZONE',
    theme: { bg: ['#0b0221', '#1a0433'], grid: 'rgba(211,0,197,0.15)', void: 'rgba(255,42,109,0.25)' } },
  { name: 'ELECTRIC FACTORY',
    theme: { bg: ['#0a0a02', '#221c04'], grid: 'rgba(255,214,10,0.10)', void: 'rgba(255,214,10,0.25)', gears: true, sparks: true } },
  { name: 'CYBER CITY',
    theme: { bg: ['#040718', '#14052c'], grid: 'rgba(5,217,232,0.12)', void: 'rgba(5,217,232,0.25)', city: true } },
  { name: 'GRAVITY LAB',
    theme: { bg: ['#020e14', '#07222b'], grid: 'rgba(0,245,212,0.12)', void: 'rgba(0,245,212,0.25)', lab: true } },
  { name: 'FINAL DIMENSION',
    theme: { bg: ['#0d001a', '#240028'], grid: 'rgba(255,77,255,0.14)', void: 'rgba(255,77,255,0.30)', rift: true } },
];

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
  {
    // solid: 'on'  -> pink, only solid while the switch is ON
    // solid: 'off' -> green, only solid while the switch is OFF
    name: 'PHASE 3 — THE FIRST SWITCH',
    desc: 'Press switches to flip pink and green platforms',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 900, h: 200 },
      { x: 800,  y: 300, w: 40,  h: 300, solid: 'off' },   // first door
      { x: 1050, y: 560, w: 140, h: 24,  solid: 'on' },    // pink bridge
      { x: 1330, y: 520, w: 140, h: 24,  solid: 'on' },
      { x: 1600, y: G,   w: 500, h: 200 },
      { x: 2250, y: 520, w: 120, h: 24,  solid: 'on' },
      { x: 2500, y: 460, w: 160, h: 24 },                  // switch island
      { x: 2800, y: 400, w: 120, h: 24,  solid: 'off' },
      { x: 3050, y: 480, w: 160, h: 24 },
      { x: 3300, y: 540, w: 140, h: 24,  solid: 'off' },
      { x: 3550, y: G,   w: 800, h: 200 },
      { x: 3900, y: 300, w: 40,  h: 300, solid: 'off' },   // final door
    ],
    switches: [{ x: 500, y: G }, { x: 2570, y: 460 }, { x: 3700, y: G }],
    tutorial: [
      { x: 0,    t: 'SWITCH',        s: 'Stand on the switch and press  E  or  S / ↓  to flip it' },
      { x: 860,  t: 'PINK = ON',     s: 'Pink platforms are solid only while the switch is ON' },
      { x: 2150, t: 'GREEN = OFF',   s: 'Green platforms are solid only while the switch is OFF' },
      { x: 2480, t: 'FLIP IT BACK',  s: 'Flip the switch again — the green path appears' },
      { x: 3560, t: 'OPEN THE DOOR', s: 'One last switch to open the way out' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1650, y: G }, { x: 2520, y: 460 }, { x: 3600, y: G }],
    orbs: [[300,540],[1120,480],[1400,440],[2310,450],[2860,330],[3370,470],[4100,540]],
    portal: { x: 4200, y: G - 120 },
  },
  {
    // crumble: true            -> breaks 0.5s after you land, returns after 2.5s
    // blink: { on, off, offset } -> appears/vanishes on a timer (seconds)
    name: 'PHASE 4 — DISAPPEARING PLATFORMS',
    desc: 'Crumbling and blinking platforms',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 500, h: 200 },
      // crumbling run
      { x: 650,  y: 560, w: 120, h: 24, crumble: true },
      { x: 910,  y: 540, w: 120, h: 24, crumble: true },
      { x: 1170, y: 520, w: 120, h: 24, crumble: true },
      { x: 1430, y: 560, w: 120, h: 24, crumble: true },
      { x: 1700, y: G,   w: 400, h: 200 },
      // blinking wave (same cycle, staggered)
      { x: 2250, y: 540, w: 120, h: 24, blink: { on: 2, off: 1.2, offset: 0 } },
      { x: 2500, y: 480, w: 120, h: 24, blink: { on: 2, off: 1.2, offset: 1.0 } },
      { x: 2750, y: 420, w: 120, h: 24, blink: { on: 2, off: 1.2, offset: 2.0 } },
      { x: 3000, y: 460, w: 160, h: 24 },
      // mixed gauntlet
      { x: 3310, y: 400, w: 100, h: 24, crumble: true },
      { x: 3560, y: 460, w: 100, h: 24, blink: { on: 1.6, off: 1, offset: 0.5 } },
      { x: 3800, y: 520, w: 100, h: 24, crumble: true },
      { x: 4050, y: 560, w: 100, h: 24, crumble: true },
      { x: 4300, y: G,   w: 600, h: 200 },
    ],
    tutorial: [
      { x: 0,    t: 'CRUMBLING',    s: 'Cracked platforms break shortly after you land — keep moving!' },
      { x: 1600, t: 'BLINKING',     s: 'Purple platforms switch on and off — they flicker before vanishing' },
      { x: 2150, t: 'TIMING',       s: 'Watch the rhythm and jump when the next one appears' },
      { x: 3100, t: 'GAUNTLET',     s: 'Crumble + blink together — don\'t stop' },
      { x: 4350, t: 'EXIT PORTAL',  s: 'Well done — step into the portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1750, y: G }, { x: 3020, y: 460 }, { x: 4350, y: G }],
    orbs: [[840,480],[1100,460],[1360,460],[2310,480],[2560,420],[2810,360],[3360,340],[3850,460],[4600,540]],
    portal: { x: 4750, y: G - 120 },
  },
  {
    // ch: 'R' | 'Y' | 'B' -> each colour has its own independent switch state
    // portal.requires     -> portal stays locked until those channels are ON
    name: 'PHASE 5 — MULTIPLE SWITCHES',
    desc: 'Red, yellow and blue switches unlock the exit portal',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 700, h: 200 },
      // red bridge
      { x: 850,  y: 560, w: 140, h: 24, solid: 'on', ch: 'R' },
      { x: 1130, y: 520, w: 140, h: 24, solid: 'on', ch: 'R' },
      { x: 1420, y: G,   w: 500, h: 200 },
      { x: 1800, y: 300, w: 40,  h: 300, solid: 'off', ch: 'Y' },   // yellow door
      // yellow stairs up to the blue switch
      { x: 2070, y: 520, w: 120, h: 24, solid: 'on', ch: 'Y' },
      { x: 2320, y: 440, w: 120, h: 24, solid: 'on', ch: 'Y' },
      { x: 2570, y: 360, w: 200, h: 24 },
      // blue path down
      { x: 2920, y: 420, w: 120, h: 24, solid: 'on', ch: 'B' },
      { x: 3170, y: 500, w: 120, h: 24, solid: 'on', ch: 'B' },
      { x: 3420, y: G,   w: 400, h: 200 },
      // red-OFF path: turn red off to cross, then back on at the console
      { x: 3970, y: 560, w: 120, h: 24, solid: 'off', ch: 'R' },
      { x: 4240, y: 520, w: 120, h: 24, solid: 'off', ch: 'R' },
      { x: 4510, y: G,   w: 650, h: 200 },
    ],
    switches: [
      { x: 350,  y: G,   ch: 'R' },
      { x: 1550, y: G,   ch: 'Y' },
      { x: 2670, y: 360, ch: 'B' },
      { x: 3620, y: G,   ch: 'R' },
      { x: 4680, y: G,   ch: 'R' },   // console switch by the portal
    ],
    tutorial: [
      { x: 0,    t: 'COLOUR SWITCHES', s: 'Each colour has its own switch — red controls red platforms' },
      { x: 1420, t: 'YELLOW DOOR',     s: 'Find the yellow switch to open the door and raise the stairs' },
      { x: 2500, t: 'BLUE SWITCH',     s: 'Activate blue to build the path down' },
      { x: 3420, t: 'THINK AHEAD',     s: 'Hollow red platforms need RED OFF — flip it, cross, then turn it back on' },
      { x: 4510, t: 'EXIT PORTAL',     s: 'The portal opens only when RED, YELLOW and BLUE are all ON' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1450, y: G }, { x: 2600, y: 360 }, { x: 3450, y: G }, { x: 4550, y: G }],
    orbs: [[920,500],[1200,460],[2130,460],[2380,380],[2980,360],[3230,440],[4030,500],[4300,460]],
    portal: { x: 4950, y: G - 120, requires: ['R', 'Y', 'B'] },
  },

  // ================= LEVEL 2 — ELECTRIC FACTORY =================
  {
    // move:     { dx, dy, speed, phase? }  back-and-forth (phase = timing offset, radians)
    // orbit:    { r, speed, phase? }       spins in a circle around its x/y
    // ride:     { dx, dy, speed }          cargo lift: starts when stepped on (speed px/s)
    // conveyor: px/s                        belt pushes you (+ right, - left)
    level: 1,
    name: 'PHASE 6 — MOVING PLATFORMS',
    desc: 'Conveyors, pistons, gear wheels and cargo lifts',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 500, h: 200 },
      { x: 500,  y: G,   w: 600, h: 200, conveyor: -160 },               // belt against you
      { x: 1200, y: 560, w: 120, h: 24, move: { dx: 300, dy: 0, speed: 1.2 } },
      { x: 1750, y: G,   w: 300, h: 200 },
      // piston lifts in opposite rhythm
      { x: 2200, y: 300, w: 120, h: 24, move: { dx: 0, dy: 250, speed: 1.3 } },
      { x: 2450, y: 300, w: 120, h: 24, move: { dx: 0, dy: 250, speed: 1.3, phase: Math.PI } },
      { x: 2700, y: 300, w: 200, h: 24 },
      // gear wheels
      { x: 3030, y: 380, w: 110, h: 24, orbit: { r: 90, speed: 1.4 } },
      { x: 3330, y: 380, w: 110, h: 24, orbit: { r: 90, speed: 1.4, phase: Math.PI } },
      { x: 3600, y: G,   w: 150, h: 200 },
      { x: 3750, y: G,   w: 350, h: 200, conveyor: 200 },                // boost belt
      // cargo lift
      { x: 4250, y: 560, w: 140, h: 24, ride: { dx: 500, dy: -200, speed: 170 } },
      { x: 5000, y: 400, w: 600, h: 400 },
    ],
    tutorial: [
      { x: 0,    t: 'ELECTRIC FACTORY', s: 'Welcome to Level 2 — the machines never stop moving' },
      { x: 450,  t: 'CONVEYOR BELT',    s: 'Arrows show the direction — this belt pushes you back' },
      { x: 1100, t: 'SLIDING PLATFORM', s: 'Wait for the platform to come close, then hop on' },
      { x: 2080, t: 'PISTON LIFTS',     s: 'The lifts move in opposite rhythm — jump across at the right moment' },
      { x: 2700, t: 'GEAR WHEELS',      s: 'These platforms spin in circles — ride them over the top' },
      { x: 3600, t: 'BOOST BELT',       s: 'This belt pushes you forward — jump at the very end' },
      { x: 4150, t: 'CARGO LIFT',       s: 'Step on the cargo lift to start it' },
      { x: 4950, t: 'EXIT PORTAL',      s: 'Onward, deeper into the factory' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1800, y: G }, { x: 2720, y: 300 }, { x: 3620, y: G }, { x: 5030, y: 400 }],
    orbs: [[800,540],[1400,480],[1900,540],[2260,250],[2510,250],[2800,240],[3090,230],[3390,230],[3950,540],[4600,330],[5200,340]],
    portal: { x: 5400, y: 400 - 120 },
  },
  {
    // hazards: electric barriers — touching an active one sends you to the checkpoint
    //   pulse: { on, off, offset }   turns on/off on a timer (flickers before switching on)
    //   move:  { dx, dy, speed, phase? }
    //   ch:    'R'|'B'...            power cut while that switch is ON
    //   inv:   true                  reversed: powered while that switch is ON
    level: 1,
    name: 'PHASE 7 — ELECTRIC BARRIERS',
    desc: 'Static, pulsing, moving and switch-powered barriers',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 2650, h: 200 },
      { x: 2800, y: 540, w: 160,  h: 24 },
      { x: 3100, y: 500, w: 180,  h: 24 },
      { x: 3420, y: 540, w: 160,  h: 24 },
      { x: 3720, y: G,   w: 1600, h: 200 },
    ],
    hazards: [
      // A: static — jump over, then short-hop under the ceiling bar
      { x: 600,  y: G - 50, w: 20,  h: 50 },
      { x: 880,  y: 404,    w: 220, h: 16 },
      { x: 980,  y: G - 36, w: 20,  h: 36 },
      // B: pulsing walls (too tall to jump) — run through when they switch off
      { x: 1550, y: G - 220, w: 20, h: 220, pulse: { on: 1.5, off: 1.5, offset: 0 } },
      { x: 1850, y: G - 220, w: 20, h: 220, pulse: { on: 1.5, off: 1.5, offset: 0.6 } },
      { x: 2150, y: G - 220, w: 20, h: 220, pulse: { on: 1.5, off: 1.5, offset: 1.2 } },
      { x: 2450, y: G - 220, w: 20, h: 220, pulse: { on: 1.0, off: 2.0, offset: 0.3 } },
      // C: moving barriers over the platforms
      { x: 2980, y: 330, w: 16,  h: 120, move: { dx: 0, dy: 150, speed: 1.3 } },
      { x: 3090, y: 300, w: 200, h: 14,  move: { dx: 0, dy: 160, speed: 1.6 } },
      { x: 3330, y: 330, w: 16,  h: 120, move: { dx: 0, dy: 150, speed: 1.3, phase: Math.PI } },
      // D: switch-powered walls
      { x: 4250, y: G - 320, w: 24, h: 320, ch: 'R' },
      { x: 4600, y: G - 320, w: 24, h: 320, ch: 'B' },
      { x: 4950, y: G - 320, w: 24, h: 320, ch: 'R', inv: true },
    ],
    switches: [
      { x: 4050, y: G, ch: 'R' },
      { x: 4430, y: G, ch: 'B' },
      { x: 4780, y: G, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'ELECTRIC BARRIERS', s: 'Touching live electricity sends you back to the checkpoint' },
      { x: 780,  t: 'DUCK THE BAR',      s: 'Tap jump for a short hop — a full jump hits the ceiling bar' },
      { x: 1300, t: 'PULSING WALLS',     s: 'Too tall to jump — run through while they are off. They flicker before switching on' },
      { x: 2650, t: 'MOVING CURRENT',    s: 'Barriers slide up and down — time your jumps' },
      { x: 3720, t: 'CUT THE POWER',     s: 'Switches cut power to barriers of their colour' },
      { x: 4650, t: 'REVERSED WIRING',   s: 'Careful — this red barrier is powered while RED is ON. Flip it back!' },
      { x: 5000, t: 'EXIT PORTAL',       s: 'Power down and head out' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1350, y: G }, { x: 2560, y: G }, { x: 3760, y: G }],
    orbs: [[610,480],[990,470],[1700,540],[2000,540],[2300,540],[2880,480],[3190,440],[3500,480],[4150,540],[4520,540],[5050,540]],
    portal: { x: 5150, y: G - 120 },
  },
  {
    // switch timer: seconds — turns its channel ON, then back OFF when time runs out.
    // Pressing it again restarts the countdown. Platforms/barriers flicker in the last 1.5s.
    level: 1,
    name: 'PHASE 8 — TIMED SWITCHES',
    desc: 'Beat the clock before the power runs out',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 700,  h: 200 },
      // A: timed bridge
      { x: 850,  y: 560, w: 130, h: 24, solid: 'on', ch: 'Y' },
      { x: 1110, y: 520, w: 130, h: 24, solid: 'on', ch: 'Y' },
      { x: 1370, y: 560, w: 130, h: 24, solid: 'on', ch: 'Y' },
      { x: 1600, y: G,   w: 1300, h: 200 },
      // C: race up the timed staircase
      { x: 3050, y: 500, w: 130, h: 24, solid: 'on', ch: 'B' },
      { x: 3290, y: 400, w: 130, h: 24, solid: 'on', ch: 'B' },
      { x: 3530, y: 300, w: 130, h: 24, solid: 'on', ch: 'B' },
      { x: 3760, y: 300, w: 260, h: 24 },
      // D + E: chained timers, then the timed portal
      { x: 4150, y: G,   w: 1250, h: 200 },
      { x: 5530, y: 540, w: 140,  h: 24 },
      { x: 5800, y: 500, w: 140,  h: 24 },
      { x: 6070, y: G,   w: 450,  h: 200 },
    ],
    hazards: [
      // B: timed door + a hurdle on the way
      { x: 2100, y: G - 40,  w: 20, h: 40 },
      { x: 2450, y: G - 320, w: 24, h: 320, ch: 'R' },
      // D: two walls, two timers
      { x: 4850, y: G - 320, w: 24, h: 320, ch: 'Y' },
      { x: 5150, y: G - 320, w: 24, h: 320, ch: 'R' },
    ],
    switches: [
      { x: 450,  y: G,   ch: 'Y', timer: 5 },
      { x: 1800, y: G,   ch: 'R', timer: 3 },
      { x: 2750, y: G,   ch: 'B', timer: 6 },
      { x: 4280, y: G,   ch: 'R', timer: 5 },
      { x: 4650, y: G,   ch: 'Y', timer: 2.5 },
      { x: 5300, y: G,   ch: 'B', timer: 4 },
    ],
    tutorial: [
      { x: 0,    t: 'TIMED SWITCHES',  s: 'The ring shows how long a timed switch stays ON — then it switches OFF' },
      { x: 300,  t: 'BEAT THE CLOCK',  s: 'Flip it and cross the bridge before it disappears' },
      { x: 1650, t: 'TIMED DOOR',      s: 'The barrier is off for 3 seconds — go go go!' },
      { x: 2600, t: 'RACE UP',         s: 'Climb the staircase before the timer runs out' },
      { x: 4150, t: 'CHAIN TIMERS',    s: 'Long timer first, short timer last — both walls must be off' },
      { x: 5200, t: 'POWER THE EXIT',  s: 'The portal only opens while BLUE is ON — race for it!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1650, y: G }, { x: 2650, y: G }, { x: 3780, y: 300 }, { x: 4200, y: G }, { x: 5230, y: G }],
    orbs: [[915,500],[1175,460],[1435,500],[2110,500],[3115,440],[3355,340],[3595,240],[4500,540],[5000,540],[5600,480],[5870,440]],
    portal: { x: 6300, y: G - 120, requires: ['B'] },
  },
  {
    // spin: { r, speed, arms?, phase? }  rotating electric blades around (x, y)
    //   speed > 0 clockwise, < 0 counter-clockwise; arms defaults to 2
    level: 1,
    name: 'PHASE 9 — ROTATING OBSTACLES',
    desc: 'Spinning sweepers, turbines and switch-controlled rotors',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 1750, h: 200 },
      // B: floating platforms between counter-rotating turbines
      { x: 1900, y: 540, w: 150,  h: 24 },
      { x: 2220, y: 480, w: 150,  h: 24 },
      { x: 2540, y: 540, w: 150,  h: 24 },
      { x: 2840, y: G,   w: 650,  h: 200 },
      // C: timed rotor bridge
      { x: 3630, y: 540, w: 140,  h: 24 },
      { x: 3920, y: 500, w: 140,  h: 24 },
      { x: 4210, y: 540, w: 140,  h: 24 },
      { x: 4480, y: G,   w: 420,  h: 200 },
      // D: moving platform past a slow rotor to the exit
      { x: 5020, y: 540, w: 130,  h: 24, move: { dx: 320, dy: 0, speed: 1.0 } },
      { x: 5600, y: G,   w: 550,  h: 200 },
    ],
    hazards: [
      // A: single sweeper + 2-arm bar on the runway
      { x: 650,  y: 470, spin: { r: 120, speed: 1.6, arms: 1 } },
      { x: 1180, y: 455, spin: { r: 130, speed: -1.4, arms: 2 } },
      { x: 1500, y: 455, spin: { r: 130, speed: 1.4, arms: 2, phase: Math.PI / 2 } },
      // B: 4-arm turbines over the gaps
      { x: 2135, y: 430, spin: { r: 120, speed: 1.1, arms: 4 } },
      { x: 2455, y: 430, spin: { r: 120, speed: -1.1, arms: 4, phase: Math.PI / 4 } },
      // C: fast rotors powered down by the timed red switch
      { x: 3780, y: 470, spin: { r: 135, speed: 2.4, arms: 4 }, ch: 'R' },
      { x: 4070, y: 450, spin: { r: 135, speed: -2.4, arms: 4 }, ch: 'R' },
      // D: final slow rotor over the moving platform
      { x: 5250, y: 390, spin: { r: 145, speed: 1.2, arms: 2 } },
    ],
    switches: [
      { x: 3280, y: G, ch: 'R', timer: 6 },
    ],
    tutorial: [
      { x: 0,    t: 'ROTATING OBSTACLES', s: 'Watch the spinning beam — jump over it as it sweeps past' },
      { x: 960,  t: 'DOUBLE BLADES',      s: 'Two-arm rotors spin in opposite directions — time your run' },
      { x: 1750, t: 'TURBINE GAPS',       s: 'Four-arm turbines guard the gaps — leap when the blades clear' },
      { x: 2950, t: 'KILL THE ROTORS',    s: 'Hit the timed RED switch to shut down the fast rotors for 6 seconds' },
      { x: 4520, t: 'FINAL CROSSING',     s: 'Ride the moving platform under the rotor to reach the exit' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1680, y: G }, { x: 2900, y: G }, { x: 4550, y: G }],
    orbs: [[650,540],[1180,540],[1500,540],[1975,480],[2295,420],[2615,480],[3700,480],[3990,440],[4280,480],[5250,470],[5780,540]],
    portal: { x: 5950, y: G - 120 },
  },
  {
    // countdown: seconds to reach the portal before factory meltdown
    level: 1,
    countdown: 45,
    name: 'PHASE 10 — COUNTDOWN ESCAPE',
    desc: '45 seconds to escape the Electric Factory before meltdown',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 420,  h: 200 },
      { x: 420,  y: G,   w: 500,  h: 200, conveyor: 220 },               // boost sprint
      { x: 920,  y: G,   w: 220,  h: 200 },
      // B: crumbling rush under a rotor
      { x: 1280, y: 550, w: 120,  h: 24, crumble: true },
      { x: 1550, y: 510, w: 120,  h: 24, crumble: true },
      { x: 1820, y: 550, w: 120,  h: 24, crumble: true },
      { x: 2080, y: G,   w: 720,  h: 200 },
      // C: timed red bridge
      { x: 2940, y: 550, w: 140,  h: 24, solid: 'on', ch: 'R' },
      { x: 3220, y: 510, w: 140,  h: 24, solid: 'on', ch: 'R' },
      { x: 3500, y: G,   w: 620,  h: 200 },
      // D: moving lift + turbine crossing
      { x: 4240, y: 540, w: 130,  h: 24, move: { dx: 260, dy: 0, speed: 1.4 } },
      { x: 4720, y: 500, w: 150,  h: 24 },
      { x: 5000, y: G,   w: 480,  h: 200 },
      // E: final boost & crumbling dash to the portal
      { x: 5480, y: G,   w: 320,  h: 200, conveyor: 220 },
      { x: 5930, y: 540, w: 120,  h: 24, crumble: true },
      { x: 6180, y: G,   w: 480,  h: 200 },
    ],
    hazards: [
      { x: 760,  y: G - 45,  w: 20, h: 45 },
      { x: 1610, y: 370, spin: { r: 125, speed: 1.5, arms: 2 } },
      { x: 2680, y: G - 320, w: 24, h: 320, ch: 'R' },
      { x: 3820, y: G - 220, w: 20, h: 220, pulse: { on: 1.2, off: 1.6, offset: 0 } },
      { x: 4650, y: 410, spin: { r: 115, speed: -1.3, arms: 4 } },
    ],
    switches: [
      { x: 2300, y: G, ch: 'R', timer: 6 },
      { x: 5220, y: G, ch: 'B' },
    ],
    tutorial: [
      { x: 0,    t: 'MELTDOWN — 45s!', s: 'The factory is overloading — reach the exit before time runs out!' },
      { x: 1150, t: 'KEEP MOVING',     s: 'Crumbling platforms under a rotor — don\'t hesitate' },
      { x: 2150, t: 'SECURITY GATE',   s: 'Hit the 6s RED switch to drop the barrier and raise the bridge' },
      { x: 3550, t: 'ALMOST OUT',      s: 'Pass the pulsing wall, ride the mover, dodge the turbine' },
      { x: 5050, t: 'UNLOCK THE EXIT', s: 'Flip BLUE to power the portal — then sprint for it!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 2120, y: G }, { x: 3550, y: G }, { x: 5050, y: G }],
    orbs: [[660,520],[1340,490],[1880,490],[2500,540],[3010,490],[3290,450],[3950,540],[4795,440],[5640,540],[5990,480]],
    portal: { x: 6460, y: G - 120, requires: ['B'] },
  },

  // ================= LEVEL 3 — CYBER CITY =================
  {
    // doubleJump: true -> grants one mid-air jump (refreshes on landing)
    level: 2,
    doubleJump: true,
    name: 'PHASE 11 — DOUBLE JUMP',
    desc: 'Cross wide skyline gaps and scale high rooftops with a mid-air jump',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 650,  h: 200 },
      // A: wide rooftop gap (needs double jump)
      { x: 1050, y: G,   w: 550,  h: 200 },
      // B: high skyscraper ledge
      { x: 1740, y: 380, w: 360,  h: 420 },
      // C: drop-and-recover gap
      { x: 2480, y: 460, w: 320,  h: 340 },
      // D: skyline ascent (wide + high)
      { x: 3120, y: 340, w: 180,  h: 24 },
      { x: 3580, y: 240, w: 220,  h: 24 },
      { x: 4080, y: 380, w: 300,  h: 420 },
      // E: final rooftop leap over a barrier
      { x: 4720, y: 460, w: 260,  h: 340 },
      { x: 5340, y: 400, w: 580,  h: 400 },
    ],
    hazards: [
      { x: 4540, y: 340, w: 20, h: 180 },
      { x: 5160, y: 280, w: 20, h: 180 },
    ],
    tutorial: [
      { x: 0,    t: 'CYBER CITY',     s: 'Welcome to Level 3 — you now have a DOUBLE JUMP!' },
      { x: 420,  t: 'WIDE GAP',       s: 'Jump, then press  SPACE / W / ↑  again mid-air to cross' },
      { x: 1450, t: 'HIGH ROOFTOP',   s: 'Too tall for one jump — double jump straight up to the ledge' },
      { x: 2050, t: 'AIR RECOVERY',   s: 'Drop off the edge and use your air jump to reach the next roof' },
      { x: 2780, t: 'SKYLINE ASCENT', s: 'Chain double jumps across the high cyber platforms' },
      { x: 4300, t: 'ROOFTOP FINALE', s: 'Clear the neon barriers mid-air and reach the portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1120, y: G }, { x: 1800, y: 380 }, { x: 2540, y: 460 }, { x: 4140, y: 380 }],
    orbs: [[850,480],[1660,340],[2300,520],[2980,320],[3420,200],[3920,260],[4550,270],[5170,210],[5580,340]],
    portal: { x: 5740, y: 400 - 120 },
  },
  {
    // laser: { a, len, sweep?: { arc, speed, phase? } }  turret beam (a = angle in radians)
    level: 2,
    doubleJump: true,
    name: 'PHASE 12 — LASER AVOIDANCE',
    desc: 'Dodge pulsing beams, sweeping turrets and laser grids',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 1750, h: 200 },
      // B: rooftop with sweeping searchlights
      { x: 1960, y: 520, w: 820,  h: 280 },
      // C: floating laser grid
      { x: 3000, y: 460, w: 180,  h: 24 },
      { x: 3380, y: 380, w: 180,  h: 24 },
      { x: 3760, y: 460, w: 180,  h: 24 },
      // D: switch terrace + laser cage
      { x: 4140, y: G,   w: 1650, h: 200 },
    ],
    hazards: [
      // A: pulsing horizontal beams (double-jump over or wait)
      { x: 960,  y: G - 30, laser: { a: Math.PI, len: 380 }, pulse: { on: 1.5, off: 1.4, offset: 0 } },
      { x: 1560, y: G - 30, laser: { a: Math.PI, len: 420 }, pulse: { on: 1.5, off: 1.4, offset: 0.7 } },
      { x: 1560, y: G - 120, laser: { a: Math.PI, len: 420 }, pulse: { on: 1.5, off: 1.4, offset: 0.7 } },
      // B: overhead sweeping turrets
      { x: 2220, y: 180, laser: { a: Math.PI / 2, len: 360, sweep: { arc: 0.65, speed: 1.3 } } },
      { x: 2560, y: 180, laser: { a: Math.PI / 2, len: 360, sweep: { arc: 0.65, speed: 1.3, phase: Math.PI } } },
      // C: laser grid across the floating platforms
      { x: 3280, y: 160, laser: { a: Math.PI / 2, len: 360 }, pulse: { on: 1.3, off: 1.4, offset: 0 } },
      { x: 3660, y: 160, laser: { a: Math.PI / 2, len: 360 }, pulse: { on: 1.3, off: 1.4, offset: 0.8 } },
      { x: 3940, y: 310, laser: { a: Math.PI, len: 940 }, pulse: { on: 1.2, off: 1.6, offset: 0.4 } },
      // D: laser cage disabled by the RED switch
      { x: 4680, y: 220, laser: { a: Math.PI / 2, len: 380 }, ch: 'R' },
      { x: 4760, y: 220, laser: { a: Math.PI / 2, len: 380 }, ch: 'R' },
      { x: 4840, y: 220, laser: { a: Math.PI / 2, len: 380 }, ch: 'R' },
      // E: final sweeping turret before the exit
      { x: 5220, y: 220, laser: { a: Math.PI / 2, len: 390, sweep: { arc: 0.7, speed: 1.6 } } },
    ],
    switches: [
      { x: 4380, y: G, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'LASER TURRETS',   s: 'Red sightlines warn you before a laser fires — jump over or wait it out' },
      { x: 1850, t: 'SWEEPING BEAMS',  s: 'Overhead turrets sweep the rooftop — double jump over the beam' },
      { x: 2880, t: 'LASER GRID',      s: 'Time your double jumps between the pulsing vertical and horizontal beams' },
      { x: 4140, t: 'DISABLE THE CAGE', s: 'Hit the RED switch to shut down the laser security cage' },
      { x: 4950, t: 'FINAL SWEEP',     s: 'Clear the last turret and step into the exit portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 2000, y: 520 }, { x: 3020, y: 460 }, { x: 4180, y: G }],
    orbs: [[760,500],[1350,410],[2220,450],[2560,450],[3090,400],[3470,320],[3850,400],[4760,520],[5220,480]],
    portal: { x: 5600, y: G - 120 },
  },
  {
    // crumble: number -> custom collapse delay in seconds (fast bridge tiles)
    level: 2,
    doubleJump: true,
    name: 'PHASE 13 — COLLAPSING BRIDGES',
    desc: 'Sprint across unstable cyber bridges before they drop away',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 480, h: 200 },
      // A: continuous collapsing bridge (6 tiles)
      { x: 500,  y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 618,  y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 736,  y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 854,  y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 972,  y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 1090, y: G,   w: 110, h: 24, crumble: 0.35 },
      { x: 1220, y: G,   w: 360, h: 200 },
      // B: broken bridge with double-jump gaps
      { x: 1840, y: 540, w: 120, h: 24, crumble: 0.35 },
      { x: 1968, y: 540, w: 120, h: 24, crumble: 0.35 },
      { x: 2380, y: 480, w: 120, h: 24, crumble: 0.35 },
      { x: 2508, y: 480, w: 120, h: 24, crumble: 0.35 },
      { x: 2880, y: 520, w: 320, h: 280 },
      // C: collapsing bridge under pulsing lasers
      { x: 3220, y: 520, w: 120, h: 24, crumble: 0.4 },
      { x: 3348, y: 520, w: 120, h: 24, crumble: 0.4 },
      { x: 3476, y: 520, w: 120, h: 24, crumble: 0.4 },
      { x: 3604, y: 520, w: 120, h: 24, crumble: 0.4 },
      { x: 3732, y: 520, w: 120, h: 24, crumble: 0.4 },
      { x: 3880, y: 520, w: 340, h: 280 },
      // D: rising collapsing steps
      { x: 4400, y: 430, w: 120, h: 24, crumble: 0.35 },
      { x: 4720, y: 330, w: 120, h: 24, crumble: 0.35 },
      { x: 5040, y: 240, w: 260, h: 24 },
      // E: final boost + rapid-collapse dash
      { x: 5300, y: 240, w: 280, h: 24, conveyor: 220 },
      { x: 5760, y: 380, w: 110, h: 24, crumble: 0.25 },
      { x: 5878, y: 380, w: 110, h: 24, crumble: 0.25 },
      { x: 5996, y: 380, w: 110, h: 24, crumble: 0.25 },
      { x: 6114, y: 380, w: 110, h: 24, crumble: 0.25 },
      { x: 6260, y: 380, w: 500, h: 420 },
    ],
    hazards: [
      { x: 3420, y: 180, laser: { a: Math.PI / 2, len: 340 }, pulse: { on: 1.2, off: 1.6, offset: 0 } },
      { x: 3680, y: 180, laser: { a: Math.PI / 2, len: 340 }, pulse: { on: 1.2, off: 1.6, offset: 0.4 } },
      { x: 5990, y: 120, laser: { a: Math.PI / 2, len: 280, sweep: { arc: 0.6, speed: 1.4 } } },
    ],
    tutorial: [
      { x: 0,    t: 'COLLAPSING BRIDGES', s: 'Bridge tiles drop right behind you — keep sprinting!' },
      { x: 1300, t: 'BROKEN SPANS',       s: 'Sprint across each span, then double jump the wide gaps' },
      { x: 2900, t: 'TIME YOUR SPRINT',   s: 'Wait for the lasers to drop, then run straight across without stopping' },
      { x: 4000, t: 'SKYLINE CLIMB',      s: 'Double jump up the collapsing steps before they vanish' },
      { x: 5080, t: 'FINAL COLLAPSE',     s: 'Ride the boost belt and race the rapid-collapse bridge to the exit!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1300, y: G }, { x: 2940, y: 520 }, { x: 3940, y: 520 }, { x: 5100, y: 240 }],
    orbs: [[790,540],[1030,540],[2220,440],[2720,420],[3530,450],[4460,370],[4780,270],[5640,260],[6050,310]],
    portal: { x: 6580, y: 380 - 120 },
  },
  {
    // bot: { range, speed, fly?, phase? }  patrolling security robot or flying drone
    level: 2,
    doubleJump: true,
    name: 'PHASE 14 — ENEMY ROBOTS',
    desc: 'Evade patrol bots, flying drones and EMP-locked sentries',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 1750, h: 200 },
      // B: rooftop gaps with flying drones
      { x: 2020, y: 520, w: 320,  h: 280 },
      { x: 2640, y: 460, w: 320,  h: 340 },
      { x: 3240, y: 520, w: 460,  h: 280 },
      // C: EMP switch + bot-guarded collapsing bridge
      { x: 3880, y: 520, w: 120,  h: 24, crumble: 0.4 },
      { x: 4008, y: 520, w: 120,  h: 24, crumble: 0.4 },
      { x: 4136, y: 520, w: 120,  h: 24, crumble: 0.4 },
      { x: 4264, y: 520, w: 120,  h: 24, crumble: 0.4 },
      { x: 4420, y: G,   w: 1450, h: 200 },
    ],
    hazards: [
      // A: ground patrol bots
      { x: 520,  y: G, bot: { range: 340, speed: 140 } },
      { x: 1120, y: G, bot: { range: 420, speed: 190, phase: 200 } },
      // B: flying drones patrolling across the gaps & roofs
      { x: 1760, y: 460, bot: { range: 260, speed: 150, fly: true } },
      { x: 2350, y: 400, bot: { range: 280, speed: 170, fly: true, phase: 140 } },
      { x: 2680, y: 460, bot: { range: 220, speed: 150 } },
      // C: fast drones over the collapsing bridge — shut down with BLUE EMP switch
      { x: 3880, y: 460, bot: { range: 460, speed: 240, fly: true }, ch: 'B' },
      { x: 3920, y: 380, bot: { range: 420, speed: 220, fly: true, phase: 300 }, ch: 'B' },
      // D: final security gauntlet
      { x: 4640, y: G,   bot: { range: 360, speed: 210 } },
      { x: 5080, y: G,   bot: { range: 360, speed: 220, phase: 260 } },
      { x: 4820, y: 480, bot: { range: 420, speed: 190, fly: true } },
    ],
    switches: [
      { x: 3560, y: 520, ch: 'B', timer: 6 },
    ],
    tutorial: [
      { x: 0,    t: 'PATROL ROBOTS',   s: 'Security bots patrol the street — jump or double jump over them' },
      { x: 1580, t: 'FLYING DRONES',   s: 'Hovering drones guard the skyline — time your double jumps past them' },
      { x: 3260, t: 'EMP SHUTDOWN',    s: 'Hit the 6s BLUE switch to disable the drones over the collapsing bridge' },
      { x: 4440, t: 'SECURITY GAUNTLET', s: 'Evade the final ground and air bots to reach the exit portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 2060, y: 520 }, { x: 3300, y: 520 }, { x: 4480, y: G }],
    orbs: [[700,520],[1320,520],[1900,400],[2500,340],[2800,390],[4060,460],[4260,460],[4900,520],[5300,520]],
    portal: { x: 5680, y: G - 120 },
  },
  {
    level: 2,
    doubleJump: true,
    name: 'PHASE 15 — MULTI-SWITCH PUZZLE',
    desc: 'Master Red, Yellow and Blue circuits to unlock the Cyber City exit',
    start: { x: 80, y: G - 40 },
    platforms: [
      // Sector 1: Red switch -> Yellow ledge
      { x: 0,    y: G,   w: 600,  h: 200 },
      { x: 740,  y: 480, w: 160,  h: 24, solid: 'on', ch: 'R' },
      { x: 1020, y: 360, w: 300,  h: 24 },
      // Sector 2: Yellow bridge -> Middle tower
      { x: 1480, y: 420, w: 150,  h: 24, solid: 'on', ch: 'Y' },
      { x: 1790, y: 460, w: 150,  h: 24, solid: 'on', ch: 'Y' },
      { x: 2120, y: 500, w: 620,  h: 300 },
      // Sector 3: Red-OFF + Blue-ON inversion crossing
      { x: 2920, y: 460, w: 140,  h: 24, solid: 'off', ch: 'R' },
      { x: 3240, y: 420, w: 140,  h: 24, solid: 'on',  ch: 'B' },
      { x: 3560, y: 460, w: 140,  h: 24, solid: 'off', ch: 'R' },
      // Sector 4: Final override & locked portal
      { x: 3920, y: G,   w: 1180, h: 200 },
      { x: 4220, y: 470, w: 110,  h: 24, crumble: 0.45 },
      { x: 4440, y: 350, w: 220,  h: 24 },
    ],
    hazards: [
      { x: 520,  y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
      { x: 1500, y: 350, bot: { range: 380, speed: 180, fly: true }, ch: 'Y' },
      { x: 2690, y: 180, laser: { a: Math.PI / 2, len: 320 }, ch: 'B' },
      { x: 4080, y: G,   bot: { range: 260, speed: 170 } },
      { x: 4740, y: 280, laser: { a: Math.PI / 2, len: 320 }, ch: 'R' },
    ],
    switches: [
      { x: 380,  y: G,   ch: 'R' },
      { x: 1180, y: 360, ch: 'Y' },
      { x: 2340, y: 500, ch: 'B' },
      { x: 2560, y: 500, ch: 'R' },
      { x: 4550, y: 350, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'CIRCUIT PUZZLE',  s: 'Flip RED ON to cut the laser and raise the platform up to YELLOW' },
      { x: 1020, t: 'YELLOW CIRCUIT',  s: 'Activate YELLOW to build the bridge and power down the drone' },
      { x: 2120, t: 'INVERT THE GRID', s: 'Turn BLUE ON for the laser & bridge, and RED OFF for the hollow platforms' },
      { x: 3920, t: 'FINAL OVERRIDE',  s: 'Climb to the upper RED switch to drop the last laser and unlock the portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1060, y: 360 }, { x: 2180, y: 500 }, { x: 3960, y: G }],
    orbs: [[820,420],[1555,360],[1865,400],[2990,400],[3310,360],[3630,400],[4275,410],[4550,280],[4840,540]],
    portal: { x: 4940, y: G - 120, requires: ['R', 'Y', 'B'] },
  },

  // ================= LEVEL 4 — GRAVITY LAB =================
  {
    // gravityFlip: true -> press SHIFT or F to invert gravity (refreshes on landing)
    level: 3,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 16 — GRAVITY REVERSAL',
    desc: 'Flip gravity to walk on ceilings and dodge floor hazards',
    start: { x: 80, y: G - 40 },
    platforms: [
      // A: floor + ceiling chamber (flip up to bypass the floor wall)
      { x: 0,    y: G,   w: 1450, h: 200 },
      { x: 360,  y: 120, w: 1200, h: 28 },
      // B: alternating floor / ceiling islands
      { x: 1700, y: G,   w: 380,  h: 200 },
      { x: 2220, y: 120, w: 460,  h: 28 },
      { x: 2820, y: G,   w: 440,  h: 200 },
      // C: ceiling run over a bottomless pit
      { x: 3420, y: 120, w: 720,  h: 28 },
      { x: 4300, y: 120, w: 460,  h: 28 },
      // D: final flip back down to the exit
      { x: 4720, y: G,   w: 700,  h: 200 },
    ],
    hazards: [
      // A: tall floor barrier — flip to the ceiling to walk right over it
      { x: 900,  y: G - 260, w: 24, h: 260 },
      // B: ceiling barrier on the second ceiling island
      { x: 2440, y: 148, w: 20, h: 55 },
      // C: ceiling hurdles while upside down
      { x: 3760, y: 148, w: 20, h: 50 },
      { x: 4520, y: 148, w: 20, h: 50 },
    ],
    tutorial: [
      { x: 0,    t: 'GRAVITY LAB',      s: 'Welcome to Level 4 — press  SHIFT  or  F  to flip gravity!' },
      { x: 520,  t: 'WALK THE CEILING', s: 'Flip gravity to walk on the ceiling and bypass the tall barrier' },
      { x: 1500, t: 'FLIP BACK DOWN',   s: 'Flip again to drop safely onto the floor ahead' },
      { x: 2100, t: 'CEILING JUMP',     s: 'While inverted, jump pushes you DOWN — hop over ceiling hazards' },
      { x: 3250, t: 'SKY VOID',         s: 'No floor ahead! Flip to the ceiling — falling into the sky is also fatal' },
      { x: 4600, t: 'TOUCHDOWN',        s: 'Flip back to normal gravity and enter the exit portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1760, y: G }, { x: 2880, y: G }, { x: 4780, y: G }],
    orbs: [[910,200],[1880,540],[2450,240],[3040,540],[3770,240],[4180,220],[4530,240],[5040,540]],
    portal: { x: 5240, y: G - 120 },
  },
  {
    // teleports: { a: {x,y}, b: {x,y}, col?, flip?, oneWay? }
    //   matching colours link together; flip: true also inverts gravity on warp
    level: 3,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 17 — TELEPORTATION PORTALS',
    desc: 'Warp through linked portals, walls and gravity chambers',
    start: { x: 80, y: G - 40 },
    platforms: [
      // A: solid wall chamber (warp through it)
      { x: 0,    y: G,   w: 1400, h: 200 },
      { x: 640,  y: 120, w: 60,   h: 480 },
      // B: gravity-flip portal chamber
      { x: 1550, y: 120, w: 800,  h: 28 },
      { x: 2450, y: G,   w: 500,  h: 200 },
      // C: mid-air warp over a giant void
      { x: 3500, y: 420, w: 360,  h: 24 },
      // D: switch vault (warp up to hit RED switch, warp back to pass the laser)
      { x: 4000, y: G,   w: 1100, h: 200 },
      { x: 4200, y: 200, w: 460,  h: 24 },
      // E: final warp to exit
      { x: 5450, y: G,   w: 550,  h: 200 },
    ],
    teleports: [
      { a: { x: 480,  y: G - 45 }, b: { x: 860,  y: G - 45 }, col: '#00f5d4' },
      { a: { x: 1260, y: G - 45 }, b: { x: 1650, y: 195 },    col: '#ff9f1c', flip: true },
      { a: { x: 3060, y: 460 },    b: { x: 3560, y: 360 },    col: '#39ff14', oneWay: true },
      { a: { x: 4160, y: G - 45 }, b: { x: 4280, y: 150 },    col: '#ff2a6d' },
      { a: { x: 4980, y: G - 45 }, b: { x: 5540, y: G - 45 }, col: '#b967ff', oneWay: true },
    ],
    hazards: [
      { x: 1980, y: 148, w: 20, h: 50 },
      { x: 4680, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
    ],
    switches: [
      { x: 4540, y: 200, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'TELEPORT PORTALS', s: 'Step into a portal to warp to its matching colour twin' },
      { x: 1000, t: 'GRAVITY WARP',     s: 'Portals marked  ⇅  automatically flip your gravity when you warp!' },
      { x: 2500, t: 'MID-AIR WARP',     s: 'Double jump into the green portal floating over the void' },
      { x: 4000, t: 'PORTAL VAULT',     s: 'Warp up to the vault, flip RED to cut the laser, then warp back down' },
      { x: 5400, t: 'EXIT PORTAL',      s: 'Step into the final exit portal' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 960, y: G }, { x: 2500, y: G }, { x: 4040, y: G }],
    orbs: [[320,540],[1080,540],[1990,240],[2740,540],[3720,360],[4420,140],[4820,540],[5680,540]],
    portal: { x: 5840, y: G - 120 },
  },
  {
    // invis: true -> holographic platform: faint corner hints, periodic radar scan,
    //                shimmers when nearby and lights up on landing
    level: 3,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 18 — INVISIBLE PLATFORMS',
    desc: 'Follow holographic hints and radar pulses across hidden paths',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 520, h: 200 },
      // A: introductory invisible stepping stones (with orbs as breadcrumbs)
      { x: 680,  y: 550, w: 140, h: 24, invis: true },
      { x: 960,  y: 500, w: 140, h: 24, invis: true },
      { x: 1240, y: 550, w: 140, h: 24, invis: true },
      { x: 1520, y: G,   w: 440, h: 200 },
      // B: invisible ceiling run (flip gravity!)
      { x: 2100, y: 120, w: 320, h: 28, invis: true },
      { x: 2580, y: 120, w: 320, h: 28, invis: true },
      { x: 3020, y: G,   w: 440, h: 200 },
      // C: invisible staircase with a sweeping laser
      { x: 3620, y: 500, w: 130, h: 24, invis: true },
      { x: 3920, y: 390, w: 130, h: 24, invis: true },
      { x: 4220, y: 280, w: 150, h: 24, invis: true },
      { x: 4520, y: 280, w: 320, h: 24 },
      // D: final hidden gap + portal warp to exit
      { x: 5020, y: 360, w: 140, h: 24, invis: true },
      { x: 5340, y: 440, w: 140, h: 24, invis: true },
      { x: 5660, y: G,   w: 540, h: 200 },
    ],
    hazards: [
      { x: 2460, y: 150, w: 20, h: 90 },
      { x: 3985, y: 120, laser: { a: Math.PI / 2, len: 290, sweep: { arc: 0.55, speed: 1.3 } } },
      { x: 5180, y: 320, bot: { range: 260, speed: 150, fly: true } },
    ],
    tutorial: [
      { x: 0,    t: 'INVISIBLE PLATFORMS', s: 'Watch the faint corner markers and radar pulses — platforms glow when you get close' },
      { x: 1540, t: 'HIDDEN CEILINGS',     s: 'Flip gravity to walk across the invisible lab ceilings above' },
      { x: 3040, t: 'SCAN & CLIMB',        s: 'Wait for the radar pulse, then double jump up past the sweeping laser' },
      { x: 4540, t: 'BLIND FAITH',         s: 'Dodge the drone across the last two hidden platforms to reach the exit' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1580, y: G }, { x: 3080, y: G }, { x: 4580, y: 280 }],
    orbs: [[750,490],[1030,440],[1310,490],[2260,200],[2740,200],[3685,440],[3985,330],[4295,220],[5090,300],[5410,380]],
    portal: { x: 6020, y: G - 120 },
  },
  {
    // boosts: { x, y, dur?, mult? }  speed-boost ring (default 2.5s at 1.75x speed)
    level: 3,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 19 — SPEED BOOST',
    desc: 'Hit turbo rings to clear massive chasms and outrun collapsing bridges',
    start: { x: 80, y: G - 40 },
    platforms: [
      // A: first turbo chasm
      { x: 0,    y: G,   w: 620,  h: 200 },
      { x: 1180, y: G,   w: 520,  h: 200 },
      // B: rapid-collapse turbo bridge
      { x: 1720, y: G,   w: 120,  h: 24, crumble: 0.22 },
      { x: 1848, y: G,   w: 120,  h: 24, crumble: 0.22 },
      { x: 1976, y: G,   w: 120,  h: 24, crumble: 0.22 },
      { x: 2104, y: G,   w: 120,  h: 24, crumble: 0.22 },
      { x: 2232, y: G,   w: 120,  h: 24, crumble: 0.22 },
      { x: 2380, y: G,   w: 440,  h: 200 },
      // C: ceiling speed run (gravity warp + boost)
      { x: 2960, y: 120, w: 460,  h: 28 },
      { x: 3920, y: 120, w: 460,  h: 28 },
      { x: 4300, y: G,   w: 980,  h: 200 },
      // D: turbo finale across two huge sky gaps
      { x: 5820, y: 520, w: 320,  h: 24 },
      { x: 6680, y: G,   w: 560,  h: 200 },
    ],
    boosts: [
      { x: 460,  y: G - 40, dur: 2.6 },
      { x: 1560, y: G - 40, dur: 2.5 },
      { x: 3280, y: 185,    dur: 2.6 },
      { x: 4640, y: G - 40, dur: 2.6 },
      { x: 5160, y: G - 40, dur: 2.8 },
      { x: 6020, y: 475,    dur: 2.8 },
    ],
    teleports: [
      { a: { x: 2720, y: G - 45 }, b: { x: 3040, y: 190 }, col: '#ff9f1c', flip: true, oneWay: true },
    ],
    hazards: [
      { x: 5020, y: G - 320, w: 24, h: 320, ch: 'R' },
      { x: 6360, y: 180, laser: { a: Math.PI / 2, len: 360, sweep: { arc: 0.55, speed: 1.4 } } },
    ],
    switches: [
      { x: 4460, y: G, ch: 'R', timer: 2.4 },
    ],
    tutorial: [
      { x: 0,    t: 'SPEED BOOST',     s: 'Run through glowing  >>  rings for a burst of turbo speed!' },
      { x: 1220, t: 'TURBO BRIDGE',    s: 'Hit the boost ring to outrun the 0.22s collapsing bridge' },
      { x: 2440, t: 'CEILING BOOST',   s: 'Warp to the ceiling, grab the boost, and clear the huge sky gap' },
      { x: 4320, t: 'BEAT THE GATE',   s: 'Flip the 2.4s RED switch, grab the boost, and rocket past the barrier' },
      { x: 5200, t: 'TURBO FINALE',    s: 'Chain the last two boost rings straight into the exit portal!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1260, y: G }, { x: 2460, y: G }, { x: 4360, y: G }, { x: 5880, y: 520 }],
    orbs: [[900,480],[1900,540],[2160,540],[3660,220],[4860,540],[5540,440],[6380,440],[6880,540]],
    portal: { x: 7060, y: G - 120 },
  },
  {
    // ceil: true on a switch mounts it upside-down on a ceiling (y = ceiling bottom)
    level: 3,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 20 — GRAVITY & SWITCHES',
    desc: 'Combine ceiling switches, portals, boosts and colour circuits to beat Level 4',
    start: { x: 80, y: G - 40 },
    platforms: [
      // Sector 1: Ceiling RED switch -> cuts laser & builds red bridge
      { x: 0,    y: G,   w: 980,  h: 200 },
      { x: 220,  y: 120, w: 680,  h: 28 },
      { x: 1120, y: 540, w: 160,  h: 24, solid: 'on', ch: 'R' },
      { x: 1420, y: G,   w: 580,  h: 200 },
      // Sector 2: Yellow portal vault + yellow & invisible ceiling run
      { x: 1520, y: 200, w: 420,  h: 24 },
      { x: 2140, y: 120, w: 460,  h: 28, solid: 'on', ch: 'Y' },
      { x: 2740, y: 120, w: 420,  h: 28, invis: true },
      // Sector 3: Middle hub (BLUE ON + RED OFF inversion + turbo jump)
      { x: 3120, y: G,   w: 660,  h: 200 },
      { x: 3920, y: 540, w: 150,  h: 24, solid: 'off', ch: 'R' },
      { x: 4220, y: 500, w: 280,  h: 24, solid: 'on',  ch: 'B' },
      // Sector 4: Final ceiling RED override & locked exit portal
      { x: 5020, y: G,   w: 1100, h: 200 },
      { x: 5160, y: 120, w: 560,  h: 28 },
    ],
    switches: [
      { x: 640,  y: 148, ch: 'R', ceil: true },
      { x: 1840, y: 200, ch: 'Y' },
      { x: 3360, y: G,   ch: 'B' },
      { x: 3560, y: G,   ch: 'R' },
      { x: 5560, y: 148, ch: 'R', ceil: true },
    ],
    teleports: [
      { a: { x: 1560, y: G - 45 }, b: { x: 1620, y: 150 }, col: '#00f5d4' },
    ],
    boosts: [
      { x: 4400, y: 455, dur: 2.6 },
    ],
    hazards: [
      { x: 420,  y: 148, w: 20, h: 50 },
      { x: 820,  y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
      { x: 2220, y: 190, bot: { range: 360, speed: 170, fly: true }, ch: 'Y' },
      { x: 3720, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'B' },
      { x: 5360, y: 340, laser: { a: -Math.PI / 2, len: 210, sweep: { arc: 0.5, speed: 1.3 } } },
      { x: 5760, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'CEILING SWITCH',  s: 'Flip gravity to reach the upside-down RED switch — it cuts the laser below' },
      { x: 1440, t: 'YELLOW VAULT',    s: 'Warp up to activate YELLOW, then warp back and flip onto the yellow ceiling' },
      { x: 3140, t: 'INVERT & BOOST',  s: 'Turn BLUE ON and RED OFF, cross the bridge, and hit the boost ring!' },
      { x: 5040, t: 'FINAL OVERRIDE',  s: 'Flip to the ceiling for the last RED switch to unlock the Level 4 exit!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1480, y: G }, { x: 3180, y: G }, { x: 5080, y: G }],
    orbs: [[640,210],[1200,480],[1730,140],[2380,200],[2950,200],[3995,480],[4760,440],[5560,210],[5860,540]],
    portal: { x: 5960, y: G - 120, requires: ['R', 'Y', 'B'] },
  },

  // ================= LEVEL 5 — FINAL DIMENSION =================
  {
    // morph: { w2?, dy?, speed, phase? } -> rapidly expands/shrinks and shifts height
    level: 4,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 21 — RAPID TRANSFORMATIONS',
    desc: 'Adapt to morphing, shrinking, blinking and crumbling dimension platforms',
    start: { x: 80, y: G - 40 },
    platforms: [
      { x: 0,    y: G,   w: 480, h: 200 },
      // A: rapidly expanding & shrinking platforms
      { x: 640,  y: 540, w: 180, h: 24, morph: { w2: 50,  dy: -40, speed: 2.6 } },
      { x: 960,  y: 480, w: 180, h: 24, morph: { w2: 50,  dy: 60,  speed: 2.6, phase: 1.5 } },
      { x: 1280, y: 520, w: 180, h: 24, morph: { w2: 50,  dy: -60, speed: 2.8, phase: 3.0 } },
      { x: 1620, y: G,   w: 380, h: 200 },
      // B: rapid blink + morph alternating wave
      { x: 2140, y: 520, w: 150, h: 24, blink: { on: 1.0, off: 0.8, offset: 0 }, morph: { w2: 70, speed: 2.4 } },
      { x: 2440, y: 440, w: 150, h: 24, blink: { on: 1.0, off: 0.8, offset: 0.6 }, morph: { w2: 70, speed: 2.4, phase: 1.2 } },
      { x: 2740, y: 360, w: 150, h: 24, blink: { on: 1.0, off: 0.8, offset: 1.2 }, morph: { w2: 70, speed: 2.4, phase: 2.4 } },
      { x: 3040, y: 360, w: 320, h: 24 },
      // C: ceiling morphing run (gravity flip!)
      { x: 3500, y: 120, w: 260, h: 28, morph: { w2: 90,  dy: 40,  speed: 2.5 } },
      { x: 3920, y: 120, w: 260, h: 28, morph: { w2: 90,  dy: 40,  speed: 2.5, phase: Math.PI } },
      { x: 4320, y: G,   w: 400, h: 200 },
      // D: final transformation gauntlet (crumble + morph + invis)
      { x: 4860, y: 540, w: 130, h: 24, crumble: 0.28 },
      { x: 5140, y: 470, w: 170, h: 24, morph: { w2: 55, dy: -50, speed: 3.0 } },
      { x: 5460, y: 420, w: 140, h: 24, invis: true },
      { x: 5760, y: 480, w: 170, h: 24, morph: { w2: 55, dy: 50,  speed: 3.0, phase: 1.5 } },
      { x: 6080, y: G,   w: 520, h: 200 },
    ],
    hazards: [
      { x: 3820, y: 150, w: 20, h: 70 },
      { x: 5340, y: 160, laser: { a: Math.PI / 2, len: 320, sweep: { arc: 0.5, speed: 1.5 } } },
    ],
    tutorial: [
      { x: 0,    t: 'FINAL DIMENSION',  s: 'Welcome to Level 5 — reality is unstable and platforms constantly morph!' },
      { x: 1660, t: 'PHASE BLINKING',   s: 'Platforms shrink AND blink rapidly — read the rhythm and double jump' },
      { x: 3060, t: 'SHIFTING CEILING', s: 'Flip gravity to ride the morphing ceiling spans above the void' },
      { x: 4360, t: 'CHAOS GAUNTLET',   s: 'Crumbling, morphing and invisible platforms — stay sharp to the exit!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1680, y: G }, { x: 3100, y: 360 }, { x: 4380, y: G }],
    orbs: [[730,450],[1050,420],[1370,420],[2215,460],[2515,380],[2815,300],[3630,210],[4050,210],[5225,370],[5530,360],[5845,420]],
    portal: { x: 6420, y: G - 120 },
  },
  {
    level: 4,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 22 — LASER COMBINATIONS',
    desc: 'Weave through crossfire grids, opposing sweepers and colour-locked laser walls',
    start: { x: 80, y: G - 40 },
    platforms: [
      // A: crossfire corridor (floor + ceiling)
      { x: 0,    y: G,   w: 1550, h: 200 },
      { x: 350,  y: 120, w: 1100, h: 28 },
      // B: opposing sweepers arena
      { x: 1720, y: G,   w: 1150, h: 200 },
      { x: 1780, y: 120, w: 1020, h: 28 },
      // C: morphing platforms inside a pulsing laser grid
      { x: 3040, y: 520, w: 170,  h: 24, morph: { w2: 80, speed: 2.2 } },
      { x: 3380, y: 440, w: 170,  h: 24, morph: { w2: 80, speed: 2.2, phase: 1.5 } },
      { x: 3720, y: 520, w: 170,  h: 24, morph: { w2: 80, speed: 2.2, phase: 3.0 } },
      // D: switch-controlled laser matrix to exit
      { x: 4060, y: G,   w: 1550, h: 200 },
      { x: 4200, y: 120, w: 720,  h: 28 },
    ],
    hazards: [
      // A: diagonal crossfire + horizontal beam
      { x: 620,  y: 150, laser: { a: Math.PI / 3, len: 480 }, pulse: { on: 1.3, off: 1.3, offset: 0 } },
      { x: 960,  y: 150, laser: { a: 2 * Math.PI / 3, len: 480 }, pulse: { on: 1.3, off: 1.3, offset: 0.65 } },
      { x: 1380, y: G - 40, laser: { a: Math.PI, len: 440 }, pulse: { on: 1.3, off: 1.3, offset: 0.3 } },
      // B: floor & ceiling opposing sweepers
      { x: 2080, y: 150, laser: { a: Math.PI / 2, len: 430, sweep: { arc: 0.65, speed: 1.5 } } },
      { x: 2360, y: G - 10, laser: { a: -Math.PI / 2, len: 430, sweep: { arc: 0.65, speed: 1.5, phase: Math.PI } } },
      { x: 2620, y: 150, laser: { a: Math.PI / 2, len: 430, sweep: { arc: 0.65, speed: 1.6, phase: 1.0 } } },
      // C: pulsing grid over morphing platforms
      { x: 3290, y: 140, laser: { a: Math.PI / 2, len: 420 }, pulse: { on: 1.2, off: 1.4, offset: 0 } },
      { x: 3630, y: 140, laser: { a: Math.PI / 2, len: 420 }, pulse: { on: 1.2, off: 1.4, offset: 0.7 } },
      { x: 3940, y: 360, laser: { a: Math.PI, len: 920 }, pulse: { on: 1.1, off: 1.5, offset: 0.35 } },
      // D: Red & Blue laser matrix + final sweeper
      { x: 4680, y: 150, laser: { a: Math.PI / 2, len: 450 }, ch: 'R' },
      { x: 4780, y: 150, laser: { a: Math.PI / 2, len: 450 }, ch: 'B' },
      { x: 5160, y: 160, laser: { a: Math.PI / 2, len: 440, sweep: { arc: 0.65, speed: 1.7 } } },
    ],
    switches: [
      { x: 4380, y: 148, ch: 'R', ceil: true },
      { x: 4520, y: G,   ch: 'B' },
    ],
    tutorial: [
      { x: 0,    t: 'LASER CROSSFIRE',   s: 'Diagonal and horizontal beams pulse in sequence — use double jump or gravity flip' },
      { x: 1650, t: 'OPPOSING SWEEPERS', s: 'Floor and ceiling turrets sweep together — time your flips between them' },
      { x: 2940, t: 'MORPHING GRID',     s: 'Land on shrinking platforms while dodging the pulsing laser grid' },
      { x: 4080, t: 'LASER MATRIX',      s: 'Hit the ceiling RED switch and floor BLUE switch to drop the twin lasers' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1760, y: G }, { x: 3060, y: 520 }, { x: 4100, y: G }],
    orbs: [[790,500],[1180,440],[2080,500],[2360,220],[2620,500],[3125,450],[3465,370],[3805,450],[4730,520],[5160,500]],
    portal: { x: 5440, y: G - 120 },
  },
  {
    level: 4,
    doubleJump: true,
    gravityFlip: true,
    name: 'PHASE 23 — ADVANCED SWITCHES',
    desc: 'Chain timed ceiling switches, inverted circuits and portal vaults',
    start: { x: 80, y: G - 40 },
    platforms: [
      // Sector 1: Timed RED -> Ceiling YELLOW chain
      { x: 0,    y: G,   w: 980,  h: 200 },
      { x: 340,  y: 120, w: 540,  h: 28, solid: 'on', ch: 'R' },
      { x: 1120, y: 540, w: 150,  h: 24, solid: 'on', ch: 'Y' },
      { x: 1400, y: 500, w: 150,  h: 24, solid: 'on', ch: 'Y' },
      // Sector 2: Portal vault + BLUE-ON / RED-OFF inversion
      { x: 1700, y: G,   w: 760,  h: 200 },
      { x: 1840, y: 200, w: 400,  h: 24 },
      { x: 2620, y: 540, w: 150,  h: 24, solid: 'off', ch: 'R' },
      { x: 2920, y: 480, w: 150,  h: 24, solid: 'on',  ch: 'B' },
      { x: 3220, y: 540, w: 150,  h: 24, solid: 'off', ch: 'R' },
      // Sector 3: Final triple-lock chamber (Y floor -> R ceiling -> portal)
      { x: 3540, y: G,   w: 1380, h: 200 },
      { x: 3820, y: 120, w: 720,  h: 28, solid: 'on', ch: 'Y' },
    ],
    switches: [
      { x: 420,  y: G,   ch: 'R', timer: 7 },
      { x: 720,  y: 148, ch: 'Y', timer: 5, ceil: true },
      { x: 1960, y: G,   ch: 'B' },
      { x: 2140, y: 200, ch: 'R' },
      { x: 3740, y: G,   ch: 'Y' },
      { x: 4400, y: 148, ch: 'R', ceil: true },
    ],
    teleports: [
      { a: { x: 1800, y: G - 45 }, b: { x: 1900, y: 150 }, col: '#00f5d4' },
    ],
    hazards: [
      { x: 860,  y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
      { x: 2360, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'B' },
      { x: 2420, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R', inv: true },
      { x: 4000, y: 220, bot: { range: 320, speed: 170, fly: true }, ch: 'Y' },
      { x: 4160, y: 340, laser: { a: -Math.PI / 2, len: 210, sweep: { arc: 0.5, speed: 1.4 } } },
      { x: 4580, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
    ],
    tutorial: [
      { x: 0,    t: 'TIMED SEQUENCE',  s: 'Hit 7s RED, flip up to hit 5s ceiling YELLOW, then sprint across the yellow bridge!' },
      { x: 1720, t: 'INVERSION VAULT', s: 'Keep RED OFF and BLUE ON to pass the twin lasers and hollow bridge' },
      { x: 3560, t: 'TRIPLE LOCK',     s: 'Flip YELLOW on the floor, then flip up for ceiling RED to unlock the exit!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1740, y: G }, { x: 3580, y: G }],
    orbs: [[720,210],[1195,480],[1475,440],[2040,140],[2695,480],[2995,420],[3295,480],[4400,210],[4680,540]],
    portal: { x: 4760, y: G - 120, requires: ['R', 'Y', 'B'] },
  },
  {
    level: 4,
    doubleJump: true,
    gravityFlip: true,
    countdown: 55,
    name: 'PHASE 24 — COUNTDOWN SURVIVAL',
    desc: '55 seconds to survive the collapsing Final Dimension',
    start: { x: 80, y: G - 40 },
    platforms: [
      // A: turbo boost + rapid-collapse bridge
      { x: 0,    y: G,   w: 480,  h: 200 },
      { x: 500,  y: G,   w: 115,  h: 24, crumble: 0.22 },
      { x: 623,  y: G,   w: 115,  h: 24, crumble: 0.22 },
      { x: 746,  y: G,   w: 115,  h: 24, crumble: 0.22 },
      { x: 869,  y: G,   w: 115,  h: 24, crumble: 0.22 },
      { x: 992,  y: G,   w: 115,  h: 24, crumble: 0.22 },
      { x: 1140, y: G,   w: 440,  h: 200 },
      // B: gravity warp -> morphing ceiling run
      { x: 1720, y: 120, w: 320,  h: 28, morph: { w2: 140, speed: 2.4 } },
      { x: 2200, y: 120, w: 320,  h: 28, morph: { w2: 140, speed: 2.4, phase: Math.PI } },
      { x: 2660, y: G,   w: 440,  h: 200 },
      // C: invisible stepping stones under a sweeping laser
      { x: 3240, y: 520, w: 150,  h: 24, invis: true },
      { x: 3560, y: 450, w: 150,  h: 24, invis: true },
      { x: 3880, y: 520, w: 150,  h: 24, invis: true },
      { x: 4180, y: G,   w: 960,  h: 200 },
      // D: turbo chasm + final portal gauntlet
      { x: 5680, y: G,   w: 1120, h: 200 },
    ],
    teleports: [
      { a: { x: 1460, y: G - 45 }, b: { x: 1800, y: 190 }, col: '#ff9f1c', flip: true, oneWay: true },
    ],
    boosts: [
      { x: 340,  y: G - 40, dur: 2.5 },
      { x: 4620, y: G - 40, dur: 2.8 },
      { x: 5040, y: G - 40, dur: 2.8 },
    ],
    hazards: [
      { x: 800,  y: 440, spin: { r: 125, speed: 1.6, arms: 2 } },
      { x: 2100, y: 150, w: 20, h: 65 },
      { x: 3635, y: 140, laser: { a: Math.PI / 2, len: 330, sweep: { arc: 0.55, speed: 1.5 } } },
      { x: 3360, y: 390, bot: { range: 280, speed: 160, fly: true } },
      { x: 4860, y: G - 320, w: 24, h: 320, ch: 'R' },
      { x: 5940, y: G,   bot: { range: 280, speed: 200 } },
      { x: 6340, y: 460, spin: { r: 120, speed: -1.5, arms: 4 } },
    ],
    switches: [
      { x: 4420, y: G, ch: 'R', timer: 3 },
      { x: 5820, y: G, ch: 'B' },
    ],
    tutorial: [
      { x: 0,    t: 'DIMENSION COLLAPSE — 55s!', s: 'Grab the boost and sprint across the collapsing bridge!' },
      { x: 1200, t: 'CEILING WARP',              s: 'Take the gravity portal and ride the morphing ceilings' },
      { x: 2700, t: 'HIDDEN PATH',               s: 'Cross the invisible platforms past the drone and sweeping laser' },
      { x: 4220, t: 'TURBO GATE',                s: 'Hit 3s RED, grab the boosts, and clear the massive chasm!' },
      { x: 5700, t: 'FINAL SURVIVAL',            s: 'Flip BLUE to unlock the exit — dodge the bot and turbine!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1220, y: G }, { x: 2720, y: G }, { x: 4240, y: G }, { x: 5740, y: G }],
    orbs: [[790,540],[2000,210],[2360,210],[3315,460],[3635,390],[3955,460],[4740,540],[5400,460],[6100,520],[6480,540]],
    portal: { x: 6640, y: G - 120, requires: ['B'] },
  },
  {
    level: 4,
    doubleJump: true,
    gravityFlip: true,
    countdown: 75,
    name: 'PHASE 25 — FINAL ESCAPE',
    desc: 'The grand finale — master every mechanic to escape the Final Dimension',
    start: { x: 80, y: G - 40 },
    platforms: [
      // Sector 1: Boost conveyor + collapsing bridge
      { x: 0,    y: G,   w: 360,  h: 200 },
      { x: 360,  y: G,   w: 320,  h: 200, conveyor: 220 },
      { x: 740,  y: 550, w: 115,  h: 24, crumble: 0.25 },
      { x: 863,  y: 550, w: 115,  h: 24, crumble: 0.25 },
      { x: 986,  y: 550, w: 115,  h: 24, crumble: 0.25 },
      { x: 1109, y: 550, w: 115,  h: 24, crumble: 0.25 },
      { x: 1260, y: G,   w: 440,  h: 200 },
      // Sector 2: Gravity warp -> morphing ceiling + ceiling RED switch
      { x: 1840, y: 120, w: 680,  h: 28, morph: { w2: 520, speed: 1.8 } },
      { x: 2560, y: G,   w: 440,  h: 200 },
      // Sector 3: Moving + Blinking + Invisible gauntlet
      { x: 3120, y: 530, w: 130,  h: 24, move: { dx: 220, dy: 0, speed: 1.3 } },
      { x: 3620, y: 470, w: 140,  h: 24, blink: { on: 1.3, off: 0.9, offset: 0 } },
      { x: 3940, y: 430, w: 150,  h: 24, invis: true },
      // Sector 4: Middle hub + Portal vault (YELLOW) + BLUE switch
      { x: 4240, y: G,   w: 780,  h: 200 },
      { x: 4360, y: 200, w: 420,  h: 24 },
      // Sector 5: Orbiting gear wheel + yellow bridge -> final turbo runway
      { x: 5220, y: 480, w: 120,  h: 24, orbit: { r: 80, speed: 1.5 } },
      { x: 5560, y: 460, w: 160,  h: 24, solid: 'on', ch: 'Y' },
      { x: 5860, y: G,   w: 1360, h: 200 },
    ],
    teleports: [
      { a: { x: 1580, y: G - 45 }, b: { x: 1920, y: 190 }, col: '#ff9f1c', flip: true, oneWay: true },
      { a: { x: 4380, y: G - 45 }, b: { x: 4460, y: 150 }, col: '#00f5d4' },
    ],
    boosts: [
      { x: 560,  y: G - 40, dur: 2.5 },
      { x: 6460, y: G - 40, dur: 2.8 },
    ],
    switches: [
      { x: 2260, y: 148, ch: 'R', ceil: true },
      { x: 4680, y: 200, ch: 'Y' },
      { x: 4820, y: G,   ch: 'B' },
    ],
    hazards: [
      { x: 980,  y: 410, spin: { r: 120, speed: 1.6, arms: 2 } },
      { x: 2080, y: 148, w: 20, h: 50 },
      { x: 2740, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'R' },
      { x: 3440, y: 380, bot: { range: 260, speed: 170, fly: true } },
      { x: 4015, y: 140, laser: { a: Math.PI / 2, len: 300, sweep: { arc: 0.55, speed: 1.5 } } },
      { x: 4940, y: 260, laser: { a: Math.PI / 2, len: 340 }, ch: 'B' },
      { x: 5440, y: 390, spin: { r: 110, speed: -1.4, arms: 4 }, ch: 'Y' },
      { x: 6040, y: G,   bot: { range: 280, speed: 200 } },
      { x: 6760, y: G - 220, w: 20, h: 220, pulse: { on: 1.1, off: 1.5, offset: 0 } },
    ],
    tutorial: [
      { x: 0,    t: 'FINAL ESCAPE — 75s!', s: 'Every mechanic combined — boost across the collapsing bridge!' },
      { x: 1320, t: 'GRAVITY CEILING',     s: 'Warp upside down and flip the ceiling RED switch to cut the laser' },
      { x: 2800, t: 'DIMENSION GAUNTLET',  s: 'Moving, blinking and invisible platforms — dodge the drone & laser' },
      { x: 4260, t: 'THE LAST CIRCUITS',   s: 'Warp up for YELLOW, flip BLUE on the floor — then ride the gear wheel!' },
      { x: 5880, t: 'GRAND EXIT',          s: 'Dodge the bot, hit the boost, clear the pulsing wall and ESCAPE!' },
    ],
    checkpoints: [{ x: 80, y: G }, { x: 1320, y: G }, { x: 2620, y: G }, { x: 4280, y: G }, { x: 5900, y: G }],
    orbs: [[980,490],[2260,210],[3260,460],[3690,410],[4015,370],[4580,140],[5280,380],[5640,400],[6200,520],[6920,540]],
    portal: { x: 7060, y: G - 120, requires: ['R', 'Y', 'B'] },
  },
];
