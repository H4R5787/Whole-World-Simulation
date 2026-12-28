import { useEffect, useState } from 'react';
import { Menu, Moon, Printer, Search, Sun, X } from 'lucide-react';
import { TOC_SECTIONS } from '../data/paperData';

interface NavbarProps {
  activeSection: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigate: (sectionId: string) => void;
}

const PRIMARY_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'problems', label: 'Problems' },
  { id: 'equations', label: 'Equations' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'findings', label: 'Findings' },
];

export function Navbar({
  activeSection,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onNavigate,
}: NavbarProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (id: string) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] backdrop-blur-md">
      {/* Scroll progress hairline */}
      <div
        aria-hidden="true"
        className="h-[2px] bg-[var(--accent-primary)] transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Single wordmark */}
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="flex shrink-0 items-center gap-2 whitespace-nowrap text-left text-[15px] font-semibold tracking-tight text-[var(--text-primary)] transition-opacity hover:opacity-80"
        >
          <span>Whole-World Simulation</span>
        </button>

        {/* Center: 5 concise single-line links */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {PRIMARY_LINKS.map((link) => {
            const active =
              activeSection === link.id ||
              (link.id === 'problems' && activeSection === 'solutions') ||
              (link.id === 'findings' &&
                (activeSection === 'resources' || activeSection === 'methodology'));
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNav(link.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm transition-colors ${
                  active
                    ? 'font-medium text-[var(--accent-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[var(--accent-primary)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Utilities + single primary action */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search paper"
            className="inline-flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden font-mono text-[10px] opacity-70 lg:inline">/</kbd>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print research paper"
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] sm:inline-flex"
          >
            <Printer className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile full-TOC drawer */}
      {menuOpen && (
        <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            {TOC_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleNav(sec.id)}
                className={`rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                  activeSection === sec.id
                    ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
