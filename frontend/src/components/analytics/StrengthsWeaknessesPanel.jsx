import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, Sparkles, Target, TrendingUp, } from 'lucide-react';
import { DSA_TOPICS } from '../../data/dsa';
import { useCodeverseStore } from '../../store/useCodeverseStore';
import { useAuthStore } from '../../store/useAuthStore';
import { computeStrengthsAndWeaknesses } from '../../utils/strengths';
export const StrengthsWeaknessesPanel = ({ allowEditing = false, }) => {
    const problemStatus = useCodeverseStore((s) => s.problemStatus);
    const submissions = useCodeverseStore((s) => s.submissions);
    const completedDsaTopics = useCodeverseStore((s) => s.completedDsaTopics);
    const user = useAuthStore((s) => s.user);
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const updateProfile = useAuthStore((s) => s.updateProfile);
    const summary = useMemo(() => computeStrengthsAndWeaknesses({
        problemStatus,
        submissions,
        completedDsaTopics,
        selfReportedStrongAreas: user?.selfReportedStrongAreas,
        selfReportedWeakAreas: user?.selfReportedWeakAreas,
    }), [
        problemStatus,
        submissions,
        completedDsaTopics,
        user?.selfReportedStrongAreas,
        user?.selfReportedWeakAreas,
    ]);
    const handleToggleTag = async (topicId, bucket) => {
        if (!isAuthenticated || !user)
            return;
        const currentStrong = new Set(user.selfReportedStrongAreas ?? []);
        const currentWeak = new Set(user.selfReportedWeakAreas ?? []);
        if (bucket === 'strong') {
            if (currentStrong.has(topicId)) {
                currentStrong.delete(topicId);
            }
            else {
                currentStrong.add(topicId);
                currentWeak.delete(topicId);
            }
        }
        else {
            if (currentWeak.has(topicId)) {
                currentWeak.delete(topicId);
            }
            else {
                currentWeak.add(topicId);
                currentStrong.delete(topicId);
            }
        }
        await updateProfile({
            selfReportedStrongAreas: Array.from(currentStrong),
            selfReportedWeakAreas: Array.from(currentWeak),
        });
    };
    return (<section data-testid="strengths-weaknesses-panel" className="cv-surface rounded-2xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
            <TrendingUp className="w-3.5 h-3.5"/>
            <span>Adaptive Mastery Diagnostics</span>
          </div>
          <h2 className="text-lg font-bold text-white">Strong Areas &amp; Weak Areas</h2>
          <p className="text-xs text-slate-400">
            Automatically analyzed from your solved DSA problems, submission accuracy, and personal focus tags.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {summary.overallAccuracyPct !== null && (<span className="px-2.5 py-1 rounded-lg bg-sky-500/12 border border-sky-400/30 font-mono text-xs text-sky-300 tabular-nums">
              Accuracy: {summary.overallAccuracyPct}%
            </span>)}
          <Link to={`/dsa/topic/${summary.recommendedTopic.topicId}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary">
            <Target className="w-3.5 h-3.5 text-amber-300"/>
            <span>Focus: {summary.recommendedTopic.shortName}</span>
          </Link>
        </div>
      </div>

      {/* Strong vs Weak Two-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Strong Areas */}
        <div data-testid="strong-areas-list" className="rounded-xl cv-inset p-4 space-y-3 border border-emerald-500/15">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400"/>
              <span>Strong Areas ({summary.strongAreas.length})</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">High Mastery</span>
          </div>

          {summary.strongAreas.length === 0 ? (<div className="rounded-lg bg-white/[0.02] border border-dashed border-white/[0.08] p-4 text-xs text-slate-400 space-y-2">
              <p>
                Solve problems accurately or tag topics you already feel confident in to build your Strong Areas profile.
              </p>
              <Link to="/dsa" className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 font-medium">
                <span>Solve starter problems</span>
                <ArrowRight className="w-3 h-3"/>
              </Link>
            </div>) : (<div className="space-y-2.5">
              {summary.strongAreas.map((topic, idx) => (<motion.div key={topic.topicId} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05, duration: 0.28 }} className="rounded-lg bg-[#090F1B] border border-emerald-500/20 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/dsa/topic/${topic.topicId}`} className="text-xs font-semibold text-white hover:text-emerald-300 transition-colors">
                      {topic.topicName}
                    </Link>
                    <span className="font-mono text-[11px] font-semibold text-emerald-300 tabular-nums">
                      {topic.masteryScore}% mastery
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{topic.reason}</p>
                  <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400" style={{ width: `${Math.max(12, topic.masteryScore)}%` }}/>
                  </div>
                </motion.div>))}
            </div>)}
        </div>

        {/* Weak Areas / Focus Next */}
        <div data-testid="weak-areas-list" className="rounded-xl cv-inset p-4 space-y-3 border border-amber-500/15">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400"/>
              <span>Weak Areas &amp; Focus Next ({summary.weakAreas.length})</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">Priority Drill</span>
          </div>

          <div className="space-y-2.5">
            {summary.weakAreas.map((topic, idx) => (<motion.div key={topic.topicId} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.05, duration: 0.28 }} className="rounded-lg bg-[#090F1B] border border-amber-500/20 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {topic.topicName}
                    </span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/12 border border-amber-400/25 text-amber-300 shrink-0 tabular-nums">
                      {topic.solvedCount}/{topic.totalProblems}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{topic.reason}</p>
                </div>
                <Link to={`/dsa/topic/${topic.topicId}`} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[11px] font-medium bg-amber-500/12 border border-amber-400/30 text-amber-200 hover:bg-amber-500/20 hover:text-white transition-colors shrink-0">
                  <span>Practice</span>
                  <ArrowRight className="w-3 h-3"/>
                </Link>
              </motion.div>))}
          </div>
        </div>
      </div>

      {/* Interactive Self-Tagging Controls for Signed-In Accounts */}
      {allowEditing && isAuthenticated && user && (<div className="pt-4 border-t border-white/[0.07] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400"/>
              <span>Customize Your Strong &amp; Weak Topic Tags (Synced to Your Account)</span>
            </div>
            <span className="text-[11px] text-slate-500">
              Click Strong (S) or Weak (W) to save directly to your account
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {DSA_TOPICS.map((topic) => {
                const isStrong = (user.selfReportedStrongAreas ?? []).includes(topic.id);
                const isWeak = (user.selfReportedWeakAreas ?? []).includes(topic.id);
                return (<div key={topic.id} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#090F1B] border border-white/[0.06] text-xs">
                  <span className="text-slate-300 truncate">{topic.shortName}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" data-testid={`tag-strong-${topic.id}`} onClick={() => handleToggleTag(topic.id, 'strong')} className={`px-2 py-0.5 rounded font-mono text-[10px] border transition-colors cursor-pointer ${isStrong
                        ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-200 font-semibold'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-500 hover:text-emerald-300'}`}>
                      Strong
                    </button>
                    <button type="button" data-testid={`tag-weak-${topic.id}`} onClick={() => handleToggleTag(topic.id, 'weak')} className={`px-2 py-0.5 rounded font-mono text-[10px] border transition-colors cursor-pointer ${isWeak
                        ? 'bg-amber-500/25 border-amber-400/50 text-amber-200 font-semibold'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-500 hover:text-amber-300'}`}>
                      Weak
                    </button>
                  </div>
                </div>);
            })}
          </div>
        </div>)}
    </section>);
};
export default StrengthsWeaknessesPanel;
