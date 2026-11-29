import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Code2, Eye, EyeOff, Flame, Lock, Mail, ShieldCheck, Sparkles, Target, TrendingUp, User, } from 'lucide-react';
import { DSA_TOPICS } from '../data/dsa';
import { useAuth } from '../context/AuthContext';
const QUICK_TOPICS = [
    'arrays',
    'strings',
    'hashing',
    'linked-lists',
    'trees',
    'graphs',
    'dynamic-programming',
    'recursion',
];
export const AuthPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
    const [mode, setMode] = useState(initialMode);
    const [showPassword, setShowPassword] = useState(false);
    // Shared fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    // Sign Up profile fields
    const [fullName, setFullName] = useState('');
    const [roleTitle, setRoleTitle] = useState('CS Student & Problem Solver');
    const [preferredLanguage, setPreferredLanguage] = useState('both');
    const [dailyGoalMinutes, setDailyGoalMinutes] = useState(45);
    const [targetGoal, setTargetGoal] = useState('Master 200 DSA problems & coding interviews');
    const [strongTopics, setStrongTopics] = useState(['arrays']);
    const [weakTopics, setWeakTopics] = useState(['graphs', 'dynamic-programming']);
    const [localError, setLocalError] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();
    const redirectTo = location.state?.from || '/profile';
    const { signIn, signUp, loading, error: storeError, clearError, isAuthenticated, user } = useAuth();
    const switchMode = (next) => {
        setMode(next);
        setLocalError(null);
        clearError();
        setSearchParams({ mode: next }, { replace: true });
    };
    const toggleTopicBucket = (topicId, bucket) => {
        if (bucket === 'strong') {
            setStrongTopics((prev) => prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId].slice(0, 4));
            setWeakTopics((prev) => prev.filter((id) => id !== topicId));
        }
        else {
            setWeakTopics((prev) => prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId].slice(0, 4));
            setStrongTopics((prev) => prev.filter((id) => id !== topicId));
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError(null);
        clearError();
        if (mode === 'signin') {
            if (!email.trim() || !password) {
                setLocalError('Please enter both your email and password.');
                return;
            }
            const ok = await signIn(email.trim(), password);
            if (ok) {
                navigate(redirectTo, { replace: true });
            }
            return;
        }
        if (fullName.trim().length < 2) {
            setLocalError('Please enter your full name (at least 2 characters).');
            return;
        }
        if (password.length < 8) {
            setLocalError('Password must be at least 8 characters long.');
            return;
        }
        const ok = await signUp({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
            roleTitle: roleTitle.trim(),
            preferredLanguage,
            dailyGoalMinutes,
            targetGoal: targetGoal.trim(),
            selfReportedStrongAreas: strongTopics,
            selfReportedWeakAreas: weakTopics,
        });
        if (ok) {
            navigate(redirectTo, { replace: true });
        }
    };
    const activeError = localError ?? storeError;
    if (isAuthenticated && user) {
        return (<div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="cv-surface rounded-2xl p-8 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-emerald-400"/>
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold text-white">Signed in as {user.fullName}</h1>
            <p className="text-sm text-slate-400">{user.email}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/profile" className="px-5 py-2.5 rounded-lg text-xs cv-btn-primary">
              Go to Profile
            </Link>
            <Link to="/dashboard" className="px-5 py-2.5 rounded-lg text-xs cv-btn-secondary">
              Open Dashboard
            </Link>
          </div>
        </div>
      </div>);
    }
    return (<div data-testid="auth-page" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Value Column */}
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-5 space-y-6 lg:pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/25 text-xs font-medium text-sky-300">
          <Sparkles className="w-3.5 h-3.5"/>
          <span>Full-Stack MERN Learning Account</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
            Sync your streaks,{' '}
            <span className="cv-gradient-flow">strong areas, and weak spots.</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Create your CodeVerse learner account to store daily practice streaks, adaptive topic
            diagnostics, solved DSA problems, bookmarked challenges, and personal learning goals.
          </p>
        </div>

        <div className="space-y-3">
          {[
            {
                icon: Flame,
                color: 'text-amber-400',
                title: 'Persistent Practice Streaks & XP',
                desc: 'Every solved problem, completed lesson, and quiz updates your daily streak and history.',
            },
            {
                icon: TrendingUp,
                color: 'text-emerald-400',
                title: 'Strong & Weak Area Diagnostics',
                desc: 'Automatic accuracy tracking across all 14 DSA topics plus customizable focus tags.',
            },
            {
                icon: ShieldCheck,
                color: 'text-sky-400',
                title: 'Protected Server Authentication',
                desc: 'Passwords are salted and hashed on the Express backend with signed session tokens.',
            },
        ].map((item, idx) => {
            const Icon = item.icon;
            return (<motion.div key={item.title} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + idx * 0.08, duration: 0.38 }} className="cv-surface rounded-xl p-4 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.09] flex items-center justify-center shrink-0">
                  <Icon className={`w-4 h-4 ${item.color}`}/>
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-xs font-semibold text-white">{item.title}</h2>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>);
        })}
        </div>
      </motion.section>

      {/* Right Interactive Auth Card */}
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }} className="lg:col-span-7 cv-surface cv-futuristic-card rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Mode Switcher */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-b from-[#172236] to-[#0D1422] border border-sky-400/30 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-sky-400"/>
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                {mode === 'signin' ? 'Welcome Back' : 'Create Your Account'}
              </div>
              <div className="text-xs text-slate-400">
                {mode === 'signin'
            ? 'Sign in to restore your streaks & diagnostics'
            : 'Migrates your current workspace progress automatically'}
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="Authentication mode" className="relative flex items-center p-1 rounded-lg bg-[#080C15] border border-white/[0.08] shrink-0">
            {['signin', 'signup'].map((tab) => {
            const active = mode === tab;
            return (<button key={tab} type="button" role="tab" data-testid={`auth-tab-${tab}`} aria-selected={active} onClick={() => switchMode(tab)} className={`relative px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer z-10 ${active ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}>
                  {active && (<motion.span layoutId="auth-mode-pill" transition={{ type: 'spring', stiffness: 420, damping: 32 }} className="absolute inset-0 rounded-md bg-sky-500/20 border border-sky-400/40 -z-10"/>)}
                  {tab === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>);
        })}
          </div>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {activeError && (<motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} data-testid="auth-error-banner" role="alert" className="rounded-lg bg-rose-500/12 border border-rose-500/35 px-4 py-3 text-xs text-rose-200">
              {activeError}
            </motion.div>)}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-fullname" className="text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"/>
                  <input id="auth-fullname" data-testid="auth-fullname-input" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Alex Rivera" className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60"/>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-role" className="text-xs font-medium text-slate-300">
                  Role / Track
                </label>
                <input id="auth-role" data-testid="auth-role-input" type="text" value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="CS Student, Full-Stack Dev..." className="w-full px-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60"/>
              </div>
            </div>)}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"/>
                <input id="auth-email" data-testid="auth-email-input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60"/>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="text-xs font-medium text-slate-300">
                Password {mode === 'signup' && <span className="text-slate-500">(min 8 chars)</span>}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"/>
                <input id="auth-password" data-testid="auth-password-input" type={showPassword ? 'text' : 'password'} required minLength={mode === 'signup' ? 8 : 1} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-9 pr-10 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/60"/>
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1 cursor-pointer" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
            </div>
          </div>

          {mode === 'signup' && (<>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label htmlFor="auth-lang" className="text-xs font-medium text-slate-300">
                    Preferred Language
                  </label>
                  <select id="auth-lang" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-400/60">
                    <option value="both">Both C++ &amp; JS</option>
                    <option value="cpp">C++17</option>
                    <option value="javascript">JavaScript</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-goal-min" className="text-xs font-medium text-slate-300">
                    Daily Study Goal
                  </label>
                  <select id="auth-goal-min" value={dailyGoalMinutes} onChange={(e) => setDailyGoalMinutes(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-xs font-mono text-slate-200 focus:outline-none focus:border-sky-400/60">
                    <option value={20}>20 min / day</option>
                    <option value={45}>45 min / day</option>
                    <option value={60}>60 min / day</option>
                    <option value={90}>90 min / day</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="auth-target" className="text-xs font-medium text-slate-300">
                    Primary Goal
                  </label>
                  <div className="relative">
                    <Target className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"/>
                    <input id="auth-target" type="text" value={targetGoal} onChange={(e) => setTargetGoal(e.target.value)} className="w-full pl-8 pr-3 py-2.5 rounded-lg bg-[#080D16] border border-white/[0.1] text-xs text-white focus:outline-none focus:border-sky-400/60"/>
                  </div>
                </div>
              </div>

              {/* Optional Initial Strong & Weak Areas Picker */}
              <div className="rounded-xl cv-inset p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">
                    Personalize Your Strong &amp; Weak Areas
                  </span>
                  <span className="text-[11px] text-slate-500">Optional · updates automatically</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {QUICK_TOPICS.map((topicId) => {
                const meta = DSA_TOPICS.find((t) => t.id === topicId);
                if (!meta)
                    return null;
                const isStrong = strongTopics.includes(topicId);
                const isWeak = weakTopics.includes(topicId);
                return (<div key={topicId} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#080D16] border border-white/[0.06] text-xs">
                        <span className="text-slate-300 truncate">{meta.shortName}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button type="button" onClick={() => toggleTopicBucket(topicId, 'strong')} className={`px-2 py-0.5 rounded font-mono text-[10px] border cursor-pointer transition-colors ${isStrong
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-semibold'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-500 hover:text-emerald-300'}`}>
                            Strong
                          </button>
                          <button type="button" onClick={() => toggleTopicBucket(topicId, 'weak')} className={`px-2 py-0.5 rounded font-mono text-[10px] border cursor-pointer transition-colors ${isWeak
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-semibold'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-500 hover:text-amber-300'}`}>
                            Weak
                          </button>
                        </div>
                      </div>);
            })}
                </div>
              </div>
            </>)}

          <button type="submit" disabled={loading} data-testid="auth-submit-btn" className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm cv-btn-primary cursor-pointer disabled:opacity-60">
            <span>
              {loading
            ? mode === 'signin'
                ? 'Signing In...'
                : 'Creating Account...'
            : mode === 'signin'
                ? 'Sign In to CodeVerse'
                : 'Create Account & Sync Progress'}
            </span>
            <ArrowRight className="w-4 h-4"/>
          </button>
        </form>
      </motion.section>
    </div>);
};
export default AuthPage;
