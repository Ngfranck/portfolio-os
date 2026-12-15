import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Globe02Icon } from "@hugeicons/core-free-icons";

export function ProjectLiveButton({ url }: { url?: string }) {
  if (!url?.trim()) return null;

  return (
    <div className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] px-5 py-8 text-center sm:px-8 sm:py-10 lg:px-16">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex min-h-12 max-w-full items-center justify-center gap-3 rounded-full border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] px-6 py-3 font-display text-[13px] font-medium text-[var(--portfolio-text-primary)] shadow-[var(--portfolio-shadow-sm)] transition-[transform,border-color,color] duration-[var(--portfolio-motion-fast)] hover:-translate-y-0.5 hover:border-[var(--portfolio-border-strong)] hover:text-[var(--portfolio-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)] focus-visible:ring-offset-4"
      >
        <HugeiconsIcon icon={Globe02Icon} size={16} strokeWidth={1.7} aria-hidden="true" />
        <span>Visit live project</span>
        <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={1.8} className="text-[var(--portfolio-accent)] transition-transform duration-[var(--portfolio-motion-fast)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
    </div>
  );
}
