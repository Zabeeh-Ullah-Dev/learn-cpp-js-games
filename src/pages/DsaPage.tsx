import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Code2,
  Filter,
  Flame,
  Play,
  Search,
  X,
} from 'lucide-react';
import { DSA_PROBLEMS, DSA_TOPICS } from '../data/dsa';
import { DSA_TOPIC_GUIDES, getDsaTopicGuide } from '../data/dsa/topicGuides';
import type { Difficulty, DSATopicId } from '../types/codeverse';
import { useCodeverseStore } from '../store/useCodeverseStore';
import { DifficultyBadge, StatusIndicator } from '../components/common/DifficultyBadge';

type StatusFilter = 'All' | 'Solved' | 'Unsolved' | 'Attempted' | 'Bookmarked';
type DsaHubTab = 'curriculum' | 'problems';

export const DsaPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab: DsaHubTab =
    searchParams.get('tab') === 'problems' ? 'problems' : 'curriculum';
  const [hubTab, setHubTab] = useState<DsaHubTab>(initialTab);
  const [search, setSearch] = useState('');
  const [topicFilter, setTopicFilter] = useState<DSATopicId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const bookmarkedProblems = useCodeverseStore((s) => s.bookmarkedProblems);
  const toggleBookmark = useCodeverseStore((s) => s.toggleBookmark);
  const completedDsaTopics = useCodeverseStore((s) => s.completedDsaTopics) ?? [];
  const recentDsaTopics = useCodeverseStore((s) => s.recentDsaTopics) ?? [];
  const streak = useCodeverseStore((s) => s.streak);

  const stats = useMemo(() => {
    let solved = 0;
    let attempted = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    let easyTotal = 0;
    let mediumTotal = 0;
    let hardTotal = 0;
    const perTopic: Record<string, { total: number; solved: number }> = {};

    for (const p of DSA_PROBLEMS) {
      if (!perTopic[p.topicId]) perTopic[p.topicId] = { total: 0, solved: 0 };
      perTopic[p.topicId].total += 1;
      if (p.difficulty === 'Easy') easyTotal += 1;
      else if (p.difficulty === 'Medium') mediumTotal += 1;
      else hardTotal += 1;

      const st = problemStatus[p.id];
      if (st === 'solved') {
        solved += 1;
        perTopic[p.topicId].solved += 1;
        if (p.difficulty === 'Easy') easySolved += 1;
        else if (p.difficulty === 'Medium') mediumSolved += 1;
        else hardSolved += 1;
      } else if (st === 'attempted') {
        attempted += 1;
      }
    }
    const remaining = DSA_PROBLEMS.length - solved;
    const attemptedOrSolved = solved + attempted;
    const successRate =
      attemptedOrSolved > 0 ? Math.round((solved / attemptedOrSolved) * 100) : 0;

    return {
      solved,
      attempted,
      remaining,
      successRate,
      easySolved,
      mediumSolved,
      hardSolved,
      easyTotal,
      mediumTotal,
      hardTotal,
      perTopic,
    };
  }, [problemStatus]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DSA_PROBLEMS.filter((p) => {
      if (topicFilter !== 'all' && p.topicId !== topicFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;

      const st = problemStatus[p.id] ?? 'not-started';
      if (statusFilter === 'Solved' && st !== 'solved') return false;
      if (statusFilter === 'Unsolved' && st === 'solved') return false;
      if (statusFilter === 'Attempted' && st !== 'attempted') return false;
      if (statusFilter === 'Bookmarked' && !bookmarkedProblems.includes(p.id)) return false;

      if (q) {
        const hay = `${p.number} ${p.title} ${p.topic} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, topicFilter, difficultyFilter, statusFilter, problemStatus, bookmarkedProblems]);

  const hasActiveFilters =
    search !== '' || topicFilter !== 'all' || difficultyFilter !== 'All' || statusFilter !== 'All';

  const topicProgressPct = Math.round(
    (completedDsaTopics.length / Math.max(1, DSA_TOPIC_GUIDES.length)) * 100
  );
  const recommendedTopic =
    DSA_TOPIC_GUIDES.find((g) => !completedDsaTopics.includes(g.id)) ?? DSA_TOPIC_GUIDES[0];
  const recentTopicGuides = recentDsaTopics
    .map((id) => getDsaTopicGuide(id))
    .filter((g): g is NonNullable<typeof g> => Boolean(g))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header, DSA Dashboard KPI Strip & Hub Mode Switcher */}
      <div className="cv-surface rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#3B82F6]">
              <Code2 className="w-3.5 h-3.5" />
              <span>DSA Learning Dashboard · Curriculum · 200 Problem Bank</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">
              Data Structures &amp; Algorithms Studio
            </h1>
            <p className="text-sm text-slate-400">
              14 interactive curriculum guides (A–N), real-time step-by-step algorithm visualizers, and 200 curated C++ &amp; JavaScript problems.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="tablist"
              aria-label="DSA section mode"
              className="flex items-center gap-1 p-1 rounded-lg bg-[#0A0E15] border border-[#1E2736]"
            >
              <button
                type="button"
                role="tab"
                data-testid="dsa-tab-curriculum"
                aria-selected={hubTab === 'curriculum'}
                onClick={() => setHubTab('curriculum')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  hubTab === 'curriculum'
                    ? 'bg-[#19253A] text-white border border-[#3B82F6]/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                14 Topic Guides ({completedDsaTopics.length}/14)
              </button>
              <button
                type="button"
                role="tab"
                data-testid="dsa-tab-problems"
                aria-selected={hubTab === 'problems'}
                onClick={() => setHubTab('problems')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  hubTab === 'problems'
                    ? 'bg-[#19253A] text-white border border-[#3B82F6]/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                200 Problem Bank
              </button>
            </div>

            <Link
              to="/visualizer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs cv-btn-primary whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Open Algorithm Visualizer</span>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500">Topics Done</div>
            <div className="font-mono text-xl font-bold text-cyan-400 tabular-nums mt-1">
              {completedDsaTopics.length} / {DSA_TOPIC_GUIDES.length}
            </div>
          </div>
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500">Topic Progress</div>
            <div className="font-mono text-xl font-bold text-blue-400 tabular-nums mt-1">
              {topicProgressPct}%
            </div>
          </div>
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500">Total Problems</div>
            <div data-testid="dsa-total-count" className="font-mono text-xl font-bold text-[#E6EDF3] tabular-nums mt-1">
              {DSA_PROBLEMS.length}
            </div>
          </div>
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500">Solved</div>
            <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums mt-1">
              {stats.solved}
            </div>
          </div>
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500">Easy / Med / Hard</div>
            <div className="font-mono text-sm font-bold tabular-nums mt-2 flex items-center gap-1.5">
              <span className="text-emerald-400">{stats.easySolved}/{stats.easyTotal}</span>
              <span className="text-slate-600">·</span>
              <span className="text-amber-400">{stats.mediumSolved}/{stats.mediumTotal}</span>
              <span className="text-slate-600">·</span>
              <span className="text-rose-400">{stats.hardSolved}/{stats.hardTotal}</span>
            </div>
          </div>
          <div className="cv-inset rounded-lg p-3.5">
            <div className="text-[11px] font-mono uppercase text-slate-500 flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400" /> Streak
            </div>
            <div className="font-mono text-xl font-bold text-amber-400 tabular-nums mt-1">
              {streak.current}d
            </div>
          </div>
        </div>
      </div>

      {hubTab === 'curriculum' ? (
        <div data-testid="dsa-curriculum-hub" className="space-y-6">
          {/* Recommended Next Topic + Recently Studied Topics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 cv-surface rounded-xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                  Recommended Next Topic
                </span>
                <h2 className="text-xl font-bold text-[#E6EDF3]">
                  {recommendedTopic.categoryCode}. {recommendedTopic.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">{recommendedTopic.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#1A2230]">
                <Link
                  to={`/dsa/topic/${recommendedTopic.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs cv-btn-primary"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open Full Guide &amp; Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/visualizer?algo=${recommendedTopic.visualizerPreset}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs cv-btn-secondary"
                >
                  <Play className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{recommendedTopic.visualizerLabel}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 cv-surface rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Recently Studied Topics
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {completedDsaTopics.length}/{DSA_TOPIC_GUIDES.length} Completed
                </span>
              </div>
              {recentTopicGuides.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  Open any of the 14 structured DSA topic guides below to track your study history here.
                </p>
              ) : (
                <div className="divide-y divide-[#17202E]">
                  {recentTopicGuides.map((g) => (
                    <Link
                      key={g.id}
                      to={`/dsa/topic/${g.id}`}
                      className="py-2 flex items-center justify-between text-xs hover:text-cyan-300 transition-colors"
                    >
                      <span className="truncate font-medium">
                        {g.categoryCode}. {g.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 14-Category Structured DSA Curriculum Grid (A through N) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DSA_TOPIC_GUIDES.map((guide) => {
              const done = completedDsaTopics.includes(guide.id);
              const topicStat = stats.perTopic[guide.id] ?? { total: 0, solved: 0 };
              return (
                <div
                  key={guide.id}
                  className="cv-surface hover:border-[#324563] rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-cyan-400 font-semibold">
                        Category {guide.categoryCode} · {guide.subtopics.length} Subtopics
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#E6EDF3]">{guide.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {guide.subtopics.slice(0, 5).join(' · ')}
                      {guide.subtopics.length > 5 ? ` · +${guide.subtopics.length - 5} more` : ''}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#1A2230]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                      <span>Problems Solved</span>
                      <span className="tabular-nums text-slate-200">
                        {topicStat.solved}/{topicStat.total}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/dsa/topic/${guide.id}`}
                        className="flex-1 text-center px-3 py-1.5 rounded-md text-xs cv-btn-primary"
                      >
                        Study Guide
                      </Link>
                      <Link
                        to={`/visualizer?algo=${guide.visualizerPreset}`}
                        className="px-3 py-1.5 rounded-md text-xs cv-btn-secondary inline-flex items-center gap-1"
                      >
                        <Play className="w-3 h-3 text-cyan-400" />
                        <span>Visualize</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-end font-mono text-xs text-slate-400">
            Showing{' '}
            <span data-testid="dsa-filtered-count" className="text-[#E6EDF3] font-semibold tabular-nums mx-1">
              {filtered.length}
            </span>{' '}
            of {DSA_PROBLEMS.length}
          </div>
      {/* Main Layout: 14-Topic Progress Sidebar + Filterable Problem Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Topic Filter & Progress Bars */}
        <aside className="lg:col-span-3 cv-surface rounded-xl overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3 bg-[#0D121A] border-b border-[#1E2736] flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              14 Core Topics
            </span>
            {topicFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setTopicFilter('all')}
                className="text-[11px] font-mono text-cyan-400 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <div className="divide-y divide-[#171F2C] max-h-[68vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className={`w-full px-4 py-2.5 text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                topicFilter === 'all'
                  ? 'bg-[#162033] text-white font-semibold'
                  : 'text-slate-400 hover:bg-[#111722] hover:text-slate-200'
              }`}
            >
              <span>All Topics</span>
              <span className="font-mono tabular-nums">{DSA_PROBLEMS.length}</span>
            </button>

            {DSA_TOPICS.map((topic) => {
              const info = stats.perTopic[topic.id] ?? { total: 0, solved: 0 };
              const pct = Math.round((info.solved / Math.max(1, info.total)) * 100);
              const active = topicFilter === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setTopicFilter(topic.id)}
                  className={`w-full px-4 py-2.5 text-left space-y-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#162033] text-white'
                      : 'text-slate-400 hover:bg-[#111722] hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium">{topic.shortName}</span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums shrink-0">
                      {info.solved}/{info.total}
                    </span>
                  </div>
                  <div className="h-1 rounded-sm bg-[#141C2A] overflow-hidden">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, backgroundColor: topic.accent }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Filter Toolbar + Problem List */}
        <div className="lg:col-span-9 space-y-4">
          {/* Search & Filters */}
          <div className="cv-surface rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  data-testid="dsa-search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by title, number, topic, or algorithm tag..."
                  className="w-full pl-9 pr-3 py-2 rounded-md bg-[#0A0E15] border border-[#1E2736] text-xs text-[#E6EDF3] placeholder:text-slate-500 focus:outline-none focus:border-[#3B82F6]"
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0 hidden sm:block" />
                <select
                  aria-label="Filter by difficulty"
                  data-testid="dsa-difficulty-filter"
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'All')}
                  className="px-3 py-2 rounded-md bg-[#0A0E15] border border-[#1E2736] text-xs text-slate-200 focus:outline-none focus:border-[#3B82F6] cursor-pointer"
                >
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                  className="px-3 py-2 rounded-md bg-[#0A0E15] border border-[#1E2736] text-xs text-slate-200 focus:outline-none focus:border-[#3B82F6] cursor-pointer"
                >
                  <option value="All">All Status</option>
                  <option value="Solved">Solved</option>
                  <option value="Unsolved">Unsolved</option>
                  <option value="Attempted">Attempted</option>
                  <option value="Bookmarked">Bookmarked</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setTopicFilter('all');
                      setDifficultyFilter('All');
                      setStatusFilter('All');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-xs text-slate-400 hover:text-white bg-[#141B27] border border-[#243147] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Problem Table */}
          <div className="cv-surface rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0D121A] border-b border-[#1E2736] text-[11px] font-mono uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 w-16">#</th>
                    <th className="py-3 px-4">Problem</th>
                    <th className="py-3 px-4 hidden md:table-cell">Topic</th>
                    <th className="py-3 px-4">Difficulty</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#171F2C] text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-slate-500">
                        No problems match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((problem) => {
                      const status = problemStatus[problem.id] ?? 'not-started';
                      const bookmarked = bookmarkedProblems.includes(problem.id);
                      return (
                        <tr
                          key={problem.id}
                          className="hover:bg-[#121926] transition-colors group"
                        >
                          <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                            {problem.number}
                          </td>
                          <td className="py-3 px-4">
                            <Link
                              to={`/problem/${problem.id}`}
                              className="font-medium text-[#E6EDF3] group-hover:text-cyan-300 transition-colors block"
                            >
                              {problem.title}
                            </Link>
                            <div className="text-[11px] text-slate-500 md:hidden mt-0.5">
                              {problem.topic}
                            </div>
                          </td>
                          <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-400">
                            {problem.topic}
                          </td>
                          <td className="py-3 px-4">
                            <DifficultyBadge difficulty={problem.difficulty} compact />
                          </td>
                          <td className="py-3 px-4 hidden sm:table-cell">
                            <StatusIndicator status={status} />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleBookmark(problem.id)}
                                aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                                className={`p-1.5 rounded border transition-colors cursor-pointer ${
                                  bookmarked
                                    ? 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                                    : 'border-transparent text-slate-500 hover:text-slate-200 hover:bg-[#1A2334]'
                                }`}
                              >
                                {bookmarked ? (
                                  <BookmarkCheck className="w-3.5 h-3.5" />
                                ) : (
                                  <Bookmark className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <Link
                                to={`/problem/${problem.id}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#141D2D] border border-[#25344E] hover:border-[#3B82F6]/60 text-xs font-medium text-slate-200 hover:text-white transition-colors"
                              >
                                <span>Solve</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
