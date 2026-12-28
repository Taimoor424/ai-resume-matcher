import { ArrowRight, CircleAlert, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { analyzeResume, validateResume, type Analysis } from "./api";
import { ResumeDropzone } from "./components/ResumeDropzone";
import { AnalysisResults, EmptyResults, LoadingResults } from "./components/Results";
import { loadSampleResume, SAMPLE_JOB_DESCRIPTION } from "./sample";

const TEXT_BUTTON =
  "-my-2 py-2 text-sm font-medium text-accent underline-offset-4 hover:underline disabled:opacity-50 disabled:hover:no-underline";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [outdated, setOutdated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const results = useRef<HTMLElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);

  // A file dropped outside the dropzone would otherwise replace the page.
  useEffect(() => {
    const prevent = (event: DragEvent) => event.preventDefault();
    window.addEventListener("dragover", prevent);
    window.addEventListener("drop", prevent);
    return () => {
      window.removeEventListener("dragover", prevent);
      window.removeEventListener("drop", prevent);
    };
  }, []);

  // On small screens the page may be scrolled to the results when a request fails.
  useEffect(() => {
    if (error) alert.current?.scrollIntoView({ block: "nearest" });
  }, [error]);

  function inputChanged() {
    setError(null);
    setOutdated(true);
  }

  function selectFile(selected: File) {
    const problem = validateResume(selected);
    if (problem) {
      setError(problem);
      return;
    }
    setFile(selected);
    inputChanged();
  }

  function changeJobDescription(text: string) {
    setJobDescription(text);
    inputChanged();
  }

  async function addSampleResume() {
    try {
      selectFile(await loadSampleResume());
    } catch {
      setError("Couldn't load the sample resume. Choose a PDF of your own instead.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;
    if (!file || !jobDescription.trim()) {
      setError(
        !file ? "Add a resume PDF first." : "Paste a job description, or load the sample one.",
      );
      return;
    }

    setError(null);
    setLoading(true);
    // On small screens the results sit below the form, out of view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      results.current?.scrollIntoView({ block: "start" });
    }
    try {
      setAnalysis(await analyzeResume(file, jobDescription));
      setOutdated(false);
    } catch (cause) {
      setAnalysis(null);
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header className="relative overflow-hidden bg-hero text-white">
        <svg
          viewBox="0 0 120 120"
          aria-hidden
          className="absolute -top-24 -right-16 hidden size-[30rem] md:block"
          fill="none"
          strokeWidth="11"
        >
          <circle cx="60" cy="60" r="48" className="stroke-hero-ring" opacity="0.45" />
          <circle
            cx="60"
            cy="60"
            r="48"
            pathLength={100}
            strokeDasharray="42 100"
            strokeLinecap="round"
            transform="rotate(75 60 60)"
            className="stroke-hero-ring"
          />
        </svg>
        <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 sm:pt-10 sm:pb-32">
          <p className="flex items-center gap-2 font-medium">
            <img src="/favicon.svg" alt="" className="size-6" />
            Resume Matcher
          </p>
          <h1 className="mt-8 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            See how well a resume fits the job
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-hero-muted text-pretty">
            Compare a resume with a job description and find the key terms it's missing.
          </p>
        </div>
      </header>

      <main className="relative mx-auto -mt-16 grid max-w-6xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
        >
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2 className="font-medium">Resume</h2>
              <button
                type="button"
                onClick={addSampleResume}
                disabled={loading}
                className={TEXT_BUTTON}
              >
                Load Sample Resume
              </button>
            </div>
            <ResumeDropzone
              file={file}
              disabled={loading}
              onSelect={selectFile}
              onClear={() => {
                setFile(null);
                inputChanged();
              }}
            />
          </div>

          <div className="flex grow flex-col">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <label htmlFor="job-description" className="font-medium">
                Job description
              </label>
              <button
                type="button"
                onClick={() => changeJobDescription(SAMPLE_JOB_DESCRIPTION)}
                disabled={loading}
                className={TEXT_BUTTON}
              >
                Load Sample Job Description
              </button>
            </div>
            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => changeJobDescription(event.target.value)}
              disabled={loading}
              rows={11}
              placeholder="Paste the full job posting here"
              className="block w-full grow resize-y rounded-lg border border-control bg-sunken p-4 leading-relaxed placeholder:text-muted disabled:opacity-60"
            />
          </div>

          {error && (
            <p
              ref={alert}
              role="alert"
              className="flex gap-3 rounded-lg bg-danger-soft px-4 py-3 text-sm wrap-anywhere"
            >
              <CircleAlert size={18} className="mt-px shrink-0 text-danger" aria-hidden />
              {error}
            </p>
          )}

          <button
            type="submit"
            aria-disabled={loading}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent font-medium text-on-accent transition-colors hover:bg-accent-hover aria-disabled:cursor-default aria-disabled:opacity-70"
          >
            {loading && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
            {loading ? "Analyzing…" : "Analyze match"}
            {!loading && <ArrowRight size={18} aria-hidden />}
          </button>
          <p className="text-sm text-muted">
            Your resume is only used for this comparison and isn't stored.
          </p>
        </form>

        <section
          ref={results}
          aria-label="Results"
          aria-live="polite"
          aria-busy={loading}
          className="flex scroll-mt-4 flex-col rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
        >
          {loading ? (
            <LoadingResults />
          ) : analysis ? (
            <AnalysisResults analysis={analysis} outdated={outdated} />
          ) : (
            <EmptyResults />
          )}
        </section>
      </main>
    </>
  );
}
