import React, { useMemo, useState } from 'react';
import { Github, Linkedin } from 'lucide-react';
import type {
  GameId,
  Language,
  Lesson,
  NavSection,
  Problem,
  ProblemTrack,
  SocialLinks,
  StreakState,
  UserProgress,
} from './types';
import {
  loadProgress,
  loadSocialLinks,
  recordGameScore,
  saveProgress,
  saveSocialLinks,
} from './utils/storage';
import { loadAndSyncDailyStreak } from './utils/streak';
import { TopBar } from './components/TopBar';
import { OverviewSection } from './components/OverviewSection';
import { LearnSection } from './components/LearnSection';
import { ProblemsSection } from './components/ProblemsSection';
import { GamesSection } from './components/GamesSection';

function readInitialRoute(): {
  section: NavSection;
  game: GameId | null;
  autoStart: boolean;
} {
  if (typeof window === 'undefined') {
    return { section: 'overview', game: null, autoStart: false };
  }
  const params = new URLSearchParams(window.location.search);
  const rawSection = params.get('section');
  const rawGame = params.get('game');
  const autoStart = params.get('autostart') === '1';

  const validGames: GameId[] = ['turbo-racer', 'cipher-runner'];
  const game = validGames.includes(rawGame as GameId) ? (rawGame as GameId) : null;

  if (game) {
    return { section: 'games', game, autoStart };
  }

  const validSections: NavSection[] = ['overview', 'learn', 'problems', 'games'];
  const section = validSections.includes(rawSection as NavSection)
    ? (rawSection as NavSection)
    : 'overview';

  return { section, game: null, autoStart };
}

export const App: React.FC = () => {
  const initial = useMemo(() => readInitialRoute(), []);
  const [activeSection, setActiveSection] = useState<NavSection>(initial.section);
  const [learnLanguage, setLearnLanguage] = useState<Language>('cpp');
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedProblemTrack, setSelectedProblemTrack] = useState<'all' | ProblemTrack>('all');
  const [activeGame, setActiveGame] = useState<GameId | null>(initial.game);
  const [autoStartGame, setAutoStartGame] = useState<boolean>(initial.autoStart);
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [streak] = useState<StreakState>(() => loadAndSyncDailyStreak());
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(() => loadSocialLinks());

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    if (section !== 'games') {
      setActiveGame(null);
      setAutoStartGame(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTrack = (language: Language) => {
    setLearnLanguage(language);
    setActiveSection('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProblemTrack = (track: ProblemTrack) => {
    setSelectedProblemTrack(track);
    setSelectedProblemId(null);
    setActiveSection('problems');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProblem = (problemId: string) => {
    setSelectedProblemTrack('all');
    setSelectedProblemId(problemId);
    setActiveSection('problems');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchGame = (gameId: GameId) => {
    setActiveGame(gameId);
    setAutoStartGame(false);
    setActiveSection('games');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (lesson: Lesson) => {
    setProgress((prev) => {
      if (prev.completedLessons.includes(lesson.id)) return prev;
      const next: UserProgress = {
        ...prev,
        completedLessons: [...prev.completedLessons, lesson.id],
        xp: prev.xp + lesson.xp,
      };
      saveProgress(next);
      return next;
    });
  };

  const handleSolveProblem = (problem: Problem) => {
    setProgress((prev) => {
      if (prev.solvedProblems.includes(problem.id)) return prev;
      const next: UserProgress = {
        ...prev,
        solvedProblems: [...prev.solvedProblems, problem.id],
        xp: prev.xp + problem.xp,
      };
      saveProgress(next);
      return next;
    });
  };

  const handleRecordGameScore = (gameId: GameId, score: number, xpGain: number) => {
    setProgress((prev) => recordGameScore(prev, gameId, score, xpGain));
  };

  const handleUpdateSocialLinks = (next: SocialLinks) => {
    setSocialLinks(next);
    saveSocialLinks(next);
  };

  const inActiveGame = activeSection === 'games' && activeGame !== null;

  return (
    <div className="flex min-h-screen flex-col bg-[#060918] text-slate-100">
      <TopBar
        activeSection={activeSection}
        streak={streak}
        onNavigate={handleNavigate}
        onStartCoding={() => handleNavigate('problems')}
      />

      <main className="flex-1">
        {activeSection === 'overview' && (
          <OverviewSection
            progress={progress}
            streak={streak}
            socialLinks={socialLinks}
            onUpdateSocialLinks={handleUpdateSocialLinks}
            onNavigate={handleNavigate}
            onOpenTrack={handleOpenTrack}
            onOpenProblemTrack={handleOpenProblemTrack}
            onOpenProblem={handleOpenProblem}
            onLaunchGame={handleLaunchGame}
          />
        )}

        {activeSection === 'learn' && (
          <LearnSection
            initialLanguage={learnLanguage}
            completedLessons={progress.completedLessons}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {activeSection === 'problems' && (
          <ProblemsSection
            initialProblemId={selectedProblemId}
            initialTrack={selectedProblemTrack}
            solvedProblems={progress.solvedProblems}
            onSolveProblem={handleSolveProblem}
          />
        )}

        {activeSection === 'games' && (
          <GamesSection
            activeGame={activeGame}
            autoStartGame={autoStartGame}
            progress={progress}
            onSelectGame={(g) => {
              setActiveGame(g);
              setAutoStartGame(false);
            }}
            onRecordGameScore={handleRecordGameScore}
          />
        )}
      </main>

      {!inActiveGame && (
        <footer className="border-t border-indigo-950/90 bg-[#060918]">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
            <p className="text-slate-300">
              Axiom Code · Fundamentals, OOP &amp; DSA Studio for C++ &amp; JavaScript
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => handleOpenProblemTrack('fundamentals')}
                className="hover:text-amber-300 transition-colors"
              >
                Fundamentals
              </button>
              <button
                type="button"
                onClick={() => handleOpenProblemTrack('oop')}
                className="hover:text-violet-300 transition-colors"
              >
                OOP
              </button>
              <button
                type="button"
                onClick={() => handleOpenProblemTrack('dsa')}
                className="hover:text-emerald-300 transition-colors"
              >
                DSA (150)
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('games')}
                className="hover:text-cyan-300 transition-colors"
              >
                Games
              </button>
              <span aria-hidden="true" className="hidden sm:inline text-slate-700">|</span>
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Profile"
                className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-[#38BDF8] transition-colors"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
              </a>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Profile"
                className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

export default App;
