import { useMemo, useState } from 'react';
import katex from 'katex';
import { Check, Copy } from 'lucide-react';

interface MathFormulaProps {
  latex: string;
  displayMode?: boolean;
  copyable?: boolean;
  className?: string;
}

export function MathFormula({
  latex,
  displayMode = true,
  copyable = false,
  className = '',
}: MathFormulaProps) {
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(latex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  if (!displayMode) {
    return (
      <span
        className={`inline-block align-middle ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`group relative rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-4 py-3 ${className}`}
    >
      <div
        className="overflow-x-auto select-text text-center"
        aria-label={`Equation: ${latex}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {copyable && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy LaTeX equation"
          className="copy-btn absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[var(--accent-nominal)]" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>LaTeX</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
