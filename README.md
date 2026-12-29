# Resume Matcher

Compare a PDF resume with a job description. The app gives a match score and shows which of the job's key terms the resume covers and which it's missing.

![Resume Matcher showing a match score, key term coverage, and the missing and found keywords](docs/screenshot.png)

**Stack:** FastAPI, scikit-learn and pypdf on the backend; React, TypeScript, Vite and Tailwind CSS on the frontend.

## Try it

1. Follow the [setup steps](#setup) and open http://localhost:5173.
2. Click **Load Sample Resume**, then **Load Sample Job Description**.
3. Click **Analyze match**.

The sample resume is fictional, so you don't need a PDF of your own.

## Setup

You need Python 3.11 or later, and Node.js 20.19+ or 22.12+.

```shell
git clone https://github.com/Taimoor424/ai-resume-matcher.git
cd ai-resume-matcher
```

### 1. Start the backend

Windows (PowerShell):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --reload
```

macOS or Linux:

```shell
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn main:app --reload
```

The API runs at http://localhost:8000, with interactive docs at http://localhost:8000/docs.

### 2. Start the frontend

In a second terminal, from the project root:

```shell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The port is fixed because, by default, the backend only accepts browser requests from that address.

### Troubleshooting

- **"Can't reach the analysis server":** the backend isn't running, or isn't on port 8000. To use another address, copy `frontend/.env.example` to `frontend/.env`, change `VITE_API_URL`, and restart the frontend.
- **`CERTIFICATE_VERIFY_FAILED` from pip:** antivirus software or a company proxy may be inspecting HTTPS traffic. Add `--use-feature=truststore` to the `pip install` command so that pip uses your system's certificates.

## Deploy to Vercel

Deploy the two halves as separate Vercel projects, both imported from this repository.

1. **Backend:** import the repository with **Root Directory** set to `backend`. Vercel detects FastAPI. Deploy, then note the production address.
2. **Frontend:** import the repository again with **Root Directory** set to `frontend`. Before deploying, add the environment variable `VITE_API_URL` with the backend's address, such as `https://your-backend.vercel.app`.
3. **Connect them:** in the backend project, add the environment variable `ALLOWED_ORIGINS` with the frontend's address, such as `https://your-frontend.vercel.app`. Then redeploy the backend.

Both variables only take effect on a new deployment. `ALLOWED_ORIGINS` accepts several addresses separated by commas. Vercel preview deployments have their own addresses, so they can't call the backend unless you add them.

## How it works

1. **Extract:** pypdf reads the text from the resume.
2. **Clean:** the text is lowercased, and punctuation, common words and job-ad filler are removed. Technical terms such as `c++`, `node.js` and `ci/cd` stay whole.
3. **Score:** both texts become TF-IDF vectors, and their cosine similarity is the match score.
4. **Compare:** the 15 heaviest terms in the job description are checked against the resume.

It runs on the CPU with no model to download, and it doesn't store resumes.

### Limitations

- It matches words, not meaning, so "Postgres" and "PostgreSQL" count as different terms.
- The score compares all the wording in both documents, so even a relevant resume can score well below 100%. The missing terms are usually the more useful result.
- Scanned or image-only PDFs aren't supported, because there is no text to extract.

## API

`POST /api/analyze` takes `multipart/form-data` with two fields: `file` (a PDF up to 4 MB) and `job_description` (text).

```json
{
  "match_score": 41.9,
  "matched_keywords": ["python", "fastapi", "sql"],
  "missing_keywords": ["aws", "kubernetes"],
  "word_count": 126,
  "summary_feedback": "Moderate match: 3 of 5 key terms found. If you have the experience, consider adding: aws, kubernetes."
}
```

Invalid input returns HTTP 400 with the reason in `detail`.

## Tests

From `backend`, on Windows:

```powershell
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

On macOS or Linux, use `.venv/bin/python` instead.

To type-check and build the frontend, run `npm run build` from `frontend`.

## Project structure

```text
backend/
  main.py         API endpoint and input validation
  ml_engine.py    Text cleaning, scoring and keyword comparison
  pdf_utils.py    PDF text extraction
  tests/
frontend/
  src/App.tsx     Page layout and form state
  src/api.ts      API client and error messages
  src/components/ Upload area, score ring and keyword breakdown
```
