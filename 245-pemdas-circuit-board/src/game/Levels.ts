import { LevelDef, OpSymbol } from '../types';
import { parseExpression, buildPatchedTokens, evaluateTokensFull } from './CircuitEngine';

export const OSCILLATOR_LAYERS = [
  { name: 'SUB BASS', short: 'SUB', color: 0x00f0ff },
  { name: 'WARM SAW', short: 'SAW', color: 0xffa834 },
  { name: 'DETUNED PAD', short: 'PAD', color: 0x39ff88 },
  { name: 'ARP PULSE', short: 'ARP', color: 0xff4fd8 },
  { name: 'RETRO LEAD', short: 'LEAD', color: 0xffe047 },
  { name: 'HARMONIC DRV', short: 'DRV', color: 0x7b61ff },
];

export function createCuratedLevels(): LevelDef[] {
  return [
    {
      id: 1,
      title: 'CIRCUIT 01 // POWER RAIL',
      subtitle: 'SEQUENCE MODE — MULTIPLY BEFORE ADD',
      mode: 'sequence',
      oscillatorUnlock: 0,
      oscillatorName: 'SUB BASS',
      tokens: parseExpression('4 + 3 × 2'),
      hint: 'Tap × before + to power up the Sub Bass oscillator.',
    },
    {
      id: 2,
      title: 'CIRCUIT 02 // PAREN GATE',
      subtitle: 'SEQUENCE MODE — PARENTHESES FIRST',
      mode: 'sequence',
      oscillatorUnlock: 1,
      oscillatorName: 'WARM SAW',
      tokens: parseExpression('( 4 + 3 ) × 2'),
      hint: 'Solve inside ( ) first — notice how grouping changes the output!',
    },
    {
      id: 3,
      title: 'CIRCUIT 03 // VOLTAGE PATCH',
      subtitle: 'PATCH MODE — PLACE ( ) TO HIT TARGET',
      mode: 'patch',
      oscillatorUnlock: 2,
      oscillatorName: 'DETUNED PAD',
      patchNumbers: [2, 6, 3, 4],
      patchOps: ['+', '×', '-'],
      targetVoltage: 20,
      initialParen: [1, 2],
      hint: 'Move ( ) around two or more numbers to reach 20V, then press TEST PATCH.',
    },
    {
      id: 4,
      title: 'CIRCUIT 04 // SIGNAL FLOW',
      subtitle: 'SEQUENCE MODE — LEFT TO RIGHT × AND ÷',
      mode: 'sequence',
      oscillatorUnlock: 3,
      oscillatorName: 'ARP PULSE',
      tokens: parseExpression('24 ÷ 6 × 2 + 5 - 3'),
      hint: '÷ and × share the same tier — always solve left to right!',
    },
    {
      id: 5,
      title: 'CIRCUIT 05 // BRACKET BUS',
      subtitle: 'SEQUENCE MODE — NESTED [ ] AND ( )',
      mode: 'sequence',
      oscillatorUnlock: 4,
      oscillatorName: 'RETRO LEAD',
      tokens: parseExpression('[ 18 - ( 4 + 2 ) ] ÷ 3 + 5'),
      hint: 'Work outward from the innermost ( ) into [ ] brackets.',
    },
    {
      id: 6,
      title: 'CIRCUIT 06 // CAPACITOR PATCH',
      subtitle: 'PATCH MODE — REROUTE THE DIVIDER',
      mode: 'patch',
      oscillatorUnlock: 5,
      oscillatorName: 'HARMONIC DRV',
      patchNumbers: [8, 12, 4, 2],
      patchOps: ['+', '÷', '×'],
      targetVoltage: 10,
      initialParen: [2, 3],
      hint: 'Wrap the addition in ( ) so it divides cleanly by 4.',
    },
    {
      id: 7,
      title: 'CIRCUIT 07 // TRIPLE NEST',
      subtitle: 'SEQUENCE MODE — BRACES { }, BRACKETS [ ], PARENS ( )',
      mode: 'sequence',
      tokens: parseExpression('{ 2 × [ 5 + ( 9 - 3 ) ] } - 4'),
      hint: 'Deepest first: ( ) then [ ] then { }, then finish outside.',
    },
    {
      id: 8,
      title: 'CIRCUIT 08 // VOLTAGE SPIKE',
      subtitle: 'SEQUENCE MODE — ERRATIC CAPACITOR DETECTED',
      mode: 'sequence',
      tokens: parseExpression('( 16 ÷ 4 + 2 ) × 3 - 5', { 3: [3, 4, 2] }),
      hint: 'Watch the flickering Voltage Spike node — math adapts to its live value!',
    },
    {
      id: 9,
      title: 'CIRCUIT 09 // PHASE INVERTER',
      subtitle: 'PATCH MODE — PRECISION TARGET VOLTAGE',
      mode: 'patch',
      patchNumbers: [36, 6, 3, 2, 4],
      patchOps: ['÷', '+', '×', '-'],
      targetVoltage: 4,
      initialParen: [0, 1],
      hint: 'Find which grouping turns 36 ÷ ... into an exact 4V output.',
    },
    {
      id: 10,
      title: 'CIRCUIT 10 // MASTER SYNTH',
      subtitle: 'FINALE — FULL GROUPING + VOLTAGE SPIKE',
      mode: 'sequence',
      tokens: parseExpression('{ [ ( 7 + 5 ) ÷ 3 ] × 4 + 6 } ÷ 2', { 4: [6, 8, 4] }),
      hint: 'Mastery test: ( ) -> [ ] -> { } while adapting to the flickering spike!',
    },
  ];
}

/**
 * Generates an endless procedural Grade 5 PEMDAS circuit (alternating Sequence and Patch modes)
 * with guaranteed clean integer arithmetic and occasional Voltage Spikes.
 */
export function generateEndlessLevel(levelNum: number): LevelDef {
  const isPatch = levelNum % 3 === 0;
  if (isPatch) {
    // Construct a guaranteed solvable Patch Mode puzzle where moving parens changes the result
    const templates: Array<{ nums: number[]; ops: OpSymbol[]; sol: [number, number]; init: [number, number] }> = [
      { nums: [5, 7, 3, 6], ops: ['+', '×', '-'], sol: [0, 1], init: [1, 2] },
      { nums: [40, 5, 3, 2], ops: ['÷', '+', '×'], sol: [1, 2], init: [0, 1] },
      { nums: [3, 9, 4, 2], ops: ['+', '÷', '×'], sol: [0, 1], init: [2, 3] },
      { nums: [24, 2, 4, 3], ops: ['÷', '+', '×'], sol: [1, 2], init: [0, 1] },
      { nums: [6, 4, 5, 2], ops: ['+', '×', '-'], sol: [0, 1], init: [2, 3] },
    ];
    const tpl = templates[(levelNum - 1) % templates.length];
    const solTokens = buildPatchedTokens(tpl.nums, tpl.ops, tpl.sol[0], tpl.sol[1]);
    const evaluated = evaluateTokensFull(solTokens);
    const target = evaluated.value ?? 12;
    return {
      id: levelNum,
      title: `ENDLESS #${levelNum} // PATCH LAB`,
      subtitle: 'PATCH MODE — ALIGN ( ) TO TARGET VOLTAGE',
      mode: 'patch',
      patchNumbers: [...tpl.nums],
      patchOps: [...tpl.ops],
      targetVoltage: target,
      initialParen: [...tpl.init],
      hint: `Place ( ) to route the circuit to exactly ${target}V.`,
    };
  }

  // Sequence mode endless templates with safe integer division and voltage spikes
  const seqTemplates: Array<{ expr: string; spikes?: Record<number, number[]> }> = [
    { expr: '{ [ ( 8 + 4 ) ÷ 2 ] × 3 } - 5', spikes: { 3: [3, 4, 2] } },
    { expr: '[ 30 ÷ ( 2 + 3 ) + 4 ] × 2', spikes: { 4: [2, 3, 5] } },
    { expr: '( 9 - 4 ) × ( 12 ÷ 3 + 2 )', spikes: { 4: [2, 5, 1] } },
    { expr: '{ 3 × [ 14 - ( 2 × 4 ) ] } ÷ 3', spikes: { 0: [3, 6, 9] } },
  ];
  const tpl = seqTemplates[(levelNum - 1) % seqTemplates.length];
  return {
    id: levelNum,
    title: `ENDLESS #${levelNum} // OVERDRIVE`,
    subtitle: 'SEQUENCE MODE — VOLTAGE SPIKE ACTIVE',
    mode: 'sequence',
    tokens: parseExpression(tpl.expr, tpl.spikes),
    hint: 'Solve innermost grouping first, then × / ÷ left to right, then + / -.',
  };
}
