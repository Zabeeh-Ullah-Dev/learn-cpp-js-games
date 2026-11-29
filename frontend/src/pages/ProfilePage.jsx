import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock, Cloud, Edit3, ExternalLink, Flame, Github, Globe, Linkedin, LogIn, LogOut, Mail, RotateCcw, Save, ShieldCheck, Target, UserPlus, X, } from 'lucide-react';
import { CREATOR_INFO, CREATOR_SOCIAL_LINKS } from '../data/creator';
import { useAuth } from '../context/AuthContext';
import { useProfileData } from '../hooks/useProfileData';
import { useCodeverseStore } from '../store/useCodeverseStore';
import { AchievementBadges } from '../components/profile/AchievementBadges';
import { UserDashboard } from '../components/profile/UserDashboard';
import { StrengthsWeaknessesPanel } from '../components/analytics/StrengthsWeaknessesPanel';
import { ScrollReveal } from '../components/ui/MotionPrimitives';
const ICONS = {
    github: Github,
    linkedin: Linkedin,
    portfolio: Globe,
    email: Mail,
};
function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0)
        return 'CV';
    if (parts.length === 1)
        return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
export const ProfilePage = () => {
    const [confirmReset, setConfirmReset] = useState(false);
    const [editing, setEditing] = useState(false);
    const [savedNotice, setSavedNotice] = useState(false);
    const xp = useCodeverseStore((s) => s.xp);
    const completedLessons = useCodeverseStore((s) => s.completedLessons);
    const problemStatus = useCodeverseStore((s) => s.problemStatus);
    const streak = useCodeverseStore((s) => s.streak);
    const resetAllProgress = useCodeverseStore((s) => s.resetAllProgress);
    const { isAuthenticated, syncStatus, updateProfile, signOut } = useAuth();
    const { profile: user } = useProfileData();
    // Editable profile fields
    const [fullName, setFullName] = useState(user?.fullName ?? '');
    const [roleTitle, setRoleTitle] = useState(user?.roleTitle ?? '');
    const [targetGoal, setTargetGoal] = useState(user?.targetGoal ?? '');
    const [bio, setBio] = useState(user?.bio ?? '');
    const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage ?? 'both');
    const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user?.dailyGoalMinutes ?? 45);
    useEffect(() => {
        if (user) {
            setFullName(user.fullName);
            setRoleTitle(user.roleTitle);
            setTargetGoal(user.targetGoal);
            setBio(user.bio);
            setPreferredLanguage(user.preferredLanguage);
            setDailyGoalMinutes(user.dailyGoalMinutes);
        }
    }, [user]);
    const solvedCount = Object.values(problemStatus).filter((s) => s === 'solved').length;
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        const ok = await updateProfile({
            fullName: fullName.trim(),
            roleTitle: roleTitle.trim(),
            targetGoal: targetGoal.trim(),
            bio: bio.trim(),
            preferredLanguage,
            dailyGoalMinutes,
        });
        if (ok) {
            setEditing(false);
            setSavedNotice(true);
            window.setTimeout(() => setSavedNotice(false), 2400);
        }
    };
    return (<div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* 1. Learner Account Card (Sign In / Sign Up or Full Synced User Profile) */}
      <ScrollReveal>
        <section data-testid="learner-account-section" className="cv-surface cv-futuristic-card rounded-2xl p-6 sm:p-8 space-y-6">
        {isAuthenticated && user ? (<>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/25 via-cyan-500/15 to-[#0D1422] border border-sky-400/40 flex items-center justify-center font-display text-xl font-bold text-sky-300 shrink-0 shadow-[0_0_24px_rgba(56,189,248,0.2)]">
                  {getInitials(user.fullName)}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 data-testid="profile-user-name" className="text-2xl sm:text-3xl font-bold text-white">
                      {user.fullName}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/12 border border-emerald-400/30 font-mono text-[10px] text-emerald-300">
                      <Cloud className="w-3 h-3"/>
                      <span>{syncStatus === 'syncing' ? 'Syncing...' : 'Synced'}</span>
                    </span>
                  </div>
                  <p className="text-sm text-slate-300">{user.roleTitle}</p>
                  <p className="text-xs font-mono text-slate-500">{user.email}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {savedNotice && (<span className="inline-flex items-center gap-1 text-xs text-emerald-300 font-medium">
                    <Check className="w-3.5 h-3.5"/> Saved
                  </span>)}
                <button type="button" data-testid="edit-profile-btn" onClick={() => setEditing((v) => !v)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer">
                  {editing ? <X className="w-3.5 h-3.5"/> : <Edit3 className="w-3.5 h-3.5 text-sky-400"/>}
                  <span>{editing ? 'Cancel' : 'Edit Profile'}</span>
                </button>
                <button type="button" data-testid="signout-btn" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer">
                  <LogOut className="w-3.5 h-3.5"/>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {editing ? (<form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label htmlFor="prof-name" className="text-xs text-slate-400">
                      Full Name
                    </label>
                    <input id="prof-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white"/>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="prof-role" className="text-xs text-slate-400">
                      Role / Track
                    </label>
                    <input id="prof-role" type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white"/>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="prof-lang" className="text-xs text-slate-400">
                      Preferred Language
                    </label>
                    <select id="prof-lang" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-xs font-mono text-white">
                      <option value="both">Both C++ &amp; JavaScript</option>
                      <option value="cpp">C++17</option>
                      <option value="javascript">JavaScript</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="prof-goal-min" className="text-xs text-slate-400">
                      Daily Goal (minutes)
                    </label>
                    <input id="prof-goal-min" type="number" min={10} max={480} value={dailyGoalMinutes} onChange={(e) => setDailyGoalMinutes(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm font-mono text-white"/>
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="prof-target" className="text-xs text-slate-400">
                    Primary Learning Goal
                  </label>
                  <input id="prof-target" type="text" value={targetGoal} onChange={(e) => setTargetGoal(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white"/>
                </div>
                <div className="space-y-1">
                  <label htmlFor="prof-bio" className="text-xs text-slate-400">
                    Bio / Learning Notes
                  </label>
                  <textarea id="prof-bio" rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Share your CS focus, upcoming interviews, or target projects..." className="w-full px-3 py-2 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white"/>
                </div>
                <div className="flex justify-end">
                  <button type="submit" data-testid="save-profile-btn" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cv-btn-primary cursor-pointer">
                    <Save className="w-3.5 h-3.5"/>
                    <span>Save Account Info</span>
                  </button>
                </div>
              </form>) : (<div className="space-y-4">
                {user.bio && (<p className="text-sm text-slate-300 leading-relaxed">{user.bio}</p>)}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                  <div className="cv-inset rounded-xl p-3.5 space-y-1">
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Flame className="w-3 h-3 text-amber-400"/> Streak
                    </div>
                    <div className="text-base font-bold text-amber-300 tabular-nums">
                      {streak.current}d <span className="text-[10px] text-slate-500">best {streak.longest}d</span>
                    </div>
                  </div>
                  <div className="cv-inset rounded-xl p-3.5 space-y-1">
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Target className="w-3 h-3 text-emerald-400"/> DSA Solved
                    </div>
                    <div className="text-base font-bold text-emerald-300 tabular-nums">
                      {solvedCount} / 200
                    </div>
                  </div>
                  <div className="cv-inset rounded-xl p-3.5 space-y-1">
                    <div className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-sky-400"/> Daily Goal
                    </div>
                    <div className="text-base font-bold text-sky-300 tabular-nums">
                      {user.dailyGoalMinutes} min/day
                    </div>
                  </div>
                  <div className="cv-inset rounded-xl p-3.5 space-y-1">
                    <div className="text-[10px] text-slate-500">Language Focus</div>
                    <div className="text-base font-bold text-white uppercase">
                      {user.preferredLanguage === 'both' ? 'C++ & JS' : user.preferredLanguage}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                  <span className="text-slate-500">Goal:</span>
                  <span className="text-slate-200 font-medium">{user.targetGoal}</span>
                </div>
              </div>)}
          </>) : (<div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <span className="font-mono text-xs uppercase tracking-wider text-sky-400">
                Learner Account &amp; Cloud Progress
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Save your streaks, strong areas &amp; weak areas
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Sign in or create an account to persist your profile details, daily streak history,
                adaptive DSA mastery diagnostics, solved problems, and XP on the CodeVerse MERN backend.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link to="/auth?mode=signin" data-testid="profile-signin-link" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs cv-btn-secondary">
                <LogIn className="w-3.5 h-3.5 text-sky-400"/>
                <span>Sign In</span>
              </Link>
              <Link to="/auth?mode=signup" data-testid="profile-signup-link" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs cv-btn-primary">
                <UserPlus className="w-3.5 h-3.5"/>
                <span>Create Account</span>
              </Link>
            </div>
          </div>)}
      </section>
      </ScrollReveal>

      {/* 2. Futuristic User Progress Dashboard (Learned Topics, Mastery Streaks, Recent Activity) */}
      <UserDashboard />

      {/* 3. Strong Areas & Weak Areas Diagnostics (Editable when signed in) */}
      <ScrollReveal delay={0.05}>
        <StrengthsWeaknessesPanel allowEditing={isAuthenticated}/>
      </ScrollReveal>

      {/* 3. Dynamic Language Achievement Badges (Framer Motion) */}
      <ScrollReveal delay={0.08}>
        <AchievementBadges />
      </ScrollReveal>

      {/* 4. Creator Identity Card (Preserved Zabeeh Ullah Profile) */}
      <section className="cv-surface rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2230] pb-6">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
              Creator &amp; Lead Engineer
            </span>
            <h2 className="text-2xl font-bold text-[#E6EDF3]">{CREATOR_INFO.name}</h2>
            <p className="text-sm font-medium text-slate-300">{CREATOR_INFO.designation}</p>
          </div>
          <div className="w-16 h-16 rounded-xl bg-[#131B2A] border border-[#283852] flex items-center justify-center font-display text-xl font-bold text-[#3B82F6] shrink-0">
            ZU
          </div>
        </div>

        <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">{CREATOR_INFO.bio}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CREATOR_SOCIAL_LINKS.map((link) => {
            const Icon = ICONS[link.id];
            const external = link.id !== 'email';
            return (<a key={link.id} href={link.url} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="cv-inset hover:border-[#3B82F6]/55 rounded-lg p-4 flex items-start justify-between gap-3 transition-colors group">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#E6EDF3] group-hover:text-cyan-300">
                    <Icon className="w-4 h-4 text-[#3B82F6]"/>
                    <span>{link.label}</span>
                  </div>
                  <p className="text-xs font-mono text-slate-400 truncate">{link.displayValue}</p>
                  <p className="text-xs text-slate-500">{link.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 shrink-0 mt-0.5"/>
              </a>);
        })}
        </div>
      </section>

      {/* 5. Workspace Data Summary & Reset */}
      <section className="cv-surface rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400"/>
          <span>Workspace Storage Summary</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">DSA Solved</div>
            <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums mt-1">
              {solvedCount} / 200
            </div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Lessons Done</div>
            <div className="font-mono text-xl font-bold text-cyan-400 tabular-nums mt-1">
              {completedLessons.length} / 20
            </div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Total XP</div>
            <div className="font-mono text-xl font-bold text-[#E6EDF3] tabular-nums mt-1">{xp}</div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Current Streak</div>
            <div className="font-mono text-xl font-bold text-amber-400 tabular-nums mt-1">
              {streak.current}d
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#1A2230] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {isAuthenticated
            ? 'Your streaks, strong/weak areas, and progress auto-sync to the MERN backend.'
            : 'Guest progress is saved locally in your browser. Sign in above to persist across sessions.'}
          </p>
          {!confirmReset ? (<button type="button" onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5"/>
              <span>Reset Local Progress</span>
            </button>) : (<div className="flex items-center gap-2">
              <button type="button" onClick={() => setConfirmReset(false)} className="px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
            }} className="px-3 py-1.5 rounded-md text-xs bg-rose-600 text-white font-semibold hover:bg-rose-500 cursor-pointer">
                Confirm Reset
              </button>
            </div>)}
        </div>
      </section>
    </div>);
};
