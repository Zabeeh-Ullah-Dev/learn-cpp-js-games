import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, ExternalLink, Github, Globe, Linkedin, Mail } from 'lucide-react';
import { CREATOR_INFO, CREATOR_SOCIAL_LINKS } from '../../data/creator';

const LINK_ICONS = {
  github: Github,
  linkedin: Linkedin,
  portfolio: Globe,
  email: Mail,
} as const;

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#1E2736] bg-[#0A0D13] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#1A2230]">
          {/* Brand + Tagline */}
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#E6EDF3]">
              <div className="w-8 h-8 rounded-lg bg-[#121A28] border border-[#2A3954] flex items-center justify-center">
                <Code2 className="w-4 h-4 text-[#3B82F6]" />
              </div>
              <span className="font-display font-bold text-base tracking-tight">CodeVerse</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              {CREATOR_INFO.footerTagline}
            </p>
            <p className="text-xs text-slate-500">
              Created by{' '}
              <Link to="/profile" className="text-slate-300 hover:text-cyan-400 transition-colors font-medium">
                {CREATOR_INFO.name}
              </Link>{' '}
              — {CREATOR_INFO.designation}
            </p>
          </div>

          {/* Learning Tracks */}
          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500">Curriculum</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/fundamentals" className="hover:text-[#E6EDF3] transition-colors">
                  Programming Fundamentals (11)
                </Link>
              </li>
              <li>
                <Link to="/oop" className="hover:text-[#E6EDF3] transition-colors">
                  Object-Oriented Programming (9)
                </Link>
              </li>
              <li>
                <Link to="/dsa" className="hover:text-[#E6EDF3] transition-colors">
                  DSA Problem Bank (200)
                </Link>
              </li>
              <li>
                <Link to="/daily" className="hover:text-[#E6EDF3] transition-colors">
                  Daily Coding Challenge
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#E6EDF3] transition-colors">
                  Learning Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Permanent Creator Links */}
          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Connect with {CREATOR_INFO.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CREATOR_SOCIAL_LINKS.map((item) => {
                const Icon = LINK_ICONS[item.id];
                const isExternal = item.id !== 'email';
                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#0F141D] border border-[#1E2736] hover:border-[#3B82F6]/50 text-xs text-slate-300 hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-500 shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} CodeVerse · Engineered by {CREATOR_INFO.name}
          </span>
          <div className="flex items-center gap-4">
            <Link to="/profile" className="hover:text-slate-300 transition-colors">
              Creator Profile
            </Link>
            <a
              href="mailto:zabeehullah2005@gmail.com"
              className="hover:text-slate-300 transition-colors font-mono"
            >
              {CREATOR_INFO.email}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
