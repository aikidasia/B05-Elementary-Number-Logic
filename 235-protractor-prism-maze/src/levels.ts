import { ChamberConfig } from './types';

// Logical chamber coordinate space: 1000 x 640
// Outer walls frame the chamber cleanly inside 0..1000, 0..640.
// Every target angle is verified with exact Law of Reflection:
// Given incoming beam traveling along dirDeg, refBaseDeg = (dirDeg + 180) % 360.
// Reflected ray travels along outDeg = (refBaseDeg + arcSign * targetAngleDeg + 360) % 360.
// Mirror normal bisects refBaseDeg and outDeg: normalDeg = refBaseDeg + arcSign * (targetAngleDeg / 2).

export const WORLD_W = 1000;
export const WORLD_H = 640;

export const CHAMBERS: ChamberConfig[] = [
  // CHAMBER I: Acute Angle (< 90°)
  {
    index: 0,
    roman: 'I',
    name: 'The Acute Alcove',
    skillBadge: 'Acute Angles (< 90°)',
    goalText: 'Rotate the brass mirror to form an Acute angle (< 90°) and strike the crystal.',
    hintText: 'An Acute angle is smaller than 90°. Try aligning the protractor near 60°!',
    winText: 'You measured a 60° Acute angle! Acute angles are always greater than 0° and less than 90°.',
    emitter: { x: 130, y: 420, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 640,
        y: 420,
        refBaseDeg: 180,
        arcSign: 1, // sweeps clockwise from 180° (West) upward toward 240° (Up-Left)
        initialAngleDeg: 115,
        targetAngleDeg: 60,
      },
    ],
    // From (640, 420) along 240°: cos(240)=-0.5, sin(240)=-0.866 -> dist 260 => (510, 195)
    receivers: [{ id: 'r1', x: 510, y: 195, requiredColor: 'gold' }],
    walls: [
      { x: 260, y: 120, w: 72, h: 190 },
      { x: 760, y: 150, w: 72, h: 200 },
    ],
  },

  // CHAMBER II: Right Angles (= 90°)
  {
    index: 1,
    roman: 'II',
    name: 'Right-Angle Sanctum',
    skillBadge: 'Right Angles (= 90°)',
    goalText: 'Use two crisp 90° Right-angle reflections to route the sunbeam around the pillar.',
    hintText: 'A Right angle is exactly 90° — a square corner! Set both mirrors to 90°.',
    winText: 'Two perfect 90° Right angles! Right angles form square corners and bounce beams perpendicularly.',
    emitter: { x: 130, y: 180, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 740,
        y: 180,
        refBaseDeg: 180,
        arcSign: -1, // sweeps from 180° (West) down to 90° (South)
        initialAngleDeg: 55,
        targetAngleDeg: 90,
      },
      {
        id: 'm2',
        x: 740,
        y: 470,
        refBaseDeg: 270, // incoming from North
        arcSign: -1, // sweeps from 270° (North) left to 180° (West)
        initialAngleDeg: 125,
        targetAngleDeg: 90,
      },
    ],
    receivers: [{ id: 'r1', x: 240, y: 470, requiredColor: 'gold' }],
    walls: [
      { x: 340, y: 270, w: 260, h: 110 },
    ],
  },

  // CHAMBER III: Obtuse Angles (> 90°)
  {
    index: 2,
    roman: 'III',
    name: 'The Obtuse Gallery',
    skillBadge: 'Obtuse Angles (> 90°)',
    goalText: 'Open the first mirror wide to an Obtuse angle (> 90°) to clear the temple wall.',
    hintText: 'An Obtuse angle is wider than 90° and less than 180°. Aim Mirror 1 around 130°!',
    winText: 'Brilliant! Mirror 1 used a 130° Obtuse angle to reach Mirror 2, then a 70° Acute angle hit the crystal.',
    emitter: { x: 120, y: 460, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 380,
        y: 460,
        refBaseDeg: 180,
        arcSign: 1, // 180 + 130 = 310° (Up-Right)
        initialAngleDeg: 75,
        targetAngleDeg: 130,
      },
      {
        // From (380, 460) along 310° (cos=0.6428, sin=-0.7660), dist 350 => (605, 192)
        id: 'm2',
        x: 605,
        y: 192,
        refBaseDeg: 130, // incoming was 310°, so back-ref is 130°
        arcSign: -1, // 130 - 70 = 60° (Down-Right)
        initialAngleDeg: 115,
        targetAngleDeg: 70,
      },
    ],
    // From (605, 192) along 60° (cos=0.5, sin=0.866), dist 290 => (750, 443)
    receivers: [{ id: 'r1', x: 750, y: 443, requiredColor: 'gold' }],
    walls: [
      { x: 520, y: 390, w: 96, h: 160 },
      { x: 220, y: 150, w: 96, h: 160 },
    ],
  },

  // CHAMBER IV: Additive Angles in a 90° Corner
  {
    index: 3,
    roman: 'IV',
    name: 'Corner of Ninety',
    skillBadge: 'Additive 90° Corners',
    goalText: 'Solve the unknown adjacent angle inside the carved 90° corner: 35° + ? = 90°.',
    hintText: 'Subtract the known 35° sector from the 90° right corner: 90° - 35° = 55°.',
    winText: 'Spot on! 35° + 55° = 90°. Adjacent angles inside a right angle always add up to 90°.',
    emitter: { x: 130, y: 460, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 680,
        y: 460,
        refBaseDeg: 180,
        arcSign: 1, // 180 + 55 = 235° (Up-Left)
        initialAngleDeg: 25,
        targetAngleDeg: 55,
      },
    ],
    // From (680, 460) along 235° (cos=-0.5736, sin=-0.8192), dist 340 => (485, 181)
    receivers: [{ id: 'r1', x: 485, y: 181, requiredColor: 'gold' }],
    walls: [
      { x: 250, y: 140, w: 80, h: 200 },
      { x: 750, y: 170, w: 80, h: 220 },
    ],
    clues: [
      {
        mirrorId: 'm1',
        totalDeg: 90,
        knownDeg: 35,
        unknownDeg: 55,
        startDeg: 180,
        arcSign: 1,
        equationLabel: '35° + ? = 90°',
      },
    ],
  },

  // CHAMBER V: Additive Angles on a 180° Straight Line
  {
    index: 4,
    roman: 'V',
    name: 'The Straight-Line Arch',
    skillBadge: 'Additive 180° Lines',
    goalText: 'Solve for the unknown angle along the 180° straight arch: 115° + ? = 180°.',
    hintText: 'A straight line measures 180°. Compute 180° - 115° = 65° for Mirror 1, then bounce into the crystal!',
    winText: 'Masterful! 115° + 65° = 180°. Supplementary angles along a straight line always sum to 180°.',
    emitter: { x: 130, y: 480, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 560,
        y: 480,
        refBaseDeg: 180,
        arcSign: 1, // 180 + 65 = 245° (Up-Left)
        initialAngleDeg: 120,
        targetAngleDeg: 65,
      },
      {
        // From (560, 480) along 245° (cos=-0.4226, sin=-0.9063), dist 320 => (425, 190)
        id: 'm2',
        x: 425,
        y: 190,
        refBaseDeg: 65, // incoming was 245°, back-ref is 65°
        arcSign: -1, // 65 - 65 = 0° (East)
        initialAngleDeg: 110,
        targetAngleDeg: 65,
      },
    ],
    // From (425, 190) along 0° (East), dist 375 => (800, 190)
    receivers: [{ id: 'r1', x: 800, y: 190, requiredColor: 'gold' }],
    walls: [
      { x: 640, y: 270, w: 170, h: 80 },
    ],
    clues: [
      {
        mirrorId: 'm1',
        totalDeg: 180,
        knownDeg: 115,
        unknownDeg: 65,
        startDeg: 180,
        arcSign: 1,
        equationLabel: '115° + ? = 180°',
      },
    ],
  },

  // CHAMBER VI: Prism-Splitting Double Reflector
  {
    index: 5,
    roman: 'VI',
    name: 'Twin Prism Vault',
    skillBadge: 'Prism Splitters',
    goalText: 'Align the crystal prism splitter so its two rainbow rays strike both receivers at once!',
    hintText: 'The prism splits one beam into two rays 120° apart. Set the prism angle to 120° (Obtuse) so both rays strike the crystals!',
    winText: 'Dazzling! Setting the prism to 120° (Obtuse) sent twin rays at 300° and 60°, awakening both crystals at once!',
    emitter: { x: 130, y: 340, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'p1',
        x: 460,
        y: 340,
        refBaseDeg: 180,
        arcSign: 1,
        initialAngleDeg: 75,
        targetAngleDeg: 120,
        isPrism: true,
        splitOffsetDeg: 120,
      },
    ],
    // Primary from (460, 340) along 300° (0.5, -0.866), dist 220 => (570, 149)
    // Secondary from (460, 340) along 60° (0.5, +0.866), dist 220 => (570, 531)
    receivers: [
      { id: 'r1', x: 570, y: 149, requiredColor: 'gold' },
      { id: 'r2', x: 570, y: 531, requiredColor: 'gold' },
    ],
    walls: [
      { x: 740, y: 260, w: 90, h: 160 },
    ],
  },

  // CHAMBER VII: Moving Cloud Banks & Stained Glass Panels
  {
    index: 6,
    roman: 'VII',
    name: 'Cloud & Stained Glass Spire',
    skillBadge: 'Filters & Timing',
    goalText: 'Pass the sunbeam through the ruby stained glass and time your shot between drifting clouds!',
    hintText: 'Wait for the cloud bank to drift clear, then set Mirror 1 to 90° (Right) through the ruby glass and Mirror 2 to 65° (Acute)!',
    winText: 'Perfect timing and geometry! The ruby stained glass filtered the beam to match the ruby crystal.',
    emitter: { x: 130, y: 180, dirDeg: 0, color: 'gold' },
    mirrors: [
      {
        id: 'm1',
        x: 420,
        y: 180,
        refBaseDeg: 180,
        arcSign: -1, // 180 - 90 = 90° (South)
        initialAngleDeg: 50,
        targetAngleDeg: 90,
      },
      {
        id: 'm2',
        x: 420,
        y: 470,
        refBaseDeg: 270,
        arcSign: 1, // 270 + 65 = 335° (Up-Right)
        initialAngleDeg: 115,
        targetAngleDeg: 65,
      },
    ],
    receivers: [{ id: 'r1', x: 764, y: 309, requiredColor: 'ruby' }],
    walls: [
      { x: 560, y: 150, w: 72, h: 130 },
    ],
    stainedGlass: [
      // Sits horizontally across the vertical beam from m1(420,180) to m2(420,470)
      { id: 'sg1', x1: 350, y1: 325, x2: 490, y2: 325, color: 'ruby' },
    ],
    clouds: [
      // Drifts vertically across the path between m2(420,470) and r1(764,309)
      {
        id: 'c1',
        x1: 590,
        y1: 230,
        x2: 590,
        y2: 520,
        radiusX: 52,
        radiusY: 34,
        speed: 0.14,
        phase: 0.1,
      },
    ],
  },

  // CHAMBER VIII: Grand Clockwork Observatory (Rotating Pillar Gear + Prism + Stained Glass + Cloud + 180° Clue)
  {
    index: 7,
    roman: 'VIII',
    name: 'Grand Clockwork Observatory',
    skillBadge: 'Master Observatory',
    goalText: 'Solve the 180° gear-mounted mirror, split through the prism, filter sapphire light, and dodge the cloud!',
    hintText: 'On Mirror 1, solve 50° + ? = 180° (130°) and fire when the brass gear aligns! Set the Prism to 130°.',
    winText: 'Grand Light-Keeper! You mastered acute, right, obtuse, and additive angles across the entire observatory!',
    emitter: { x: 110, y: 470, dirDeg: 0, color: 'gold' },
    gears: [
      {
        id: 'g1',
        cx: 350,
        cy: 470,
        radius: 68,
        mountRadius: 34,
        centerAngleRad: 0, // When angleRad == 0, mount is at (384, 470) right on y=470!
        swingRad: 0.55,
        speed: 0.55,
        phase: 0,
      },
    ],
    mirrors: [
      {
        id: 'm1',
        x: 384,
        y: 470,
        refBaseDeg: 180,
        arcSign: 1, // Wait: if incoming is East (0°), refBase=180°. To go Up-Right to prism at (560, 260):
        // dx = 176, dy = -210 -> atan2(-210, 176) = -50° = 310°!
        // 310° - 180° = 130° (Obtuse)! And on a 180° straight arch: 50° + ? = 180° => ? = 130°!
        initialAngleDeg: 85,
        targetAngleDeg: 130,
        gearId: 'g1',
        gearAngleOffset: 0,
      },
      {
        // From (384, 470) along 310° (cos=0.6428, sin=-0.7660), dist 274 => (560, 260)
        id: 'p1',
        x: 560,
        y: 260,
        refBaseDeg: 130, // back toward m1
        arcSign: -1, // 130 - 130 = 0° (East), split +70° => 70° (Down-Right)
        initialAngleDeg: 70,
        targetAngleDeg: 130,
        isPrism: true,
        splitOffsetDeg: 70,
      },
    ],
    receivers: [
      { id: 'r1', x: 830, y: 260, requiredColor: 'sapphire' },
      { id: 'r2', x: 647, y: 500, requiredColor: 'gold' },
    ],
    walls: [
      { x: 190, y: 150, w: 80, h: 170 },
    ],
    stainedGlass: [
      { id: 'sg1', x1: 700, y1: 195, x2: 700, y2: 325, color: 'sapphire' },
    ],
    clouds: [
      {
        id: 'c1',
        x1: 745,
        y1: 145,
        x2: 745,
        y2: 390,
        radiusX: 46,
        radiusY: 32,
        speed: 0.13,
        phase: 0.45,
      },
    ],
    clues: [
      {
        mirrorId: 'm1',
        totalDeg: 180,
        knownDeg: 50,
        unknownDeg: 130,
        startDeg: 180,
        arcSign: 1,
        equationLabel: '50° + ? = 180°',
      },
    ],
  },
];
