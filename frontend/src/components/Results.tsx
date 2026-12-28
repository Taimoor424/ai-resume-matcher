import { Check, Gauge, ListChecks, PenLine, Plus } from "lucide-react";

import type { Analysis } from "../api";
import { KeywordBreakdown } from "./KeywordBreakdown";
import { ScoreRing } from "./ScoreRing";

/** A miniature of the real result for the sample data. Decorative, so hidden from screen readers. */
function ExampleResult() {
  const ring = { cx: 40, cy: 40, r: 34, fill: "none", strokeWidth: 7 };
  const terms = [
    { term: "python", found: true },
    { term: "fastapi", found: true },
    { term: "docker", found: true },
    { term: "aws", found: false },
    { term: "kubernetes", found: false },
  ];
  return (
    <div className="mt-6 rounded-lg bg-sunken p-4" aria-hidden>
      <p className="text-sm text-muted">Example result</p>
      <div className="mt-3 flex items-center gap-5">
        <div className="relative size-20 shrink-0">
          <svg viewBox="0 0 80 80" className="size-full -rotate-90">
            <circle {...ring} className="stroke-accent-soft" />
            <circle
              {...ring}
              pathLength={100}
              strokeDasharray="42 100"
              strokeLinecap="round"
              className="stroke-accent"
            />
          </svg>
          <span className="absolute inset-0 grid place-content-center font-semibold">42%</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {terms.map(({ term, found }) => (
            <span
              key={term}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${
                found ? "border-good/40 bg-good-soft" : "border-gap/40 bg-gap-soft"
              }`}
            >
              {found ? (
                <Check size={14} className="text-good" />
              ) : (
                <Plus size={14} className="text-gap" />
              )}
              {term}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export function EmptyResults() {
  const outputs = [
    {
      Icon: Gauge,
      term: "Match score",
      description: "How closely the wording of the two documents overlaps.",
    },
    {
      Icon: ListChecks,
      term: "Key terms",
      description: "The 15 heaviest terms in the job description, found or missing.",
    },
    {
      Icon: PenLine,
      term: "Next step",
      description: "Which missing terms to consider adding first.",
    },
  ];
  return (
    <div className="my-auto">
      <h2 className="text-xl font-semibold tracking-tight">Your results will appear here</h2>
      <p className="mt-2 text-muted">
        Add a resume and a job description, or load both samples to see how it works.
      </p>
      <ExampleResult />
      <dl className="mt-6 space-y-5">
        {outputs.map(({ Icon, term, description }) => (
          <div key={term} className="relative min-h-11 pl-15">
            <dt className="font-medium">
              <span className="absolute top-0.5 left-0 grid size-11 place-items-center rounded-lg bg-accent-soft text-accent">
                <Icon size={20} aria-hidden />
              </span>
              {term}
            </dt>
            <dd className="text-muted">{description}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6 border-t border-line pt-6">
        <h3 className="font-medium">For the best result</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted marker:text-control">
          <li>Use a PDF with selectable text, not a scan or photo.</li>
          <li>Paste the whole job posting, including the requirements.</li>
          <li>Only add missing terms that match your real experience.</li>
        </ul>
      </div>
    </div>
  );
}

export function LoadingResults() {
  return (
    <div>
      <p className="font-medium">Comparing your resume with the job description…</p>
      <div className="mt-6 animate-pulse space-y-8" aria-hidden>
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="size-40 shrink-0 rounded-full border-[12px] border-line" />
          <div className="w-full space-y-3">
            <div className="h-5 w-3/4 rounded bg-line" />
            <div className="h-4 rounded bg-line" />
            <div className="h-4 w-1/2 rounded bg-line" />
          </div>
        </div>
        <div className="h-2.5 rounded-full bg-line" />
        <div className="flex flex-wrap gap-2">
          {[72, 96, 64, 112, 80, 88].map((width) => (
            <div key={width} className="h-8 rounded-full bg-line" style={{ width }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function AnalysisResults({ analysis, outdated }: { analysis: Analysis; outdated: boolean }) {
  return (
    <div>
      {outdated && (
        <p className="mb-6 rounded-lg bg-accent-soft px-4 py-3 text-sm">
          You've changed the inputs. Analyze again to update these results.
        </p>
      )}
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <ScoreRing score={analysis.match_score} />
        <div>
          <h2 className="text-lg leading-snug font-semibold text-pretty">
            {analysis.summary_feedback}
          </h2>
          <p className="mt-3 text-sm text-muted">
            The score compares all the wording in both documents, so even a relevant resume can score
            well below 100%. Use the key terms below to decide what to change.
          </p>
          <p className="mt-3 text-sm text-muted">
            Resume length: {analysis.word_count.toLocaleString()} words
          </p>
        </div>
      </div>
      <div className="mt-8 border-t border-line pt-8">
        <KeywordBreakdown matched={analysis.matched_keywords} missing={analysis.missing_keywords} />
      </div>
    </div>
  );
}
