import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Lightbulb,
  Play,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { DSA_TOPIC_GUIDES, getDsaTopicGuide } from '../data/dsa/topicGuides';
import { getProblemsByTopic } from '../data/dsa';
import { useCodeverseStore } from '../store/useCodeverseStore';
import { DifficultyBadge, StatusIndicator } from '../components/common/DifficultyBadge';

export const DsaTopicPage: React.FC = () => {
  const { topicId } = useParams<{ topicId: string }>();
  const guide = topicId ? getDsaTopicGuide(topicId) : undefined;

  const [codeTab, setCodeTab] = useState<'cpp' | 'js' | 'pseudo'>('cpp');
  const [copied, setCopied] = useState(false);

  const completedDsaTopics = useCodeverseStore((s) => s.completedDsaTopics) ?? [];
  const toggleDsaTopicComplete = useCodeverseStore((s) => s.toggleDsaTopicComplete);
  const touchDsaTopic = useCodeverseStore((s) => s.touchDsaTopic);
  const completedMcqs = useCodeverseStore((s) => s.completedMcqs);
  const recordMcqAnswer = useCodeverseStore((s) => s.recordMcqAnswer);
  const problemStatus = useCodeverseStore((s) => s.problemStatus);

  useEffect(() => {
    if (guide) {
      touchDsaTopic(guide.id);
    }
  }, [guide, touchDsaTopic]);

  if (!guide) {
    return <Navigate to="/dsa" replace />;
  }

  const isCompleted = completedDsaTopics.includes(guide.id);
  const topicProblems = getProblemsByTopic(guide.id);
  const solvedInTopic = topicProblems.filter((p) => problemStatus[p.id] === 'solved').length;

  const activeCode =
    codeTab === 'cpp' ? guide.cppCode : codeTab === 'js' ? guide.jsCode : guide.pseudocode;

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const quizScore = guide.quiz.filter(
    (q) => completedMcqs[q.id] === q.correctIndex
  ).length;
  const quizAnswered = guide.quiz.filter((q) => q.id in completedMcqs).length;

  const relatedGuides = guide.relatedTopics
    .map((id) => getDsaTopicGuide(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const currentIndex = DSA_TOPIC_GUIDES.findIndex((g) => g.id === guide.id);
  const nextGuide =
    currentIndex >= 0 && currentIndex < DSA_TOPIC_GUIDES.length - 1
      ? DSA_TOPIC_GUIDES[currentIndex + 1]
      : null;

  return (
    <div
      data-testid="dsa-topic-page"
      className="w-full min-w-0 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 overflow-x-clip"
    >
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dsa"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to DSA Curriculum</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to={`/visualizer?algo=${guide.visualizerPreset}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs cv-btn-primary"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{guide.visualizerLabel}</span>
          </Link>
          <button
            type="button"
            data-testid="toggle-dsa-topic-complete"
            onClick={() => toggleDsaTopicComplete(guide.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                : 'bg-[#121926] border-[#26344C] text-slate-200 hover:border-[#3B82F6]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Topic Completed' : 'Mark Topic Complete'}</span>
          </button>
        </div>
      </div>

      {/* 1. Topic Introduction & Subtopics Syllabus */}
      <section className="cv-surface rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              Category {guide.categoryCode} · {guide.subtopics.length} Core Subtopics ·{' '}
              {topicProblems.length} Practice Problems
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#E6EDF3]">{guide.title}</h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-3xl">
            {guide.intro}
          </p>
        </div>

        {/* Simple English Definition */}
        <div className="cv-inset rounded-lg p-4 space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-blue-400">
            In Simple English
          </div>
          <p className="text-sm text-[#E6EDF3] leading-relaxed">{guide.simpleDefinition}</p>
        </div>

        {/* Complete Subtopics Covered */}
        <div className="space-y-2.5 pt-2 border-t border-[#1A2230]">
          <div className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
            Subtopics Covered in This Module
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-slate-300">
            {guide.subtopics.map((sub, idx) => (
              <div
                key={sub}
                className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#0B1018] border border-[#192334]"
              >
                <span className="font-mono text-[10px] text-cyan-400 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{sub}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Why Use It + Real-World Applications + Step-by-Step Mechanism */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="cv-surface rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#E6EDF3]">Why Engineers Use It</h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-4">
            {guide.whyUseIt.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="cv-surface rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#E6EDF3]">Real-World Applications</h2>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-4">
            {guide.realWorldApplications.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="cv-surface rounded-xl p-5 space-y-3">
          <h2 className="text-base font-bold text-[#E6EDF3]">How It Works Step-by-Step</h2>
          <ol className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-decimal pl-4">
            {guide.howItWorksSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </div>

      {/* 3. Visual Explanation Banner + Interactive Visualizer Launch */}
      <section className="cv-surface rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
            Interactive Visual Intuition
          </span>
          <h2 className="text-lg font-bold text-[#E6EDF3]">Watch Operations Execute Live</h2>
          <p className="text-sm text-slate-400">{guide.visualSummary}</p>
        </div>
        <Link
          to={`/visualizer?algo=${guide.visualizerPreset}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs cv-btn-primary shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          <span>{guide.visualizerLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </section>

      {/* 4. Algorithm Pseudocode + C++ & JavaScript Implementations */}
      <section className="cv-surface rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#3B82F6]" />
            <h2 className="text-sm font-bold text-[#E6EDF3]">
              Reference Implementation &amp; Pseudocode
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#090D14] border border-[#1E2A3D]">
              {[
                { id: 'cpp' as const, label: 'C++17' },
                { id: 'js' as const, label: 'JavaScript' },
                { id: 'pseudo' as const, label: 'Pseudocode' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCodeTab(t.id)}
                  className={`px-3 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
                    codeTab === t.id
                      ? 'bg-[#1A2840] text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <pre className="p-4 sm:p-5 bg-[#090D14] text-xs sm:text-[13px] font-mono text-slate-200 max-w-full overflow-x-auto leading-relaxed">
          <code>{activeCode}</code>
        </pre>
      </section>

      {/* 5. Concrete Step-by-Step Dry Run Table */}
      <section className="cv-surface rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#E6EDF3]">Step-by-Step Dry Run Walkthrough</h2>
          <span className="font-mono text-xs text-cyan-400">Input: {guide.dryRunInput}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0B0F16] border-b border-[#1A2230] font-mono uppercase text-[11px] text-slate-500">
                <th className="py-2.5 px-4 w-16">Step</th>
                <th className="py-2.5 px-4">State</th>
                <th className="py-2.5 px-4">Operation</th>
                <th className="py-2.5 px-4">Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#17202E]">
              {guide.dryRunRows.map((row) => (
                <tr key={row.step} className="hover:bg-[#111826]">
                  <td className="py-3 px-4 font-mono text-cyan-400 tabular-nums">#{row.step}</td>
                  <td className="py-3 px-4 font-mono text-slate-200">{row.state}</td>
                  <td className="py-3 px-4 font-mono text-amber-300">{row.operation}</td>
                  <td className="py-3 px-4 text-slate-300">{row.explanation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Time & Space Complexity + Pros / Cons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 min-w-0 cv-surface rounded-xl p-5 space-y-4">
          <h2 className="text-base font-bold text-[#E6EDF3]">Time &amp; Space Complexity</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono text-xs">
            <div className="cv-inset rounded-lg p-3 min-w-0">
              <div className="text-[10px] uppercase text-slate-500">Best</div>
              <div className="text-emerald-400 font-bold mt-1 break-words">{guide.timeComplexity.best}</div>
            </div>
            <div className="cv-inset rounded-lg p-3 min-w-0">
              <div className="text-[10px] uppercase text-slate-500">Average</div>
              <div className="text-cyan-400 font-bold mt-1 break-words">{guide.timeComplexity.average}</div>
            </div>
            <div className="cv-inset rounded-lg p-3 min-w-0">
              <div className="text-[10px] uppercase text-slate-500">Worst</div>
              <div className="text-amber-300 font-bold mt-1 break-words">{guide.timeComplexity.worst}</div>
            </div>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">{guide.timeComplexity.note}</p>
          <div className="cv-inset rounded-lg p-3.5 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
              <span className="text-slate-400">Auxiliary Space</span>
              <span className="text-violet-300 font-bold break-words">{guide.spaceComplexity.auxiliary}</span>
            </div>
            <p className="text-xs text-slate-400">{guide.spaceComplexity.note}</p>
          </div>
        </section>

        <section className="lg:col-span-7 min-w-0 cv-surface rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
              <ThumbsUp className="w-4 h-4" />
              <span>Advantages</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              {guide.advantages.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-rose-400">
              <ThumbsDown className="w-4 h-4" />
              <span>Trade-offs &amp; Limitations</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
              {guide.disadvantages.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* 7. Common Mistakes & Interview Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="cv-surface rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4" />
            <span>Common Mistakes to Avoid</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-4">
            {guide.commonMistakes.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>

        <section className="cv-surface rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
            <Lightbulb className="w-4 h-4" />
            <span>Interview Tips &amp; Pattern Signals</span>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc pl-4">
            {guide.interviewTips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>

      {/* 8. Interactive Topic Quiz (Auto-Evaluated & Persisted) */}
      <section data-testid="topic-quiz-section" className="cv-surface rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A2230] pb-4">
          <div className="space-y-0.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
              Knowledge Check
            </span>
            <h2 className="text-lg font-bold text-[#E6EDF3]">Topic Assessment Quiz</h2>
          </div>
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            Score:{' '}
            <strong className="text-emerald-400">
              {quizScore}/{guide.quiz.length}
            </strong>{' '}
            ({quizAnswered} answered)
          </div>
        </div>

        <div className="space-y-5">
          {guide.quiz.map((q, qIdx) => {
            const selected = completedMcqs[q.id];
            const answered = selected !== undefined;
            const correct = selected === q.correctIndex;
            return (
              <div key={q.id} className="cv-inset rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold text-[#E6EDF3]">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selected === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls =
                      'bg-[#101622] border-[#1F2C40] text-slate-300 hover:border-[#3B82F6]/50';
                    if (answered) {
                      if (isRight) cls = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200';
                      else if (isPicked) cls = 'bg-rose-500/15 border-rose-500/50 text-rose-200';
                      else cls = 'bg-[#0C1018] border-[#18202E] text-slate-500';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => recordMcqAnswer(q.id, optIdx, optIdx === q.correctIndex)}
                        className={`text-left px-3.5 py-2.5 rounded-md border text-xs transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {answered && (
                  <p className={`text-xs ${correct ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {correct ? 'Correct — ' : 'Explanation: '}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. Curated Practice Problems for This Topic */}
      <section className="cv-surface rounded-xl overflow-hidden">
        <div className="px-5 py-4 bg-[#0D121A] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#E6EDF3]">
              Practice Problems ({topicProblems.length})
            </h2>
            <p className="text-xs text-slate-400">
              Solve hands-on problems in C++ &amp; JavaScript with automated test cases.
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-400 tabular-nums">
            {solvedInTopic}/{topicProblems.length} Solved
          </span>
        </div>
        <div className="divide-y divide-[#171F2C]">
          {topicProblems.slice(0, 8).map((p) => (
            <Link
              key={p.id}
              to={`/problem/${p.id}`}
              className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#121926] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs text-slate-500 tabular-nums w-9 shrink-0">
                  #{p.number}
                </span>
                <span className="text-sm font-medium text-[#E6EDF3] truncate">{p.title}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <StatusIndicator status={problemStatus[p.id] ?? 'not-started'} />
                <DifficultyBadge difficulty={p.difficulty} compact />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Related Topics & Next Module */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#1A2230]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Related Topics:</span>
          {relatedGuides.map((rel) => (
            <Link
              key={rel.id}
              to={`/dsa/topic/${rel.id}`}
              className="px-3 py-1.5 rounded-md text-xs cv-btn-secondary"
            >
              {rel.categoryCode}. {rel.title.split('&')[0].trim()}
            </Link>
          ))}
        </div>

        {nextGuide && (
          <Link
            to={`/dsa/topic/${nextGuide.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs cv-btn-primary shrink-0"
          >
            <span>
              Next: {nextGuide.categoryCode}. {nextGuide.title.split('&')[0].trim()}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </section>
    </div>
  );
};
