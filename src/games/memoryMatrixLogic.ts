export interface ConceptPair {
  id: string;
  language: 'cpp' | 'javascript';
  code: string;
  meaning: string;
}

export interface MemoryCard {
  uid: string;
  pairId: string;
  language: 'cpp' | 'javascript';
  side: 'code' | 'meaning';
  text: string;
  matched: boolean;
}

export const CONCEPT_PAIRS: ConceptPair[] = [
  { id: 'p1', language: 'cpp', code: 'int* p = &x;', meaning: 'Stores address of x' },
  { id: 'p2', language: 'cpp', code: '*p = 42;', meaning: 'Writes 42 via pointer' },
  { id: 'p3', language: 'cpp', code: 'v.push_back(7);', meaning: 'Appends 7 to vector' },
  { id: 'p4', language: 'cpp', code: 'std::cout << x;', meaning: 'Streams x to stdout' },
  { id: 'p5', language: 'cpp', code: 'int a = 7 / 2;', meaning: 'Evaluates to 3' },
  { id: 'p6', language: 'cpp', code: 'v.empty()', meaning: 'True when size is 0' },
  { id: 'p7', language: 'cpp', code: 'sort(v.begin(), v.end())', meaning: 'Sorts vector ascending' },
  { id: 'p8', language: 'cpp', code: 'const int& ref', meaning: 'Read-only reference' },
  { id: 'p9', language: 'javascript', code: '[1,2,3].map(x => x*2)', meaning: 'Returns [2, 4, 6]' },
  { id: 'p10', language: 'javascript', code: '5 === "5"', meaning: 'Evaluates to false' },
  { id: 'p11', language: 'javascript', code: 'new Set([1,1,2]).size', meaning: 'Evaluates to 2' },
  { id: 'p12', language: 'javascript', code: '{ ...a, ...b }', meaning: 'Merges objects shallowly' },
  { id: 'p13', language: 'javascript', code: '[1,2,3].filter(x => x>1)', meaning: 'Returns [2, 3]' },
  { id: 'p14', language: 'javascript', code: 'const { id } = user', meaning: 'Destructures property' },
  { id: 'p15', language: 'javascript', code: 'typeof null', meaning: 'Returns "object"' },
  { id: 'p16', language: 'javascript', code: '[3,4].reduce((a,b)=>a+b,0)', meaning: 'Evaluates to 7' },
];

export function buildMemoryDeck(
  pairCount: number,
  filter: 'all' | 'cpp' | 'javascript',
  rng: () => number = Math.random
): MemoryCard[] {
  const pool =
    filter === 'all' ? [...CONCEPT_PAIRS] : CONCEPT_PAIRS.filter((p) => p.language === filter);

  // Fisher-Yates shuffle on pool
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const chosen = pool.slice(0, Math.min(pairCount, pool.length));
  const cards: MemoryCard[] = [];

  for (const pair of chosen) {
    cards.push({
      uid: `${pair.id}-code`,
      pairId: pair.id,
      language: pair.language,
      side: 'code',
      text: pair.code,
      matched: false,
    });
    cards.push({
      uid: `${pair.id}-meaning`,
      pairId: pair.id,
      language: pair.language,
      side: 'meaning',
      text: pair.meaning,
      matched: false,
    });
  }

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
}

export function isMatchingPair(a: MemoryCard, b: MemoryCard): boolean {
  return a.uid !== b.uid && a.pairId === b.pairId && a.side !== b.side;
}

export function calculateMemoryScore(pairsMatched: number, moves: number, streakMax: number): number {
  const base = pairsMatched * 120;
  const accuracyRatio = moves > 0 ? Math.min(1, pairsMatched / moves) : 1;
  const accuracyBonus = Math.round(accuracyRatio * 250);
  const streakBonus = streakMax * 35;
  return base + accuracyBonus + streakBonus;
}
