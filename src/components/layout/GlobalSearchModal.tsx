import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, Layers, Search, X } from 'lucide-react';
import { DSA_PROBLEMS } from '../../data/dsa';
import { FUNDAMENTALS_MODULES } from '../../data/fundamentals/modules';
import { OOP_MODULES } from '../../data/oop/modules';
import type { Difficulty } from '../../types/codeverse';
import { DifficultyBadge } from '../common/DifficultyBadge';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

type CategoryFilter = 'all' | 'dsa' | 'fundamentals' | 'oop';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  category: 'dsa' | 'fundamentals' | 'oop';
  difficulty: Difficulty;
  route: string;
  searchBlob: string;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All');

  const allEntries = useMemo<SearchEntry[]>(() => {
    const fund: SearchEntry[] = FUNDAMENTALS_MODULES.map((m) => ({
      id: m.id,
      title: `Module ${m.number}: ${m.title}`,
      subtitle: `Fundamentals · ${m.subtopics.slice(0, 3).join(', ')}`,
      category: 'fundamentals',
      difficulty: m.difficulty,
      route: `/fundamentals?module=${m.id}`,
      searchBlob: `${m.title} ${m.subtopics.join(' ')} fundamentals`.toLowerCase(),
    }));

    const oop: SearchEntry[] = OOP_MODULES.map((m) => ({
      id: m.id,
      title: `OOP ${m.number}: ${m.title}`,
      subtitle: `Object-Oriented Programming · ${m.subtopics.slice(0, 3).join(', ')}`,
      category: 'oop',
      difficulty: m.difficulty,
      route: `/oop?module=${m.id}`,
      searchBlob: `${m.title} ${m.subtopics.join(' ')} oop object oriented`.toLowerCase(),
    }));

    const dsa: SearchEntry[] = DSA_PROBLEMS.map((p) => ({
      id: p.id,
      title: `#${p.number} ${p.title}`,
      subtitle: `${p.topic} · ${p.tags.slice(0, 3).join(', ')}`,
      category: 'dsa',
      difficulty: p.difficulty,
      route: `/problem/${p.id}`,
      searchBlob: `${p.number} ${p.title} ${p.topic} ${p.tags.join(' ')}`.toLowerCase(),
    }));

    return [...fund, ...oop, ...dsa];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries
      .filter((item) => {
        if (category !== 'all' && item.category !== category) return false;
        if (diffFilter !== 'All' && item.difficulty !== diffFilter) return false;
        if (q && !item.searchBlob.includes(q)) return false;
        return true;
      })
      .slice(0, 24);
  }, [allEntries, category, diffFilter, query]);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSelect = (route: string) => {
    onClose();
    navigate(route);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/75"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl cv-surface-elevated rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#1E2736] bg-[#0D121A]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 200 DSA problems, 11 Fundamentals, or 9 OOP modules..."
            className="w-full bg-transparent text-sm text-[#E6EDF3] placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#1B2332] text-slate-400 hover:text-slate-200 cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category & Difficulty Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#1E2736] bg-[#0A0E15] text-xs">
          <div className="flex items-center gap-1">
            {(
              [
                ['all', 'All (220)'],
                ['dsa', 'DSA (200)'],
                ['fundamentals', 'Fundamentals (11)'],
                ['oop', 'OOP (9)'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCategory(val)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  category === val
                    ? 'bg-[#1D283B] text-white border border-[#3B82F6]/45'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDiffFilter(d)}
                className={`px-2 py-1 rounded-md font-mono text-[11px] transition-colors cursor-pointer ${
                  diffFilter === d
                    ? 'bg-[#1B2435] text-cyan-300 border border-cyan-500/35'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-[#171F2C]">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No matching lessons or problems found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={`${item.category}-${item.id}`}
                type="button"
                onClick={() => handleSelect(item.route)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#151D2B] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-md bg-[#111824] border border-[#222D40] flex items-center justify-center shrink-0">
                    {item.category === 'dsa' ? (
                      <Code2 className="w-4 h-4 text-[#3B82F6]" />
                    ) : item.category === 'oop' ? (
                      <Layers className="w-4 h-4 text-[#8B5CF6]" />
                    ) : (
                      <BookOpen className="w-4 h-4 text-[#22D3EE]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#E6EDF3] truncate">{item.title}</p>
                    <p className="text-xs text-slate-400 truncate">{item.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <DifficultyBadge difficulty={item.difficulty} compact />
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-[#0A0E15] border-t border-[#1E2736] flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Showing {results.length} matches</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
