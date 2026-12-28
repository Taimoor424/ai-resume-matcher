export const SAMPLE_JOB_DESCRIPTION = `Backend Engineer, Payments Platform

We are looking for a Backend Engineer to build the Python services behind our payments platform.

What you'll do
- Build REST APIs with Python and FastAPI
- Write efficient SQL and maintain PostgreSQL databases
- Package services with Docker and run them on Kubernetes in AWS
- Manage AWS infrastructure with Terraform, and cache data in Redis

What we're looking for
- 3+ years of backend experience with Python and SQL
- Hands-on work with FastAPI or Django, and PostgreSQL
- Docker, Kubernetes and AWS in production
- Terraform, Redis and CI/CD pipelines are a plus`;

/** Fetches the fictional resume in /public so the app can be tried without a PDF at hand. */
export async function loadSampleResume(): Promise<File> {
  const response = await fetch("/sample-resume.pdf");
  if (!response.ok) throw new Error("Sample resume not found");
  return new File([await response.blob()], "sample-resume.pdf", { type: "application/pdf" });
}
