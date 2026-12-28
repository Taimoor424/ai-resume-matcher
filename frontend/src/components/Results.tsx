import type { Analysis } from "../api";
import { KeywordBreakdown } from "./KeywordBreakdown";
import { ScoreRing } from "./ScoreRing";

export function EmptyResults() {
  const outputs = [
    ["Match score", "How closely the wording of the two documents overlaps."],
    ["Key terms", "The 15 heaviest terms in the job description, found or missing."],
    ["Next step", "Which missing terms to consider adding first."],
  ];
  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight">Your results will appear here</h2>
      <p className="mt-2 text-muted">
        Add a resume and a job description, or load both samples to see how it works.
      </p>
      <dl className="mt-8 divide-y divide-line border-y border-line">
        {outputs.map(([term, description]) => (
          <div key={term} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr] sm:gap-4">
            <dt className="font-medium">{term}</dt>
            <dd className="text-muted">{description}</dd>
          </div>
        ))}
      </dl>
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
