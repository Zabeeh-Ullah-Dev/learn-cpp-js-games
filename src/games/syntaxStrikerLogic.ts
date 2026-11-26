export type PacketArchetype = 'drone' | 'dart' | 'cruiser';

export interface StrikerPrompt {
  id: string;
  language: 'cpp' | 'javascript';
  archetype: PacketArchetype;
  prompt: string;
  answer: string;
  acceptAlternatives?: string[];
  explanation: string;
}

export interface ActivePacket {
  uid: number;
  promptData: StrikerPrompt;
  x: number; // normalized 0.14..0.86
  y: number; // normalized 0..1 (1 = shield breach)
  speed: number; // normalized y per second
  vx: number; // lateral drift for darts/cruisers
  hp: number;
  maxHp: number;
  hitFlash: number;
}

export const STRIKER_PROMPTS: StrikerPrompt[] = [
  // Standard Drones (1-token syntax)
  {
    id: 'st-1',
    language: 'cpp',
    archetype: 'drone',
    prompt: 'std::___ << "Hi";',
    answer: 'cout',
    explanation: 'std::cout writes to standard output in C++.',
  },
  {
    id: 'st-2',
    language: 'javascript',
    archetype: 'drone',
    prompt: '5 ___ "5"  // false',
    answer: '===',
    explanation: 'Strict equality === checks both value and type.',
  },
  {
    id: 'st-3',
    language: 'cpp',
    archetype: 'drone',
    prompt: 'vec.___(42);',
    answer: 'push_back',
    explanation: 'push_back appends an element to a std::vector.',
  },
  {
    id: 'st-4',
    language: 'javascript',
    archetype: 'drone',
    prompt: 'arr.___(9); // append',
    answer: 'push',
    explanation: 'Array.prototype.push appends an item to the end.',
  },
  {
    id: 'st-5',
    language: 'cpp',
    archetype: 'drone',
    prompt: 'int* p = ___x;',
    answer: '&',
    explanation: 'The & operator takes the memory address of x.',
  },
  {
    id: 'st-6',
    language: 'javascript',
    archetype: 'drone',
    prompt: '___ pi = 3.14;',
    answer: 'const',
    explanation: 'const declares a non-reassignable block-scoped binding.',
  },
  {
    id: 'st-7',
    language: 'cpp',
    archetype: 'drone',
    prompt: 'vec.___() // length',
    answer: 'size',
    explanation: '.size() returns the number of elements in a C++ container.',
  },
  {
    id: 'st-8',
    language: 'javascript',
    archetype: 'drone',
    prompt: 'str.___ // char count',
    answer: 'length',
    explanation: 'Strings in JavaScript expose their character count via .length.',
  },

  // Fast Darts (quick output evaluation)
  {
    id: 'st-9',
    language: 'javascript',
    archetype: 'dart',
    prompt: '[1,2,3].length',
    answer: '3',
    explanation: 'Three items have length 3.',
  },
  {
    id: 'st-10',
    language: 'cpp',
    archetype: 'dart',
    prompt: '7 / 2  // C++ int',
    answer: '3',
    explanation: 'Integer division in C++ truncates toward zero.',
  },
  {
    id: 'st-11',
    language: 'javascript',
    archetype: 'dart',
    prompt: '10 % 3',
    answer: '1',
    explanation: 'Remainder of 10 divided by 3 is 1.',
  },
  {
    id: 'st-12',
    language: 'cpp',
    archetype: 'dart',
    prompt: 'true && false',
    answer: 'false',
    acceptAlternatives: ['0'],
    explanation: 'Logical AND requires both operands to be true.',
  },
  {
    id: 'st-13',
    language: 'javascript',
    archetype: 'dart',
    prompt: 'typeof 42',
    answer: 'number',
    acceptAlternatives: ['"number"'],
    explanation: 'All numeric literals in JS have typeof "number".',
  },
  {
    id: 'st-14',
    language: 'javascript',
    archetype: 'dart',
    prompt: 'Boolean(0)',
    answer: 'false',
    explanation: '0 is falsy in JavaScript.',
  },

  // Armored Cruisers (slightly richer expressions)
  {
    id: 'st-15',
    language: 'javascript',
    archetype: 'cruiser',
    prompt: '[2,4].map(x=>x*2)[1]',
    answer: '8',
    explanation: 'Mapped array is [4, 8], so index 1 is 8.',
  },
  {
    id: 'st-16',
    language: 'cpp',
    archetype: 'cruiser',
    prompt: 'vector<int> v={5,9}; v.back()',
    answer: '9',
    explanation: '.back() accesses the last element of a vector.',
  },
  {
    id: 'st-17',
    language: 'javascript',
    archetype: 'cruiser',
    prompt: '"code".slice(1, 3)',
    answer: 'od',
    acceptAlternatives: ['"od"'],
    explanation: 'slice(1, 3) extracts indices 1 and 2.',
  },
  {
    id: 'st-18',
    language: 'cpp',
    archetype: 'cruiser',
    prompt: 'int a=4; int* p=&a; *p+2',
    answer: '6',
    explanation: 'Dereferencing p gives 4; 4 + 2 equals 6.',
  },
];

export function normalizeAnswer(raw: string): string {
  return raw.trim().toLowerCase();
}

export function doesInputMatchPrompt(input: string, prompt: StrikerPrompt): boolean {
  const norm = normalizeAnswer(input);
  if (!norm) return false;
  if (norm === normalizeAnswer(prompt.answer)) return true;
  if (prompt.acceptAlternatives) {
    return prompt.acceptAlternatives.some((alt) => normalizeAnswer(alt) === norm);
  }
  return false;
}

/**
 * Finds the lowest (most urgent) active packet matching the player's answer.
 */
export function findMatchingPacket(packets: ActivePacket[], input: string): ActivePacket | null {
  const matches = packets.filter((p) => doesInputMatchPrompt(input, p.promptData));
  if (matches.length === 0) return null;
  matches.sort((a, b) => b.y - a.y);
  return matches[0];
}

export function computeStrikePoints(archetype: PacketArchetype, combo: number, yPos: number): number {
  const base = archetype === 'cruiser' ? 180 : archetype === 'dart' ? 140 : 100;
  const urgencyBonus = Math.round((1 - Math.min(1, Math.max(0, yPos))) * 40);
  const multiplier = Math.min(4, 1 + Math.floor(combo / 3) * 0.5);
  return Math.round((base + urgencyBonus) * multiplier);
}

export function computeWaveConfig(score: number): {
  wave: number;
  spawnIntervalSec: number;
  speedMultiplier: number;
  maxConcurrent: number;
} {
  const wave = 1 + Math.floor(score / 650);
  return {
    wave,
    spawnIntervalSec: Math.max(1.65, 3.4 - (wave - 1) * 0.25),
    speedMultiplier: Math.min(1.85, 1 + (wave - 1) * 0.14),
    maxConcurrent: Math.min(5, 2 + Math.floor(wave / 2)),
  };
}
