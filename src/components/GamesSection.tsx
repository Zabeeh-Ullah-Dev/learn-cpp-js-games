import React, { useState } from 'react';
import { Car, Compass, Gamepad2, Play } from 'lucide-react';
import type { GameId, UserProgress } from '../types';
import { TurboRacerGame } from './games/TurboRacerGame';
import { CipherRunnerGame } from './games/CipherRunnerGame';
import { Tilt3DCard } from './Tilt3DCard';

interface GamesSectionProps {
  activeGame: GameId | null;
  autoStartGame: boolean;
  progress: UserProgress;
  onSelectGame: (gameId: GameId | null) => void;
  onRecordGameScore: (gameId: GameId, score: number, xpGain: number) => void;
}

const GAME_CATALOG: {
  id: GameId;
  title: string;
  genre: string;
  scope: string;
  mechanic: string;
  description: string;
  image: string;
  accent: 'emerald' | 'amber';
}[] = [
  {
    id: 'turbo-racer',
    title: 'Turbo Code Racer 3D',
    genre: '3D WebGL Grand Prix Racing',
    scope: 'Beginner · Fundamentals · OOP (C++ & JS)',
    mechanic: '1-Line Code = 3D Nitro Boost & Overtake',
    description:
      'Drive a glossy 3D supercar across a sunlit 3-lane coastal Grand Prix highway. Write a single line of C++ or JavaScript code to ignite Nitro Boost, blast past rival cars, and cross the 2,800m checkered gantry.',
    image: '/src/assets/images/game_turbo_racer_1795711333915.jpg',
    accent: 'emerald',
  },
  {
    id: 'cipher-runner',
    title: 'Cipher Runner 3D',
    genre: '3D WebGL Temple Run Adventure',
    scope: 'Beginner · Fundamentals · OOP (C++ & JS)',
    mechanic: '1-Line Code = 3D Jump, Slide & Rune Dash',
    description:
      'Sprint across a sunlit 3D ancient sandstone temple causeway framed by stepped pyramids. Write 1 line of C++ or JavaScript code to Jump chasms, Slide under stone lintel arches, and Dash through rune gates.',
    image: '/src/assets/images/game_cipher_runner_1795711334626.jpg',
    accent: 'amber',
  },
];

export const GamesSection: React.FC<GamesSectionProps> = ({
  activeGame,
  autoStartGame,
  progress,
  onSelectGame,
  onRecordGameScore,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (activeGame === 'turbo-racer') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <TurboRacerGame
          bestScore={progress.gameBestScores['turbo-racer']}
          autoStart={autoStartGame}
          onExit={() => onSelectGame(null)}
          onScoreUpdate={(score) =>
            onRecordGameScore('turbo-racer', score, Math.min(250, Math.round(score / 12)))
          }
        />
      </div>
    );
  }

  if (activeGame === 'cipher-runner') {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <CipherRunnerGame
          bestScore={progress.gameBestScores['cipher-runner']}
          autoStart={autoStartGame}
          onExit={() => onSelectGame(null)}
          onScoreUpdate={(score) =>
            onRecordGameScore('cipher-runner', score, Math.min(250, Math.round(score / 12)))
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#DCE4DA] pb-6">
        <p className="font-mono text-xs font-semibold text-[#0B6E4F]">
          Beginner · Fundamentals · OOP 3D Arcade
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111C18] sm:text-4xl">
          One-Line Code Arcade Games
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
          Designed specifically for Beginners, Programming Fundamentals, and OOP—never heavy DSA.
          Write a single clean line of C++ or JavaScript to ignite nitro or clear temple obstacles.
        </p>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {GAME_CATALOG.map((game) => {
          const isEmerald = game.accent === 'emerald';
          return (
            <Tilt3DCard
              key={game.id}
              as="article"
              maxTilt={3.8}
              className="flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E2EAE0] bg-[#ECF0EA]">
                {!failedImages[game.id] ? (
                  <img
                    src={game.image}
                    alt={`${game.title} — ${game.genre}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [game.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#ECF0EA]">
                    <Gamepad2 className="h-12 w-12 text-[#0B6E4F]" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#6D7E76]">
                    {isEmerald ? (
                      <Car className="h-4 w-4 text-[#0B6E4F]" />
                    ) : (
                      <Compass className="h-4 w-4 text-[#B96D12]" />
                    )}
                    <span>{game.genre}</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#111C18]">
                    {game.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B5D55]">
                    {game.description}
                  </p>
                  <p
                    className={`mt-4 font-mono text-xs font-semibold ${
                      isEmerald ? 'text-[#0B6E4F]' : 'text-[#B96D12]'
                    }`}
                  >
                    {game.scope} · {game.mechanic}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E6EDE4] pt-4">
                  <span className="font-mono text-xs font-medium text-[#6D7E76] tabular-nums">
                    Best Score:{' '}
                    <strong className="text-[#111C18]">{progress.gameBestScores[game.id]}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectGame(game.id)}
                    className={`${
                      isEmerald ? 'btn-3d-emerald' : 'btn-3d-amber'
                    } inline-flex h-10 items-center gap-2 rounded-full px-5 text-xs whitespace-nowrap`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Now
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          );
        })}
      </div>
    </div>
  );
};
