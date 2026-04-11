import { Sparkles } from "lucide-react";

const AIMEDI_URL = "https://aimedi.tech";

/** Floating link to AImedi — recommendations & expert guidance (opens in new tab). */
export function AiAssistantLauncher() {
  return (
    <a
      href={AIMEDI_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open AImedi: AI recommendations and expert guidance (opens in new tab)"
      className="group fixed right-4 z-40 max-w-[220px] rounded-xl border border-[rgba(0,255,209,0.25)] bg-[rgba(10,16,28,0.92)] p-3 shadow-[0_8px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(0,255,209,0.08)] backdrop-blur-md transition hover:border-[rgba(0,255,209,0.45)] hover:shadow-[0_8px_36px_rgba(0,255,209,0.12)] bottom-20 lg:bottom-6"
    >
      <div className="flex items-start gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[rgba(0,255,209,0.12)] text-[var(--accent-cyan)] ring-1 ring-[rgba(0,255,209,0.2)] transition group-hover:bg-[rgba(0,255,209,0.18)]">
          <Sparkles size={18} strokeWidth={1.75} aria-hidden />
        </span>
        <div className="min-w-0 pt-0.5">
          <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
            AI assistant
          </p>
          <p className="font-body mt-0.5 text-[11px] leading-snug text-[var(--text-primary)]">
            Recommendations and expert guidance on{" "}
            <span className="font-data text-[var(--accent-cyan)]">aimedi.tech</span>
          </p>
          <p className="font-data mt-1 text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
            Tap to open →
          </p>
        </div>
      </div>
    </a>
  );
}
