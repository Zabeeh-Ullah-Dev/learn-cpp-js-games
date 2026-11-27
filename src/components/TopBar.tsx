import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavSection } from '../types';
import { SECTION_PATHS } from '../utils/router';

interface TopBarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onStartCoding: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Home' },
  { id: 'learn', label: 'Learn' },
  { id: 'dsa-visual', label: 'DSA Visual' },
  { id: 'problems', label: 'Problems' },
  { id: 'games', label: 'Games' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  onStartCoding,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, section: NavSection) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9E2D7] bg-[#F6F7F4]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Architectural Wordmark */}
        <a
          href={SECTION_PATHS.overview}
          onClick={(e) => handleLinkClick(e, 'overview')}
          className="font-display text-xl font-bold tracking-tight text-[#111C18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6E4F]"
        >
          Axiom <span className="text-[#0B6E4F]">Code</span>
        </a>

        {/* Zone 2: 5 Concise Single-Line Text Navigation Links */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={SECTION_PATHS[item.id]}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6E4F] ${
                  isActive ? 'font-semibold text-[#111C18]' : 'text-[#4B5D55] hover:text-[#0B6E4F]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2.5px] rounded-full bg-[#0B6E4F]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Button */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onStartCoding}
            className="btn-3d-emerald hidden shrink-0 items-center justify-center rounded-full px-5 py-2 text-xs tracking-wide whitespace-nowrap sm:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F]"
          >
            Start Coding
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn-3d-paper inline-flex h-10 w-10 items-center justify-center rounded-full md:hidden focus-visible:outline-2 focus-visible:outline-[#0B6E4F]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#D9E2D7] bg-[#FFFFFF] px-4 py-4 shadow-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={SECTION_PATHS[item.id]}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#E6F4EE] text-[#0B6E4F]'
                      : 'text-[#4B5D55] hover:bg-[#F1F4EE] hover:text-[#111C18]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartCoding();
              }}
              className="btn-3d-emerald mt-2 flex h-11 items-center justify-center rounded-full px-4 text-sm"
            >
              Start Coding
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
