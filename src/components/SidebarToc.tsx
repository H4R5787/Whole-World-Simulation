import { TOC_SECTIONS } from '../data/paperData';

interface SidebarTocProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function SidebarToc({ activeSection, onNavigate }: SidebarTocProps) {
  return (
    <aside
      aria-label="Contents"
      className="no-print hidden lg:sticky lg:top-20 lg:block lg:h-[calc(100vh-6rem)] lg:w-52 lg:shrink-0 lg:overflow-y-auto lg:pr-4"
    >
      <p className="mb-3 font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        Contents
      </p>
      <nav className="space-y-0.5 border-l border-[var(--border-hairline)]">
        {TOC_SECTIONS.map((section, idx) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onNavigate(section.id)}
              className={`group -ml-px flex w-full items-baseline gap-2 border-l py-1.5 pl-3 text-left text-[13px] transition-colors ${
                isActive
                  ? 'border-[var(--accent-primary)] font-medium text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="font-mono text-[10px] tabular-nums opacity-60">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="truncate">{section.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
