import type { GameId, Language, NavSection, ProblemTrack } from '../types';

export interface AppRouteState {
  section: NavSection;
  game: GameId | null;
  autoStart: boolean;
  problemId: string | null;
  problemTrack: 'all' | ProblemTrack;
  learnLanguage: Language | null;
  dailyMode: boolean;
}

export const SECTION_PATHS: Record<NavSection, string> = {
  overview: '/',
  learn: '/learn',
  'dsa-visual': '/dsa-visual',
  problems: '/problems',
  games: '/games',
};

export const SECTION_TITLES: Record<NavSection, string> = {
  overview: 'Axiom Code – Futuristic 3D C++ & JavaScript Coding Studio',
  learn: 'Learn C++ & JavaScript – Axiom Code',
  'dsa-visual': 'Learn DSA Visually – Axiom Code',
  problems: 'Problem Arena – Axiom Code',
  games: 'Coding Arcade Games – Axiom Code',
};

const VALID_GAMES: GameId[] = ['turbo-racer', 'cipher-runner'];
const VALID_TRACKS: ProblemTrack[] = ['fundamentals', 'oop', 'dsa'];
const VALID_SECTIONS: NavSection[] = ['overview', 'learn', 'dsa-visual', 'problems', 'games'];

export function parseRouteFromLocation(pathname: string, search: string): AppRouteState {
  const params = new URLSearchParams(search);
  const autoStart = params.get('autostart') === '1';
  const problemId = params.get('problem');
  const rawTrack = params.get('track');
  const rawLang = params.get('lang');
  const dailyMode = params.get('daily') === '1';
  const rawSectionQuery = params.get('section');
  const rawGameQuery = params.get('game');

  const problemTrack: 'all' | ProblemTrack = VALID_TRACKS.includes(rawTrack as ProblemTrack)
    ? (rawTrack as ProblemTrack)
    : 'all';
  const learnLanguage: Language | null =
    rawLang === 'cpp' || rawLang === 'javascript' ? rawLang : null;

  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // Sub-routes under /games/<gameId>
  if (cleanPath.startsWith('/games/')) {
    const slug = cleanPath.slice('/games/'.length);
    const game = VALID_GAMES.includes(slug as GameId) ? (slug as GameId) : null;
    return {
      section: 'games',
      game,
      autoStart,
      problemId: null,
      problemTrack: 'all',
      learnLanguage: null,
      dailyMode: false,
    };
  }

  // Legacy query-param game launch
  if (rawGameQuery && VALID_GAMES.includes(rawGameQuery as GameId)) {
    return {
      section: 'games',
      game: rawGameQuery as GameId,
      autoStart,
      problemId: null,
      problemTrack: 'all',
      learnLanguage: null,
      dailyMode: false,
    };
  }

  // Path-based multi-page routes
  if (cleanPath === '/learn') {
    return {
      section: 'learn',
      game: null,
      autoStart: false,
      problemId: null,
      problemTrack: 'all',
      learnLanguage,
      dailyMode: false,
    };
  }

  if (cleanPath === '/dsa-visual' || cleanPath === '/visualize') {
    return {
      section: 'dsa-visual',
      game: null,
      autoStart: false,
      problemId: null,
      problemTrack: 'all',
      learnLanguage: null,
      dailyMode: false,
    };
  }

  if (cleanPath === '/problems') {
    return {
      section: 'problems',
      game: null,
      autoStart: false,
      problemId,
      problemTrack,
      learnLanguage: null,
      dailyMode,
    };
  }

  if (cleanPath === '/games') {
    return {
      section: 'games',
      game: null,
      autoStart,
      problemId: null,
      problemTrack: 'all',
      learnLanguage: null,
      dailyMode: false,
    };
  }

  // Fallback legacy ?section=... query parameter
  if (rawSectionQuery && VALID_SECTIONS.includes(rawSectionQuery as NavSection)) {
    return {
      section: rawSectionQuery as NavSection,
      game: null,
      autoStart,
      problemId,
      problemTrack,
      learnLanguage,
      dailyMode,
    };
  }

  return {
    section: 'overview',
    game: null,
    autoStart: false,
    problemId: null,
    problemTrack: 'all',
    learnLanguage: null,
    dailyMode: false,
  };
}

export function buildRouteUrl(opts: {
  section: NavSection;
  game?: GameId | null;
  problemId?: string | null;
  problemTrack?: 'all' | ProblemTrack;
  learnLanguage?: Language;
  dailyMode?: boolean;
}): string {
  if (opts.section === 'games' && opts.game) {
    return `/games/${opts.game}`;
  }

  const basePath = SECTION_PATHS[opts.section];
  const params = new URLSearchParams();

  if (opts.section === 'problems') {
    if (opts.problemId) params.set('problem', opts.problemId);
    if (opts.problemTrack && opts.problemTrack !== 'all') params.set('track', opts.problemTrack);
    if (opts.dailyMode) params.set('daily', '1');
  } else if (opts.section === 'learn' && opts.learnLanguage) {
    params.set('lang', opts.learnLanguage);
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
