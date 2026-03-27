"use client";

import { useEffect, useState } from "react";

const STEPS = [
  { label: "Identifying notice type…", pct: 15 },
  { label: "Cross-referencing IRS program database…", pct: 35 },
  { label: "Calculating escalation risk…", pct: 55 },
  { label: "Drafting response timeline…", pct: 72 },
  { label: "Generating client email draft…", pct: 88 },
  { label: "Finalizing report…", pct: 97 },
];

export default function LoadingState() {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((i) => {
        const next = Math.min(i + 1, STEPS.length - 1);
        setProgress(STEPS[next].pct);
        return next;
      });
    }, 900);
    setProgress(STEPS[0].pct);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-xl mx-auto text-center py-16 px-6 fade-in-up">
      {/* Animated logo mark */}
      <div className="relative mx-auto w-20 h-20 mb-8">
        <div
          className="absolute inset-0 rounded-full border-2 border-[var(--color-gold)] opacity-30"
          style={{ animation: "pulse-ring 2s infinite" }}
        />
        <div className="absolute inset-2 rounded-full bg-[var(--color-navy-light)] border border-[var(--color-gold)] flex items-center justify-center">
          <svg className="w-8 h-8 text-[var(--color-gold)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        {/* Spinning ring */}
        <svg
          className="absolute inset-0 w-20 h-20 -rotate-90"
          style={{ animation: "spin 2s linear infinite" }}
          viewBox="0 0 80 80"
        >
          <circle
            cx="40" cy="40" r="36"
            fill="none"
            stroke="var(--color-gold)"
            strokeWidth="2"
            strokeDasharray="226"
            strokeDashoffset="170"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h2 className="text-xl font-semibold text-[var(--color-cream)] mb-2">
        Decoding Your CP Notice
      </h2>
      <p className="text-[var(--color-slate)] text-sm mb-8">
        Our system is analyzing IRS records and building your report
      </p>

      {/* Progress bar */}
      <div className="w-full bg-[var(--color-navy-light)] rounded-full h-1.5 mb-4 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[var(--color-gold-muted)] to-[var(--color-gold-light)] rounded-full transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Step list */}
      <div className="space-y-2 text-left">
        {STEPS.map((step, i) => {
          const done = i < stepIndex;
          const current = i === stepIndex;
          return (
            <div
              key={i}
              className={`flex items-center gap-3 text-sm transition-opacity duration-300 ${
                done || current ? "opacity-100" : "opacity-25"
              }`}
            >
              <div className={`w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center border ${
                done
                  ? "bg-[var(--color-gold)] border-[var(--color-gold)]"
                  : current
                  ? "border-[var(--color-gold)] bg-transparent pulse-ring"
                  : "border-[var(--color-slate)] bg-transparent"
              }`}>
                {done && (
                  <svg className="w-2.5 h-2.5 text-[var(--color-navy)]" fill="currentColor" viewBox="0 0 12 12">
                    <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                  </svg>
                )}
                {current && (
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)]" />
                )}
              </div>
              <span className={done ? "text-[var(--color-cream-dim)]" : current ? "text-[var(--color-gold-light)]" : "text-[var(--color-slate)]"}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
