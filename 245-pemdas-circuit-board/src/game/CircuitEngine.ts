import { CircuitToken, NumToken, OpSymbol, OpenBracket, CloseBracket } from '../types';

let _tokSeq = 0;
export function nextTokId(prefix = 't'): string {
  _tokSeq += 1;
  return `${prefix}_${_tokSeq}`;
}

export function cloneTokens(tokens: CircuitToken[]): CircuitToken[] {
  return tokens.map((t) => {
    if (t.type === 'num') {
      return {
        ...t,
        spikeValues: t.spikeValues ? [...t.spikeValues] : undefined,
      };
    }
    return { ...t };
  });
}

/**
 * Compute nesting depth at every token index.
 * Open brackets sit at the depth they open into; close brackets sit at the depth they close.
 */
export function computeDepths(tokens: CircuitToken[]): number[] {
  const depths: number[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'open') {
      depth += 1;
      depths.push(depth);
    } else if (t.type === 'close') {
      depths.push(depth);
      depth = Math.max(0, depth - 1);
    } else {
      depths.push(depth);
    }
  }
  return depths;
}

/**
 * Returns all token indices of operators that are strictly valid to evaluate next
 * according to Grade 5 Order of Operations (PEMDAS):
 * 1. Innermost grouping symbols first (highest nesting depth among remaining operators)
 * 2. Inside each innermost group, leftmost × or ÷ first
 * 3. Otherwise, leftmost + or - in that innermost group
 */
export function getValidOperatorIndices(tokens: CircuitToken[]): number[] {
  const depths = computeDepths(tokens);
  let maxOpDepth = -1;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'op' && depths[i] > maxOpDepth) {
      maxOpDepth = depths[i];
    }
  }
  if (maxOpDepth < 0) return [];

  // Partition operators at maxOpDepth into independent contiguous spans
  // (separated by any token whose depth < maxOpDepth or a close/open boundary).
  const spans: number[][] = [];
  let currentSpan: number[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'op' && depths[i] === maxOpDepth) {
      currentSpan.push(i);
    } else if (depths[i] < maxOpDepth || t.type === 'close' || t.type === 'open') {
      if (currentSpan.length > 0) {
        spans.push(currentSpan);
        currentSpan = [];
      }
    }
  }
  if (currentSpan.length > 0) spans.push(currentSpan);

  const valid: number[] = [];
  for (const span of spans) {
    const firstMulDiv = span.find((idx) => {
      const tok = tokens[idx];
      return tok.type === 'op' && (tok.op === '×' || tok.op === '÷');
    });
    if (firstMulDiv !== undefined) {
      valid.push(firstMulDiv);
    } else if (span.length > 0) {
      valid.push(span[0]);
    }
  }
  return valid;
}

/**
 * Provides a crisp educational short-circuit diagnostic message when a player taps an out-of-order operator.
 */
export function diagnoseWrongOperator(tokens: CircuitToken[], clickedIdx: number): string {
  const depths = computeDepths(tokens);
  let maxOpDepth = -1;
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type === 'op' && depths[i] > maxOpDepth) {
      maxOpDepth = depths[i];
    }
  }
  const clickedDepth = depths[clickedIdx] ?? 0;
  if (clickedDepth < maxOpDepth) {
    return 'SHORT CIRCUIT! SOLVE INNERMOST ( ) [ ] { } FIRST';
  }
  const clickedTok = tokens[clickedIdx];
  if (clickedTok?.type === 'op' && (clickedTok.op === '+' || clickedTok.op === '-')) {
    // Check if there is a × or ÷ at the same span
    let spanStart = clickedIdx;
    while (spanStart > 0 && depths[spanStart - 1] >= maxOpDepth && tokens[spanStart - 1].type !== 'open') {
      spanStart--;
    }
    let spanEnd = clickedIdx;
    while (spanEnd < tokens.length - 1 && depths[spanEnd + 1] >= maxOpDepth && tokens[spanEnd + 1].type !== 'close') {
      spanEnd++;
    }
    for (let i = spanStart; i <= spanEnd; i++) {
      const t = tokens[i];
      if (t.type === 'op' && (t.op === '×' || t.op === '÷')) {
        return 'SHORT CIRCUIT! SOLVE × / ÷ BEFORE + / -';
      }
    }
  }
  return 'SHORT CIRCUIT! EVALUATE SAME-TIER OPS LEFT TO RIGHT';
}

export function evalBinary(a: number, op: OpSymbol, b: number): number | null {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷':
      if (b === 0) return null;
      return a / b;
  }
}

export interface StepResult {
  nextTokens: CircuitToken[];
  leftVal: number;
  rightVal: number;
  op: OpSymbol;
  result: number;
  resultIndex: number;
  strippedBrackets: number;
}

export function applyOperator(tokens: CircuitToken[], opIdx: number): StepResult | null {
  const leftTok = tokens[opIdx - 1];
  const opTok = tokens[opIdx];
  const rightTok = tokens[opIdx + 1];
  if (!leftTok || !rightTok || leftTok.type !== 'num' || opTok.type !== 'op' || rightTok.type !== 'num') {
    return null;
  }
  const rawResult = evalBinary(leftTok.value, opTok.op, rightTok.value);
  if (rawResult === null || !Number.isFinite(rawResult)) return null;
  // Round to 2 decimals only if somehow non-integer (curated/endless levels are integers)
  const result = Number.isInteger(rawResult) ? rawResult : Math.round(rawResult * 100) / 100;

  const next = cloneTokens(tokens);
  const resToken: NumToken = {
    type: 'num',
    id: nextTokId('res'),
    value: result,
    isEvaluated: true,
  };
  next.splice(opIdx - 1, 3, resToken);
  let resIdx = opIdx - 1;
  let strippedBrackets = 0;

  // Strip any now-redundant single-number grouping pair: ( N ), [ N ], { N }
  while (
    resIdx > 0 &&
    resIdx < next.length - 1 &&
    next[resIdx - 1].type === 'open' &&
    next[resIdx + 1].type === 'close'
  ) {
    next.splice(resIdx + 1, 1);
    next.splice(resIdx - 1, 1);
    resIdx -= 1;
    strippedBrackets += 1;
  }

  return {
    nextTokens: next,
    leftVal: leftTok.value,
    rightVal: rightTok.value,
    op: opTok.op,
    result,
    resultIndex: resIdx,
    strippedBrackets,
  };
}

/**
 * Builds a CircuitToken[] from flat numbers, ops, and a movable parenthesis pair [openNumIdx, closeNumIdx].
 */
export function buildPatchedTokens(
  numbers: number[],
  ops: OpSymbol[],
  openNumIdx: number,
  closeNumIdx: number,
  spike?: { numIndex: number; values: number[]; currentIdx: number }
): CircuitToken[] {
  const tokens: CircuitToken[] = [];
  for (let i = 0; i < numbers.length; i++) {
    if (i === openNumIdx) {
      tokens.push({ type: 'open', id: nextTokId('po'), bracket: '(' });
    }
    const isSpike = spike && spike.numIndex === i;
    tokens.push({
      type: 'num',
      id: nextTokId('pn'),
      value: isSpike ? spike.values[spike.currentIdx % spike.values.length] : numbers[i],
      spikeValues: isSpike ? [...spike.values] : undefined,
      spikeIndex: isSpike ? spike.currentIdx : undefined,
    });
    if (i === closeNumIdx) {
      tokens.push({ type: 'close', id: nextTokId('pc'), bracket: ')' });
    }
    if (i < ops.length) {
      tokens.push({ type: 'op', id: nextTokId('pop'), op: ops[i] });
    }
  }
  return tokens;
}

/**
 * Evaluates a full token list in strict PEMDAS order and returns the final voltage + step trace.
 */
export function evaluateTokensFull(tokens: CircuitToken[]): {
  value: number | null;
  steps: { opIdx: number; result: number; snapshot: CircuitToken[] }[];
} {
  let cur = cloneTokens(tokens);
  const steps: { opIdx: number; result: number; snapshot: CircuitToken[] }[] = [];
  let guard = 0;
  while (cur.length > 1 && guard < 30) {
    guard += 1;
    const valid = getValidOperatorIndices(cur);
    if (valid.length === 0) return { value: null, steps };
    const opIdx = valid[0];
    const step = applyOperator(cur, opIdx);
    if (!step) return { value: null, steps };
    steps.push({ opIdx, result: step.result, snapshot: step.nextTokens });
    cur = step.nextTokens;
  }
  if (cur.length === 1 && cur[0].type === 'num') {
    return { value: cur[0].value, steps };
  }
  return { value: null, steps };
}

/**
 * Helper to parse a space-separated math expression string into CircuitToken[].
 * Supports numbers, +, -, ×, ÷, (, ), [, ], {, }.
 */
export function parseExpression(expr: string, spikes?: Record<number, number[]>): CircuitToken[] {
  const parts = expr.trim().split(/\s+/);
  const tokens: CircuitToken[] = [];
  let numCounter = 0;
  for (const part of parts) {
    if (part === '(' || part === '[' || part === '{') {
      tokens.push({ type: 'open', id: nextTokId('o'), bracket: part as OpenBracket });
    } else if (part === ')' || part === ']' || part === '}') {
      tokens.push({ type: 'close', id: nextTokId('c'), bracket: part as CloseBracket });
    } else if (part === '+' || part === '-' || part === '×' || part === '÷') {
      tokens.push({ type: 'op', id: nextTokId('op'), op: part as OpSymbol });
    } else {
      const val = Number(part);
      const spikeVals = spikes?.[numCounter];
      tokens.push({
        type: 'num',
        id: nextTokId('n'),
        value: spikeVals ? spikeVals[0] : val,
        spikeValues: spikeVals ? [...spikeVals] : undefined,
        spikeIndex: spikeVals ? 0 : undefined,
      });
      numCounter += 1;
    }
  }
  return tokens;
}
