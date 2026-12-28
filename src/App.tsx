import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { TOC_SECTIONS } from './data/paperData';
import { Navbar } from './components/Navbar';
import { SidebarToc } from './components/SidebarToc';
import { SearchModal } from './components/SearchModal';
import { HeroSection } from './components/HeroSection';
import {
  AbstractBackgroundSection,
  FindingsSection,
  LimitationsAndFutureSection,
  ReferencesSection,
} from './components/SectionsContent';
import { ProblemSolutionMap } from './components/ProblemSolutionMap';
import { EquationExplorer } from './components/EquationExplorer';
import { LorenzLab } from './components/LorenzLab';
import { Lorenz96Lab } from './components/Lorenz96Lab';
import { MultiscaleLab } from './components/MultiscaleLab';
import { MethodologyFlow } from './components/MethodologyFlow';
import { ResourceCalculator } from './components/ResourceCalculator';
import { BranchingLab } from './components/BranchingLab';

const THEME_KEY = 'wws-theme';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [activeSection, setActiveSection] = useState<string>('overview');
  const [searchOpen, setSearchOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Global keyboard shortcut: '/' or Cmd/Ctrl+K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (
        e.key === '/' &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        !searchOpen
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  // Scroll-spy for TOC and back-to-top button
  useEffect(() => {
    const ids = TOC_SECTIONS.map((s) => s.id);
    const onScroll = () => {
      setShowTop(window.scrollY > 520);
      const offset = 130;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(sectionId);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigate={handleNavigate}
      />

      <div className="mx-auto flex max-w-[1380px] gap-8 px-4 sm:px-6 lg:px-8">
        <SidebarToc activeSection={activeSection} onNavigate={handleNavigate} />

        <main className="min-w-0 flex-1">
          <HeroSection isDark={isDark} onNavigate={handleNavigate} />
          <AbstractBackgroundSection />
          <ProblemSolutionMap />
          <EquationExplorer />

          {/* Interactive Scientific Simulations Section */}
          <section id="simulations" className="section-divider py-16 lg:py-20">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-primary)]">
              Section 06 · Interactive Scientific Simulations
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Live Numerical Laboratories
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
              Run real 4th-order Runge-Kutta (RK4) simulations directly in the browser alongside interactive views of the paper’s exact ensemble and multiscale benchmark data.
            </p>

            <div className="mt-8 space-y-6">
              <LorenzLab isDark={isDark} />
              <Lorenz96Lab isDark={isDark} />
              <MultiscaleLab />
            </div>
          </section>

          <MethodologyFlow />
          <FindingsSection />
          <ResourceCalculator />
          <BranchingLab />
          <LimitationsAndFutureSection />
          <ReferencesSection />
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectSection={handleNavigate}
      />

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="no-print fixed bottom-5 right-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-md transition-colors hover:bg-[var(--bg-subtle)]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
