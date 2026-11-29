import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { PageTransition, ScrollProgressBar } from './components/ui/MotionPrimitives';
import { CelebrationBurst } from './components/ui/CelebrationBurst';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
import { HomePage } from './pages/HomePage';
import { LearnPage } from './pages/LearnPage';
import { FundamentalsPage } from './pages/FundamentalsPage';
import { OopPage } from './pages/OopPage';
import { DsaPage } from './pages/DsaPage';
import { DsaTopicPage } from './pages/DsaTopicPage';
import { VisualizerPage } from './pages/VisualizerPage';
import { ProblemWorkspacePage } from './pages/ProblemWorkspacePage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { DashboardPage } from './pages/DashboardPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPage } from './pages/AuthPage';
import { getLocalDateKey, useCodeverseStore } from './store/useCodeverseStore';
const AppShell = () => {
    const [searchOpen, setSearchOpen] = useState(false);
    const location = useLocation();
    const syncStreakVisit = useCodeverseStore((s) => s.syncStreakVisit);
    const isWorkspaceRoute = location.pathname.startsWith('/problem/');
    // Scroll to top on route navigation
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, [location.pathname]);
    // Sync daily streak date
    useEffect(() => {
        syncStreakVisit(getLocalDateKey());
    }, [syncStreakVisit]);
    // Cmd/Ctrl + K global search shortcut
    useKeyboardShortcut('k', () => setSearchOpen((v) => !v));
    return (<div className="relative min-h-screen flex flex-col cv-canvas text-[#F1F5F9]">
      {/* Subtle futuristic ambient aurora + architectural top grid vignette */}
      {!isWorkspaceRoute && (<>
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <div className="cv-aurora-orb cv-aurora-orb-1"/>
            <div className="cv-aurora-orb cv-aurora-orb-2"/>
            <div className="cv-aurora-beam"/>
          </div>
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 cv-dot-grid opacity-55" style={{
                maskImage: 'radial-gradient(ellipse 85% 60% at 50% 0%, black 15%, transparent 78%)',
                WebkitMaskImage: 'radial-gradient(ellipse 85% 60% at 50% 0%, black 15%, transparent 78%)',
            }}/>
        </>)}

      {!isWorkspaceRoute && <ScrollProgressBar />}

      <div className="relative z-10 min-h-screen w-full min-w-0 flex flex-col">
        <Navbar onOpenSearch={() => setSearchOpen(true)}/>

        <main className="flex-1 w-full min-w-0 flex flex-col">
          <AnimatePresence mode="wait" initial={false}>
            <PageTransition key={location.pathname} className="flex-1 w-full min-w-0 flex flex-col">
              <Routes location={location}>
                <Route path="/" element={<HomePage />}/>
                <Route path="/learn" element={<LearnPage />}/>
                <Route path="/fundamentals" element={<FundamentalsPage />}/>
                <Route path="/oop" element={<OopPage />}/>
                <Route path="/dsa" element={<DsaPage />}/>
                <Route path="/dsa/topic/:topicId" element={<DsaTopicPage />}/>
                <Route path="/visualizer" element={<VisualizerPage />}/>
                <Route path="/problem/:id" element={<ProblemWorkspacePage />}/>
                <Route path="/daily" element={<DailyChallengePage />}/>
                <Route path="/dashboard" element={<DashboardPage />}/>
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}/>
                <Route path="/auth" element={<AuthPage />}/>
                <Route path="*" element={<Navigate to="/" replace/>}/>
              </Routes>
            </PageTransition>
          </AnimatePresence>
        </main>

        {!isWorkspaceRoute && <Footer />}
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)}/>
      <CelebrationBurst />
    </div>);
};
export function App() {
    return (<MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>);
}
export default App;
