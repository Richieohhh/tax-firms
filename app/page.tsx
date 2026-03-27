"use client";

import { useState, useRef, FormEvent } from "react";
import LoadingState from "@/components/LoadingState";
import ResultsView from "@/components/ResultsView";

type AnalysisResult = Parameters<typeof ResultsView>[0]["result"];

const EXAMPLE_NOTICES = ["CP2000", "CP503", "CP504", "CP14", "CP3219A", "CP523"];

export default function Home() {
  const [noticeNumber, setNoticeNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = noticeNumber.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noticeNumber: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      if (!data.valid) {
        setError(data.error ?? "That doesn't appear to be a valid IRS CP notice number.");
        return;
      }

      setResult(data);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setError(null);
    setNoticeNumber("");
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  function fillExample(notice: string) {
    setNoticeNumber(notice);
    inputRef.current?.focus();
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b border-[var(--color-navy-light)] bg-[var(--color-navy)]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[var(--color-gold)] flex items-center justify-center">
              <svg className="w-4 h-4 text-[var(--color-navy)]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <span className="font-semibold text-[var(--color-cream)] text-sm tracking-tight">
              Vidivici Tax Relief
            </span>
          </div>
          <a
            href="https://vidivicitaxrelief.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[var(--color-gold)] border border-[var(--color-gold)]/40 px-4 py-1.5 rounded-full hover:bg-[var(--color-gold)]/10 transition-colors"
          >
            Book a Call
          </a>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Hero — only shown when no result */}
        {!result && !loading && (
          <div className="text-center mb-12 fade-in-up">
            <div className="inline-flex items-center gap-2 bg-[var(--color-gold)]/10 border border-[var(--color-gold)]/30 rounded-full px-4 py-1.5 text-xs font-semibold text-[var(--color-gold)] uppercase tracking-widest mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-gold)] animate-pulse" />
              Free Tool for Tax Professionals
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-[var(--color-cream)] leading-tight tracking-tight mb-4">
              CP Notice{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-gold)] to-[var(--color-gold-light)]">
                Decoder
              </span>
            </h1>

            <p className="text-[var(--color-cream-dim)] text-lg max-w-xl mx-auto leading-relaxed mb-2">
              Enter any IRS CP notice number and get an instant plain-English breakdown —
              deadline, escalation risk, action steps, and a client email draft.
            </p>
            <p className="text-[var(--color-slate)] text-sm">
              Built for CPAs, enrolled agents &amp; tax professionals.
            </p>
          </div>
        )}

        {/* Input form */}
        {!result && !loading && (
          <div className="max-w-xl mx-auto">
            <form onSubmit={handleSubmit} className="fade-in-up">
              <div className="relative">
                <div className="flex rounded-2xl border border-[var(--color-gold)]/30 bg-[var(--color-navy-light)] overflow-hidden focus-within:border-[var(--color-gold)]/70 focus-within:shadow-[0_0_0_3px_rgba(201,168,76,0.12)] transition-all duration-200">
                  <div className="flex items-center pl-5 pr-3 text-[var(--color-slate)]">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <input
                    ref={inputRef}
                    type="text"
                    value={noticeNumber}
                    onChange={(e) => {
                      setNoticeNumber(e.target.value);
                      setError(null);
                    }}
                    placeholder="Enter CP notice number (e.g. CP2000)"
                    className="flex-1 bg-transparent py-4 pr-4 text-[var(--color-cream)] placeholder:text-[var(--color-slate)] text-base outline-none font-mono tracking-wide"
                    spellCheck={false}
                    autoComplete="off"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!noticeNumber.trim()}
                    className="m-1.5 px-6 py-2.5 bg-[var(--color-gold)] hover:bg-[var(--color-gold-light)] disabled:opacity-40 disabled:cursor-not-allowed text-[var(--color-navy)] font-bold rounded-xl transition-all duration-200 text-sm whitespace-nowrap"
                  >
                    Decode
                  </button>
                </div>
              </div>

              {error && (
                <div className="mt-3 flex items-start gap-2 text-red-400 bg-red-900/20 border border-red-800/40 rounded-xl px-4 py-3">
                  <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm">{error}</p>
                </div>
              )}
            </form>

            {/* Examples */}
            <div className="mt-5 flex flex-wrap items-center gap-2 justify-center fade-in-up">
              <span className="text-xs text-[var(--color-slate)]">Try:</span>
              {EXAMPLE_NOTICES.map((n) => (
                <button
                  key={n}
                  onClick={() => fillExample(n)}
                  className="text-xs px-3 py-1.5 rounded-full border border-[var(--color-navy-light)] text-[var(--color-slate)] hover:border-[var(--color-gold)]/40 hover:text-[var(--color-gold)] transition-colors font-mono"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && <LoadingState />}

        {/* Results */}
        {result && !loading && (
          <ResultsView result={result} onReset={handleReset} />
        )}

        {/* Global CTA (shown on input screen) */}
        {!result && !loading && (
          <div className="max-w-xl mx-auto mt-16 text-center fade-in-up">
            <div className="h-px bg-gradient-to-r from-transparent via-[var(--color-gold)]/20 to-transparent mb-8" />
            <p className="text-sm text-[var(--color-slate)] mb-4">
              Dealing with a notice that&apos;s beyond CPA scope?
            </p>
            <a
              href="https://vidivicitaxrelief.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[var(--color-gold)] hover:bg-[var(--color-gold-light)] text-[var(--color-navy)] font-bold py-3 px-7 rounded-xl transition-colors text-sm"
            >
              Book a Free Strategy Call with Vidivici
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-navy-light)] py-6 px-4 text-center">
        <p className="text-xs text-[var(--color-slate)]">
          &copy; {new Date().getFullYear()} Vidivici Tax Relief. For informational purposes only — not legal or tax advice.{" "}
          <a href="https://vidivicitaxrelief.com" className="text-[var(--color-gold)] hover:text-[var(--color-gold-light)] transition-colors">
            vidivicitaxrelief.com
          </a>
        </p>
      </footer>
    </div>
  );
}
