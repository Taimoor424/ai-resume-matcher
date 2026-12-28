export interface Analysis {
  match_score: number;
  matched_keywords: string[];
  missing_keywords: string[];
  word_count: number;
  summary_feedback: string;
}

const API_URL = (import.meta.env.VITE_API_URL ?? "http://localhost:8000").replace(/\/$/, "");
const TIMEOUT_MS = 30_000;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // keep in step with backend/main.py

/** Returns a message if the file would be rejected by the backend, otherwise null. */
export function validateResume(file: File): string | null {
  if (!file.name.toLowerCase().endsWith(".pdf")) {
    return "That file isn't a PDF. Export your resume as a PDF and try again.";
  }
  if (file.size === 0) return "That PDF is empty. Choose another file.";
  if (file.size > MAX_FILE_BYTES) return "That PDF is over 10 MB. Choose a smaller file.";
  return null;
}

/** Throws an Error whose message can be shown to the user. */
export async function analyzeResume(file: File, jobDescription: string): Promise<Analysis> {
  const body = new FormData();
  body.append("file", file);
  body.append("job_description", jobDescription);

  let response: Response;
  let payload: unknown;
  try {
    response = await fetch(`${API_URL}/api/analyze`, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    // Error pages from a proxy or crash may not be JSON.
    payload = await response.json().catch((error: unknown) => {
      if (error instanceof SyntaxError) return null;
      throw error;
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("The analysis took longer than 30 seconds. Please try again.");
    }
    throw new Error(`Can't reach the analysis server at ${API_URL}. Check that it's running.`);
  }

  if (!response.ok) {
    const detail = (payload as { detail?: unknown } | null)?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : `The analysis server failed (error ${response.status}). Please try again.`,
    );
  }
  if (!payload) throw new Error("The analysis server sent an unexpected response.");
  return payload as Analysis;
}
