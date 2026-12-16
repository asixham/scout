import { mergeListings, parseListings, sources } from "@/lib/listings";
import type { Job } from "@/lib/jobs";

const refreshInterval = 30 * 60 * 1000;
const cache = new Map<string, { jobs: Job[]; fetched: number }>();

async function fetchSource(source: (typeof sources)[number], now: string) {
  const url = `https://raw.githubusercontent.com/${source.repo}/HEAD/${source.file}`;
  const cached = cache.get(url);
  if (cached && Date.now() - cached.fetched < refreshInterval) return cached.jobs;
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("GitHub returned " + response.status);
    const jobs = parseListings(await response.text(), source, now);
    if (!jobs.length) throw new Error("No rows parsed");
    cache.set(url, { jobs, fetched: Date.now() });
    return jobs;
  } catch (error) {
    console.error("Failed to refresh", url, error);
    return cached?.jobs ?? [];
  }
}

let pending: Promise<Job[]> | undefined;
async function fetchListings(now: string) {
  if (!pending) {
    pending = Promise.all(sources.map((source) => fetchSource(source, now)))
      .then(mergeListings)
      .finally(() => {
        pending = undefined;
      });
  }
  return pending;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const now = new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
  const search = params.get("search")?.trim().toLowerCase();
  const location = params.get("location")?.trim().toLowerCase();
  const type = params.get("type");
  const days = Number(params.get("days"));
  const faang = params.get("faang") === "true";
  const remote = params.get("remote") === "true";
  const page = Math.max(1, parseInt(params.get("page") || "") || 1);
  const perPage = Math.max(1, Math.min(100, parseInt(params.get("perPage") || "") || 20));
  const jobs = await fetchListings(now);
  if (!jobs.length) return Response.json({ error: "Job sources unavailable" }, { status: 503 });
  const listings = jobs.filter(
    (job) =>
      (!type || type === "all" || type === job.type) &&
      (!faang || job.isFaang) &&
      (!remote || /\bremote\b/i.test(job.location)) &&
      (!location || job.location.toLowerCase().includes(location)) &&
      (!search ||
        [job.company, job.role, job.location].some((field) => field.toLowerCase().includes(search))) &&
      (!days || Date.parse(job.datePosted) > Date.parse(now) - days * 86400000),
  );
  if (params.get("sort") === "company") listings.sort((a, b) => a.company.localeCompare(b.company));
  if (params.get("sort") === "oldest") listings.reverse();
  const start = (page - 1) * perPage;
  return Response.json({
    listings: listings.slice(start, start + perPage),
    total: listings.length,
    page,
    perPage,
    totalPages: Math.ceil(listings.length / perPage),
    now,
  });
}
