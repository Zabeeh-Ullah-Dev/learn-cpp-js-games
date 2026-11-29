import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Code2, Layers } from 'lucide-react';
import { FUNDAMENTALS_MODULES } from '../data/fundamentals/modules';
import { OOP_MODULES, OOP_SYSTEM_BLUEPRINTS } from '../data/oop/modules';
import { DSA_PROBLEMS, DSA_TOPICS } from '../data/dsa';
import { ScrollReveal, StaggerGrid, StaggerItem, TiltCard } from '../components/ui/MotionPrimitives';
import { useCodeverseStore } from '../store/useCodeverseStore';
export const LearnPage = () => {
    const completedLessons = useCodeverseStore((s) => s.completedLessons);
    const problemStatus = useCodeverseStore((s) => s.problemStatus);
    const fundDone = FUNDAMENTALS_MODULES.filter((m) => completedLessons.includes(m.id)).length;
    const oopDone = OOP_MODULES.filter((m) => completedLessons.includes(m.id)).length;
    const dsaDone = Object.values(problemStatus).filter((s) => s === 'solved').length;
    const tracks = [
        {
            step: 'PHASE 01',
            title: 'Programming Fundamentals',
            to: '/fundamentals',
            icon: BookOpen,
            accent: '#22D3EE',
            done: fundDone,
            total: FUNDAMENTALS_MODULES.length,
            summary: 'Master variables, data types, operators, conditionals, loops, functions, arrays, strings, pointers/references, and Big-O foundations with dual C++ & JavaScript examples.',
            highlights: [
                '11 structured modules with line-by-line code walkthroughs',
                '33 graded multiple-choice concept checks',
                '33 tiered Short, Intermediate, and Advanced coding exercises',
            ],
        },
        {
            step: 'PHASE 02',
            title: 'Object-Oriented Programming (OOP)',
            to: '/oop',
            icon: Layers,
            accent: '#8B5CF6',
            done: oopDone,
            total: OOP_MODULES.length,
            summary: 'Design clean, extensible software systems using encapsulation, inheritance, polymorphism, abstraction, interfaces, SOLID design principles, and C++ vs JavaScript OOP comparisons.',
            highlights: [
                '9 deep OOP curriculum modules with dual-language syntax',
                `${OOP_SYSTEM_BLUEPRINTS.length} Real-World System Blueprints (Bank, Library, E-Commerce, Booking, etc.)`,
                'Interactive debugging challenges & output prediction drills',
            ],
        },
        {
            step: 'PHASE 03',
            title: 'Data Structures & Algorithms (200 Problems)',
            to: '/dsa',
            icon: Code2,
            accent: '#3B82F6',
            done: dsaDone,
            total: DSA_PROBLEMS.length,
            summary: 'Apply your foundations across 14 core algorithmic domains inside a split-screen Monaco coding workspace with live JavaScript execution, C++ templates, and progressive hints.',
            highlights: [
                `${DSA_PROBLEMS.length} unique problems across ${DSA_TOPICS.length} DSA topics`,
                'Split-screen Monaco editor + 3-tier progressive hints + confirmed solutions',
                'Bookmarks, submission logs, and daily challenge streak tracking',
            ],
        },
    ];
    return (<div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <ScrollReveal>
        <header className="space-y-2 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            Structured Engineering Curriculum
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#E6EDF3]">
            Complete Programming Roadmap
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Follow the three-phase progression from foundational syntax to production object-oriented architecture and 200 algorithmic coding challenges.
          </p>
        </header>
      </ScrollReveal>

      <StaggerGrid className="space-y-5" staggerSec={0.08}>
        {tracks.map((track) => {
            const Icon = track.icon;
            const pct = Math.round((track.done / Math.max(1, track.total)) * 100);
            return (<StaggerItem key={track.title}>
              <TiltCard maxDeg={1.4}>
                <div className="cv-surface cv-futuristic-card rounded-xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#111826] border border-[#223047] flex items-center justify-center">
                    <Icon className="w-5 h-5" style={{ color: track.accent }}/>
                  </div>
                  <div>
                    <span className="font-mono text-[11px] text-slate-500 block">{track.step}</span>
                    <h2 className="text-xl font-bold text-[#E6EDF3]">{track.title}</h2>
                  </div>
                </div>

                <p className="text-sm text-slate-400 leading-relaxed">{track.summary}</p>

                <ul className="space-y-1.5 pt-1">
                  {track.highlights.map((h) => (<li key={h} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>
                      <span>{h}</span>
                    </li>))}
                </ul>
              </div>

              <div className="lg:col-span-4 cv-inset rounded-lg p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Track Mastery</span>
                    <span className="text-[#E6EDF3] tabular-nums">
                      {track.done}/{track.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-sm bg-[#161E2C] overflow-hidden">
                    <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: track.accent }}/>
                  </div>
                </div>

                <Link to={track.to} className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs cv-btn-primary">
                  <span>Open {track.title.split(' ')[0]} Track</span>
                  <ArrowRight className="w-4 h-4"/>
                </Link>
              </div>
                </div>
              </TiltCard>
            </StaggerItem>);
        })}
      </StaggerGrid>
    </div>);
};
