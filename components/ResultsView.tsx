"use client";

import { useState } from "react";

interface ActionStep {
  step: number;
  title: string;
  description: string;
  priority: "IMMEDIATE" | "URGENT" | "STANDARD";
}

interface AnalysisResult {
  valid: boolean;
  noticeNumber: string;
  noticeSummary: {
    title: string;
    whatIRSIsClaiming: string;
    severityLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    severityReasoning: string;
    irsProgram: string;
  };
  deadlineBlock: {
    standardDeadlineDays: number;
    consequenceOfMissing: string;
    topCPAMistake: string;
  };
  actionSteps: ActionStep[];
  requiresResolutionSpecialist: boolean;
  specialistReasonIfRequired?: string;
  clientEmailDraft: string;
  resolutionDifficultyScore: number;
  resolutionDifficultyLabel: string;
  escalationRisk: {
    score: number;
    label: string;
    description: string;
  };
  timeline: {
    thirtyDay: string;
    sixtyDay: string;
    ninetyDay: string;
  };
}

const SEVERITY_CONFIG = {
  LOW: { color: "text-emerald-400", bg: "bg-emerald-900/30", border: "border-emerald-700/50", dot: "bg-emerald-400" },
  MEDIUM: { color: "text-amber-400", bg: "bg-amber-900/30", border: "border-amber-700/50", dot: "bg-amber-400" },
  HIGH: { color: "text-orange-400", bg: "bg-orange-900/30", border: "border-orange-700/50", dot: "bg-orange-400" },
  CRITICAL: { color: "text-red-400", bg: "bg-red-900/30", border: "border-red-700/50", dot: "bg-red-400" },
};

const PRIORITY_CONFIG = {
  IMMEDIATE: { label: "Immediate", color: "text-red-400", bg: "bg-red-900/20 border border-red-800/40" },
  URGENT: { label: "Urgent", color: "text-amber-400", bg: "bg-amber-900/20 border border-amber-800/40" },
  STANDARD: { label: "Standard", color: "text-emerald-400", bg: "bg-emerald-900/20 border border-emerald-800/40" },
};

function EscalationMeter({ score, label }: { score: number; label: string }) {
  const pct = (score / 10) * 100;
  const color =
    score <= 3 ? "#2E7D5A" : score <= 5 ? "#C9A84C" : score <= 7 ? "#C47B1A" : "#C0392B";

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs text-[var(--color-slate)] uppercase tracking-widest">Escalation Risk</span>
        <span className="text-xs font-semibold" style={{ color }}>{label}</span>
      </div>
      <div className="relative h-3 bg-[var(--color-navy)] rounded-full overflow-hidden border border-[var(--color-navy-light)]">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, #2E7D5A, ${color})` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-[var(--color-slate)]">Low</span>
        <span className="text-[10px] text-[var(--color-slate)]">Critical</span>
      </div>
    </div>
  );
}

function DifficultyScore({ score, label }: { score: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-14 h-14 flex-shrink-0">
        <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90">
          <circle cx="28" cy="28" r="22" fill="none" stroke="var(--color-navy)" strokeWidth="4" />
          <circle
            cx="28" cy="28" r="22"
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="4"
            strokeDasharray={`${2 * Math.PI * 22}`}
            strokeDashoffset={`${2 * Math.PI * 22 * (1 - score / 10)}`}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[var(--color-gold)]">
          {score}
        </span>
      </div>
      <div>
        <div className="text-xs text-[var(--color-slate)] uppercase tracking-widest mb-0.5">Difficulty</div>
        <div className="text-sm font-semibold text-[var(--color-cream)]">{label}</div>
      </div>
    </div>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border border-[var(--color-gold)]/30 text-[var(--color-gold)] hover:bg-[var(--color-gold)]/10 transition-colors"
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}

export default function ResultsView({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  const sev = SEVERITY_CONFIG[result.noticeSummary.severityLevel];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5 fade-in-up pb-16">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-[var(--color-gold)] uppercase tracking-widest font-semibold">
              IRS Notice Analysis
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[var(--color-cream)]">
            {result.noticeNumber} — {result.noticeSummary.title}
          </h2>
          <p className="text-sm text-[var(--color-slate)] mt-1">{result.noticeSummary.irsProgram}</p>
        </div>
        <button
          onClick={onReset}
          className="text-sm text-[var(--color-slate)] hover:text-[var(--color-cream)] transition-colors flex items-center gap-1.5 flex-shrink-0"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Decode Another
        </button>
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Severity */}
        <div className={`rounded-xl p-4 border ${sev.bg} ${sev.border}`}>
          <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-2">Severity</div>
          <div className={`flex items-center gap-1.5 font-semibold ${sev.color}`}>
            <span className={`w-2 h-2 rounded-full ${sev.dot}`} />
            {result.noticeSummary.severityLevel}
          </div>
        </div>

        {/* Deadline */}
        <div className="rounded-xl p-4 bg-[var(--color-navy-card)] border border-[var(--color-navy-light)]">
          <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-2">Respond By</div>
          <div className="font-semibold text-[var(--color-cream)]">
            {result.deadlineBlock.standardDeadlineDays} days
          </div>
        </div>

        {/* Difficulty */}
        <div className="rounded-xl p-4 bg-[var(--color-navy-card)] border border-[var(--color-navy-light)]">
          <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-2">Difficulty</div>
          <div className="font-semibold text-[var(--color-gold)]">{result.resolutionDifficultyScore}/10</div>
        </div>

        {/* Specialist */}
        <div className={`rounded-xl p-4 border ${result.requiresResolutionSpecialist ? "bg-red-900/20 border-red-800/40" : "bg-emerald-900/20 border-emerald-800/40"}`}>
          <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-2">CPA Scope</div>
          <div className={`font-semibold text-sm ${result.requiresResolutionSpecialist ? "text-red-400" : "text-emerald-400"}`}>
            {result.requiresResolutionSpecialist ? "Specialist Needed" : "Within CPA Scope"}
          </div>
        </div>
      </div>

      {/* Section 1: Notice Summary */}
      <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/15 flex items-center justify-center">
            <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="font-semibold text-[var(--color-cream)]">Notice Summary</h3>
        </div>

        <p className="text-[var(--color-cream-dim)] text-sm leading-relaxed mb-4">
          {result.noticeSummary.whatIRSIsClaiming}
        </p>

        <div className={`rounded-lg px-4 py-3 ${sev.bg} border ${sev.border}`}>
          <div className={`text-xs font-semibold uppercase tracking-widest mb-1 ${sev.color}`}>
            Severity Reasoning
          </div>
          <p className="text-sm text-[var(--color-cream-dim)]">{result.noticeSummary.severityReasoning}</p>
        </div>
      </div>

      {/* Section 2: Deadline Block */}
      <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/15 flex items-center justify-center">
            <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="font-semibold text-[var(--color-cream)]">Deadline Block</h3>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-1">Standard Deadline</div>
            <div className="text-3xl font-bold text-[var(--color-gold)]">
              {result.deadlineBlock.standardDeadlineDays}
              <span className="text-base font-normal text-[var(--color-slate)] ml-1">days</span>
            </div>
          </div>
          <div className="sm:border-l border-[var(--color-navy-light)] sm:pl-4">
            <div className="text-[10px] text-[var(--color-slate)] uppercase tracking-widest mb-1">If Ignored</div>
            <p className="text-sm text-[var(--color-cream-dim)]">{result.deadlineBlock.consequenceOfMissing}</p>
          </div>
        </div>

        <div className="rounded-lg bg-amber-900/20 border border-amber-800/40 px-4 py-3">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-0.5">#1 CPA Mistake</div>
              <p className="text-sm text-[var(--color-cream-dim)]">{result.deadlineBlock.topCPAMistake}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Action Steps */}
      <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/15 flex items-center justify-center">
            <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3 className="font-semibold text-[var(--color-cream)]">Action Steps</h3>
        </div>

        <div className="space-y-3 mb-4">
          {result.actionSteps.map((step) => {
            const p = PRIORITY_CONFIG[step.priority];
            return (
              <div key={step.step} className="flex gap-4">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 flex items-center justify-center text-xs font-bold text-[var(--color-gold)]">
                  {step.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-[var(--color-cream)] text-sm">{step.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${p.bg} ${p.color} font-semibold uppercase tracking-wider`}>
                      {p.label}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-cream-dim)] leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {result.requiresResolutionSpecialist && (
          <div className="rounded-lg bg-red-900/20 border border-red-800/40 px-4 py-3">
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <div>
                <div className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-0.5">Beyond CPA Scope</div>
                <p className="text-sm text-[var(--color-cream-dim)]">{result.specialistReasonIfRequired}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 4: Escalation & Difficulty */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
          <EscalationMeter score={result.escalationRisk.score} label={result.escalationRisk.label} />
          <p className="text-sm text-[var(--color-cream-dim)] leading-relaxed mt-3">
            {result.escalationRisk.description}
          </p>
        </div>
        <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
          <DifficultyScore score={result.resolutionDifficultyScore} label={result.resolutionDifficultyLabel} />
          <div className="mt-4 space-y-3">
            {[
              { label: "30 Days", text: result.timeline.thirtyDay },
              { label: "60 Days", text: result.timeline.sixtyDay },
              { label: "90 Days", text: result.timeline.ninetyDay },
            ].map(({ label, text }) => (
              <div key={label} className="flex gap-3">
                <span className="text-[10px] font-semibold text-[var(--color-gold)] bg-[var(--color-gold)]/10 px-2 py-0.5 rounded whitespace-nowrap h-fit mt-0.5">
                  {label}
                </span>
                <p className="text-xs text-[var(--color-cream-dim)] leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 5: Client Email Draft */}
      <div className="rounded-2xl bg-[var(--color-navy-card)] border border-[var(--color-navy-light)] p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)]/15 flex items-center justify-center">
              <svg className="w-4 h-4 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-[var(--color-cream)]">Client Email Draft</h3>
          </div>
          <CopyButton text={result.clientEmailDraft} label="Copy Draft" />
        </div>
        <div className="rounded-lg bg-[var(--color-navy)] border border-[var(--color-navy-light)] p-4">
          <p className="text-sm text-[var(--color-cream-dim)] leading-relaxed italic">
            {result.clientEmailDraft}
          </p>
        </div>
        <p className="text-xs text-[var(--color-slate)] mt-2">
          Paste this into your client email. Add greeting, your name, and firm signature.
        </p>
      </div>

      {/* CTA */}
      {result.requiresResolutionSpecialist && (
        <div className="rounded-2xl bg-gradient-to-br from-[var(--color-gold)]/15 to-[var(--color-gold)]/5 border border-[var(--color-gold)]/30 p-6 text-center">
          <div className="text-xs text-[var(--color-gold)] uppercase tracking-widest font-semibold mb-2">
            This Notice Requires Expert Resolution
          </div>
          <h3 className="text-lg font-bold text-[var(--color-cream)] mb-2">
            Your client needs a resolution specialist — not just a CPA.
          </h3>
          <p className="text-sm text-[var(--color-cream-dim)] mb-5 max-w-md mx-auto">
            Vidivici Tax Relief specializes in exactly these situations. Book a free strategy call and we&apos;ll handle the IRS so you can focus on your clients.
          </p>
          <a
            href="https://vidivicitaxrelief.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[var(--color-gold)] hover:bg-[var(--color-gold-light)] text-[var(--color-navy)] font-bold py-3 px-8 rounded-xl transition-colors text-sm pulse-ring"
          >
            Book a Free Strategy Call
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      )}
    </div>
  );
}
