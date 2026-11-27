import React, { useState } from 'react';
import { Bug, Code2, Eye, EyeOff, Layers, Terminal } from 'lucide-react';
import { ModuleCurriculumView } from '../components/learning/ModuleCurriculumView';
import { OOP_MODULES, OOP_SYSTEM_BLUEPRINTS } from '../data/oop/modules';

const CPP_VS_JS_COMPARISON = [
  {
    concept: 'Access Control',
    cpp: 'Compile-time public / protected / private keywords enforced strictly by the compiler.',
    js: 'ES2022 private class fields (#balance) enforced at runtime; closures also hide state.',
  },
  {
    concept: 'Inheritance Model',
    cpp: 'Class-based static & multiple inheritance with virtual base tables (vtable).',
    js: 'Prototypal delegation chain under ES6 class syntactic sugar; single prototype chain + mixins.',
  },
  {
    concept: 'Polymorphism',
    cpp: 'Compile-time (overloading, templates) + runtime (virtual methods & override).',
    js: 'Duck typing & prototype method overriding; no native signature-based method overloading.',
  },
  {
    concept: 'Memory & Destructors',
    cpp: 'Deterministic RAII destructors (~ClassName) and smart pointers (unique_ptr / shared_ptr).',
    js: 'Automatic mark-and-sweep garbage collection; explicit cleanup via close() / Symbol.dispose.',
  },
  {
    concept: 'Interfaces & Abstraction',
    cpp: 'Pure virtual abstract classes (virtual void pay() = 0;).',
    js: 'Abstract base patterns (throwing in base methods) or TypeScript interface contracts.',
  },
];

export const OopPage: React.FC = () => {
  const [section, setSection] = useState<'modules' | 'blueprints' | 'compare'>('modules');
  const [activeBlueprintId, setActiveBlueprintId] = useState(OOP_SYSTEM_BLUEPRINTS[0]?.id ?? '');
  const [blueprintLang, setBlueprintLang] = useState<'cpp' | 'javascript'>('cpp');
  const [showDebugAnswer, setShowDebugAnswer] = useState(false);
  const [showOutputAnswer, setShowOutputAnswer] = useState(false);

  const blueprint =
    OOP_SYSTEM_BLUEPRINTS.find((b) => b.id === activeBlueprintId) ?? OOP_SYSTEM_BLUEPRINTS[0];

  const selectBlueprint = (id: string) => {
    setActiveBlueprintId(id);
    setShowDebugAnswer(false);
    setShowOutputAnswer(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Sub-navigation Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#1E2736] pb-3">
        {(
          [
            ['modules', `OOP Curriculum (${OOP_MODULES.length} Modules)`],
            ['blueprints', `Real-World System Blueprints (${OOP_SYSTEM_BLUEPRINTS.length})`],
            ['compare', 'C++ vs JavaScript OOP Matrix'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              section === id
                ? 'bg-[#1B2538] text-white border border-[#8B5CF6]/50'
                : 'text-slate-400 hover:text-slate-200 bg-[#0F141D] border border-[#1E2736]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {section === 'modules' && (
        <ModuleCurriculumView
          trackTitle="Object-Oriented Programming"
          trackSubtitle="9 structured modules covering classes, constructors, encapsulation, inheritance, polymorphism, abstraction, SOLID principles, and architectural design in C++ and JavaScript."
          modules={OOP_MODULES}
          accentHex="#8B5CF6"
        />
      )}

      {section === 'blueprints' && blueprint && (
        <div className="space-y-6">
          <div className="cv-surface rounded-xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-violet-400">
              <Layers className="w-3.5 h-3.5" />
              <span>Production System Architecture · {OOP_SYSTEM_BLUEPRINTS.length} Case Studies</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">
              Real-World OOP System Blueprints
            </h1>
            <p className="text-sm text-slate-400">
              Inspect class responsibilities, dual-language reference implementations, debugging drills, and output prediction challenges.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 cv-surface rounded-xl overflow-hidden divide-y divide-[#171F2C]">
              {OOP_SYSTEM_BLUEPRINTS.map((bp, idx) => {
                const active = bp.id === blueprint.id;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => selectBlueprint(bp.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#171F32] text-white'
                        : 'text-slate-400 hover:bg-[#111722] hover:text-slate-200'
                    }`}
                  >
                    <div className="text-[11px] font-mono text-violet-400">
                      BLUEPRINT 0{idx + 1}
                    </div>
                    <div className="text-sm font-semibold mt-0.5">{bp.title}</div>
                  </button>
                );
              })}
            </aside>

            <div className="lg:col-span-8 space-y-5">
              <div className="cv-surface rounded-xl p-6 space-y-4">
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-[#E6EDF3]">{blueprint.title}</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{blueprint.summary}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {blueprint.conceptsUsed.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded bg-[#141C2B] border border-[#25334C] font-mono text-[11px] text-violet-300"
                    >
                      {c}
                    </span>
                  ))}
                </div>

                {/* Class Architecture Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {blueprint.classes.map((cls) => (
                    <div key={cls.name} className="cv-inset rounded-lg p-4 space-y-2">
                      <div className="font-mono text-xs font-semibold text-cyan-300">
                        class {cls.name}
                      </div>
                      <p className="text-xs text-slate-400">{cls.responsibility}</p>
                      <div className="pt-1 border-t border-[#192231] space-y-1">
                        {cls.methods.map((m) => (
                          <div key={m} className="font-mono text-[11px] text-slate-300">
                            · {m}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dual-language Implementation */}
              <div className="cv-surface rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-[#0D121A] border-b border-[#1E2736] flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
                    <Code2 className="w-4 h-4 text-violet-400" />
                    <span>Reference Implementation</span>
                  </span>
                  <div className="inline-flex rounded-md bg-[#090C10] border border-[#1E2736] p-0.5">
                    <button
                      type="button"
                      onClick={() => setBlueprintLang('cpp')}
                      className={`px-3 py-1 text-xs font-mono rounded cursor-pointer ${
                        blueprintLang === 'cpp'
                          ? 'bg-[#1D283B] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      C++
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlueprintLang('javascript')}
                      className={`px-3 py-1 text-xs font-mono rounded cursor-pointer ${
                        blueprintLang === 'javascript'
                          ? 'bg-[#1D283B] text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      JavaScript
                    </button>
                  </div>
                </div>
                <pre className="p-5 text-xs font-mono text-slate-200 bg-[#090C11] overflow-x-auto leading-relaxed">
                  <code>{blueprintLang === 'cpp' ? blueprint.cppSnippet : blueprint.jsSnippet}</code>
                </pre>
              </div>

              {/* Interactive Debugging & Output Prediction Drills */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="cv-surface rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-400">
                    <Bug className="w-3.5 h-3.5" />
                    <span>Debugging Exercise</span>
                  </div>
                  <p className="text-xs text-slate-300">{blueprint.debugChallenge.question}</p>
                  <pre className="p-3 rounded-md bg-[#090C11] border border-[#1B2433] text-[11px] font-mono text-slate-300 overflow-x-auto">
                    <code>{blueprint.debugChallenge.buggyCode}</code>
                  </pre>
                  <button
                    type="button"
                    onClick={() => setShowDebugAnswer((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                  >
                    {showDebugAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showDebugAnswer ? 'Hide Fix' : 'Reveal Bug Fix'}</span>
                  </button>
                  {showDebugAnswer && (
                    <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200 leading-relaxed">
                      {blueprint.debugChallenge.answer}
                    </div>
                  )}
                </div>

                <div className="cv-surface rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Predict the Output</span>
                  </div>
                  <pre className="p-3 rounded-md bg-[#090C11] border border-[#1B2433] text-[11px] font-mono text-slate-300 overflow-x-auto">
                    <code>{blueprint.outputPrediction.code}</code>
                  </pre>
                  <button
                    type="button"
                    onClick={() => setShowOutputAnswer((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                  >
                    {showOutputAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showOutputAnswer ? 'Hide Output' : 'Check Predicted Output'}</span>
                  </button>
                  {showOutputAnswer && (
                    <div className="p-3 rounded-md bg-[#0E1522] border border-[#24344E] space-y-1.5 text-xs">
                      <div className="font-mono text-emerald-300">
                        Output: {blueprint.outputPrediction.predictedOutput}
                      </div>
                      <p className="text-slate-300 leading-relaxed">{blueprint.outputPrediction.why}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {section === 'compare' && (
        <div className="cv-surface rounded-xl overflow-hidden">
          <div className="p-6 border-b border-[#1E2736] space-y-1">
            <h1 className="text-2xl font-bold text-[#E6EDF3]">C++ vs JavaScript OOP Matrix</h1>
            <p className="text-sm text-slate-400">
              Side-by-side comparison of object models, memory semantics, polymorphism, and encapsulation guarantees.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#0D121A] border-b border-[#1E2736] text-xs font-mono uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-5">OOP Concept</th>
                  <th className="py-3.5 px-5">C++ (Static / Compiled)</th>
                  <th className="py-3.5 px-5">JavaScript (Dynamic / Prototype)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171F2C]">
                {CPP_VS_JS_COMPARISON.map((row) => (
                  <tr key={row.concept} className="hover:bg-[#111723]">
                    <td className="py-4 px-5 font-semibold text-[#E6EDF3] whitespace-nowrap">
                      {row.concept}
                    </td>
                    <td className="py-4 px-5 text-slate-300 leading-relaxed">{row.cpp}</td>
                    <td className="py-4 px-5 text-slate-300 leading-relaxed">{row.js}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
