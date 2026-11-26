export type Direction = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West

export type BotAction = 'FORWARD' | 'LEFT' | 'RIGHT';

export interface GridPoint {
  x: number;
  y: number;
}

export interface BotLevel {
  id: number;
  name: string;
  concept: string;
  gridSize: number;
  start: GridPoint;
  startDir: Direction;
  goal: GridPoint;
  walls: GridPoint[];
  cores: GridPoint[];
  parSteps: number;
  starterScript: string;
  hint: string;
}

export interface TraceFrame {
  x: number;
  y: number;
  dir: Direction;
  collectedCores: string[];
  action: BotAction | 'START';
  status: 'ok' | 'collision' | 'win';
  message: string;
}

export interface SimulationOutcome {
  frames: TraceFrame[];
  won: boolean;
  collided: boolean;
  coresCollected: number;
  totalCores: number;
  commandsCount: number;
  score: number;
  error: string | null;
}

export const BOT_LEVELS: BotLevel[] = [
  {
    id: 1,
    name: 'Straight Vector',
    concept: 'Sequential Commands',
    gridSize: 6,
    start: { x: 1, y: 3 },
    startDir: 1,
    goal: { x: 4, y: 3 },
    walls: [
      { x: 2, y: 1 },
      { x: 3, y: 1 },
      { x: 2, y: 5 },
      { x: 3, y: 5 },
    ],
    cores: [{ x: 3, y: 3 }],
    parSteps: 3,
    starterScript: `moveForward();\nmoveForward();\nmoveForward();`,
    hint: 'Call moveForward() three times to collect the energy core and reach the exit pad.',
  },
  {
    id: 2,
    name: 'Right-Angle Corridor',
    concept: 'Orientation & Turns',
    gridSize: 6,
    start: { x: 1, y: 4 },
    startDir: 1,
    goal: { x: 4, y: 1 },
    walls: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 2 },
      { x: 1, y: 1 },
    ],
    cores: [
      { x: 4, y: 4 },
      { x: 4, y: 2 },
    ],
    parSteps: 7,
    starterScript: `repeat(3) {\n  moveForward();\n}\nturnLeft();\n// Move up to the goal\n`,
    hint: 'After turnLeft(), repeat moveForward() 3 more times to climb the corridor.',
  },
  {
    id: 3,
    name: 'Loop Compression',
    concept: 'for / repeat Loops',
    gridSize: 6,
    start: { x: 0, y: 5 },
    startDir: 0,
    goal: { x: 5, y: 0 },
    walls: [
      { x: 1, y: 4 },
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 4, y: 4 },
      { x: 3, y: 4 },
    ],
    cores: [
      { x: 0, y: 0 },
      { x: 3, y: 0 },
    ],
    parSteps: 11,
    starterScript: `repeat(5) {\n  moveForward();\n}\nturnRight();\nrepeat(5) {\n  moveForward();\n}`,
    hint: 'Climb 5 tiles along the left edge, turnRight(), then moveForward() 5 tiles across the top.',
  },
  {
    id: 4,
    name: 'Staircase Pattern',
    concept: 'Repeating Subroutines',
    gridSize: 6,
    start: { x: 0, y: 4 },
    startDir: 1,
    goal: { x: 4, y: 0 },
    walls: [
      { x: 0, y: 2 },
      { x: 2, y: 4 },
      { x: 3, y: 3 },
      { x: 1, y: 1 },
      { x: 4, y: 2 },
    ],
    cores: [
      { x: 1, y: 3 },
      { x: 2, y: 2 },
      { x: 3, y: 1 },
    ],
    parSteps: 16,
    starterScript: `repeat(4) {\n  moveForward();\n  turnLeft();\n  moveForward();\n  turnRight();\n}`,
    hint: 'Notice how one staircase step is: moveForward, turnLeft, moveForward, turnRight — repeated 4 times!',
  },
  {
    id: 5,
    name: 'Perimeter Sweep',
    concept: 'Nested Logic & Pathing',
    gridSize: 7,
    start: { x: 1, y: 5 },
    startDir: 0,
    goal: { x: 5, y: 5 },
    walls: [
      { x: 3, y: 5 },
      { x: 3, y: 4 },
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 4, y: 3 },
    ],
    cores: [
      { x: 1, y: 1 },
      { x: 5, y: 1 },
      { x: 5, y: 3 },
    ],
    parSteps: 14,
    starterScript: `repeat(4) {\n  moveForward();\n}\nturnRight();\nrepeat(4) {\n  moveForward();\n}\nturnRight();\nrepeat(4) {\n  moveForward();\n}`,
    hint: 'Trace an arch over the central wall: 4 forward, turnRight, 4 forward, turnRight, 4 forward.',
  },
];

export function pointKey(p: GridPoint): string {
  return `${p.x},${p.y}`;
}

/**
 * Parses C++/JS-style bot scripts supporting:
 * - moveForward() / forward()
 * - turnLeft() / left()
 * - turnRight() / right()
 * - repeat(N) { ... } and for (int i = 0; i < N; i++) { ... }
 */
export function parseBotScript(script: string): { actions: BotAction[]; error: string | null } {
  const cleaned = script
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim();

  if (!cleaned) {
    return { actions: [], error: 'Add at least one command before running the rover.' };
  }

  const actions: BotAction[] = [];
  const MAX_ACTIONS = 200;

  let index = 0;
  const len = cleaned.length;

  function skipWs() {
    while (index < len && /[\s;]/.test(cleaned[index])) index++;
  }

  function parseBlock(untilCloseBrace: boolean): string | null {
    while (index < len) {
      skipWs();
      if (index >= len) break;

      if (cleaned[index] === '}') {
        if (untilCloseBrace) {
          index++;
          return null;
        }
        return 'Unexpected closing brace "}".';
      }

      const slice = cleaned.slice(index);

      // repeat(N) { ... }
      const repeatMatch = slice.match(/^repeat\s*\(\s*(\d+)\s*\)\s*\{/);
      if (repeatMatch) {
        const count = Number(repeatMatch[1]);
        if (count > 30) return 'Loop count cannot exceed 30 in a single block.';
        index += repeatMatch[0].length;
        const bodyStart = index;
        // Find matching closing brace to repeat cleanly
        let depth = 1;
        let scan = index;
        while (scan < len && depth > 0) {
          if (cleaned[scan] === '{') depth++;
          else if (cleaned[scan] === '}') depth--;
          scan++;
        }
        if (depth !== 0) return 'Unclosed repeat(...) block — missing "}".';
        const bodyEnd = scan - 1;
        const innerText = cleaned.slice(bodyStart, bodyEnd);
        for (let r = 0; r < count; r++) {
          const sub = parseBotScript(innerText);
          if (sub.error) return sub.error;
          for (const act of sub.actions) {
            if (actions.length >= MAX_ACTIONS) return 'Program exceeded 200 steps.';
            actions.push(act);
          }
        }
        index = scan;
        continue;
      }

      // C++/JS for loop: for (int/let i = 0; i < N; i++) { ... }
      const forMatch = slice.match(
        /^for\s*\(\s*(?:int|let|var)\s+[a-zA-Z_]\w*\s*=\s*0\s*;\s*[a-zA-Z_]\w*\s*<\s*(\d+)\s*;\s*[a-zA-Z_]\w*\+\+\s*\)\s*\{/
      );
      if (forMatch) {
        const count = Number(forMatch[1]);
        if (count > 30) return 'Loop count cannot exceed 30 in a single block.';
        index += forMatch[0].length;
        let depth = 1;
        let scan = index;
        while (scan < len && depth > 0) {
          if (cleaned[scan] === '{') depth++;
          else if (cleaned[scan] === '}') depth--;
          scan++;
        }
        if (depth !== 0) return 'Unclosed for(...) block — missing "}".';
        const innerText = cleaned.slice(index, scan - 1);
        for (let r = 0; r < count; r++) {
          const sub = parseBotScript(innerText);
          if (sub.error) return sub.error;
          for (const act of sub.actions) {
            if (actions.length >= MAX_ACTIONS) return 'Program exceeded 200 steps.';
            actions.push(act);
          }
        }
        index = scan;
        continue;
      }

      const cmdMatch = slice.match(/^([a-zA-Z_]\w*)\s*\(\s*\)/);
      if (cmdMatch) {
        const name = cmdMatch[1];
        index += cmdMatch[0].length;
        if (actions.length >= MAX_ACTIONS) return 'Program exceeded 200 steps.';
        if (name === 'moveForward' || name === 'forward') {
          actions.push('FORWARD');
        } else if (name === 'turnLeft' || name === 'left') {
          actions.push('LEFT');
        } else if (name === 'turnRight' || name === 'right') {
          actions.push('RIGHT');
        } else {
          return `Unknown command "${name}()". Use moveForward(), turnLeft(), turnRight(), or repeat(n) { ... }.`;
        }
        continue;
      }

      const snippet = slice.slice(0, 18).split('\n')[0];
      return `Syntax error near "${snippet}".`;
    }

    if (untilCloseBrace) return 'Missing closing brace "}".';
    return null;
  }

  const err = parseBlock(false);
  if (err) return { actions: [], error: err };
  return { actions, error: null };
}

export function simulateBotLevel(level: BotLevel, script: string): SimulationOutcome {
  const parsed = parseBotScript(script);
  if (parsed.error) {
    return {
      frames: [],
      won: false,
      collided: false,
      coresCollected: 0,
      totalCores: level.cores.length,
      commandsCount: 0,
      score: 0,
      error: parsed.error,
    };
  }

  const wallSet = new Set(level.walls.map(pointKey));
  const coreSet = new Set(level.cores.map(pointKey));
  const collected = new Set<string>();

  let x = level.start.x;
  let y = level.start.y;
  let dir: Direction = level.startDir;

  const frames: TraceFrame[] = [
    {
      x,
      y,
      dir,
      collectedCores: [],
      action: 'START',
      status: 'ok',
      message: 'Rover positioned at launch pad.',
    },
  ];

  const deltas: Record<Direction, GridPoint> = {
    0: { x: 0, y: -1 },
    1: { x: 1, y: 0 },
    2: { x: 0, y: 1 },
    3: { x: -1, y: 0 },
  };

  let collided = false;
  let won = false;

  for (const action of parsed.actions) {
    if (action === 'LEFT') {
      dir = ((dir + 3) % 4) as Direction;
      frames.push({
        x,
        y,
        dir,
        collectedCores: [...collected],
        action,
        status: 'ok',
        message: 'Turned left 90°.',
      });
    } else if (action === 'RIGHT') {
      dir = ((dir + 1) % 4) as Direction;
      frames.push({
        x,
        y,
        dir,
        collectedCores: [...collected],
        action,
        status: 'ok',
        message: 'Turned right 90°.',
      });
    } else {
      const nx = x + deltas[dir].x;
      const ny = y + deltas[dir].y;
      const outOfBounds = nx < 0 || ny < 0 || nx >= level.gridSize || ny >= level.gridSize;
      if (outOfBounds || wallSet.has(pointKey({ x: nx, y: ny }))) {
        collided = true;
        frames.push({
          x,
          y,
          dir,
          collectedCores: [...collected],
          action,
          status: 'collision',
          message: outOfBounds ? 'Boundary reached — rover halted.' : 'Obstacle impact — rover halted.',
        });
        break;
      }

      x = nx;
      y = ny;
      const key = pointKey({ x, y });
      if (coreSet.has(key)) {
        collected.add(key);
      }

      const atGoal = x === level.goal.x && y === level.goal.y;
      const allCores = collected.size === level.cores.length;

      if (atGoal && allCores) {
        won = true;
        frames.push({
          x,
          y,
          dir,
          collectedCores: [...collected],
          action,
          status: 'win',
          message: 'Exit pad reached with all energy cores!',
        });
        break;
      }

      frames.push({
        x,
        y,
        dir,
        collectedCores: [...collected],
        action,
        status: 'ok',
        message: coreSet.has(key) ? 'Energy core collected!' : `Moved to (${x}, ${y}).`,
      });
    }
  }

  const efficiencyBonus = won ? Math.max(0, (level.parSteps + 4 - parsed.actions.length) * 15) : 0;
  const score = won ? 200 + level.id * 50 + efficiencyBonus : collected.size * 40;

  return {
    frames,
    won,
    collided,
    coresCollected: collected.size,
    totalCores: level.cores.length,
    commandsCount: parsed.actions.length,
    score,
    error: null,
  };
}
