export type Job = {
  id: string;
  company: string;
  role: string;
  location: string;
  url: string;
  datePosted: string;
  salary: string;
  type: "internship" | "newgrad" | "other";
  source: string;
  isFaang: boolean;
  logoUrl: string;
};

export const jobTypes = {
  internship: "Internship",
  newgrad: "New grad",
  other: "Other",
};

export function isWebUrl(value: string) {
  try {
    return /^https?:$/.test(new URL(value).protocol);
  } catch {
    return false;
  }
}

// Match the same posting across repositories without conflating separate requisitions.
export function jobId(link: string) {
  const url = new URL(link);
  for (const name of [...url.searchParams.keys()]) {
    if (/^(utm_.*|ref|gh_src|source|src|lever-source)$/i.test(name)) url.searchParams.delete(name);
  }
  url.searchParams.sort();
  url.hostname = url.hostname.replace(/^job-boards\.greenhouse\.io$/, "boards.greenhouse.io");
  if (url.hostname === "boards.greenhouse.io" && /\/jobs\/\d+/.test(url.pathname)) url.search = "";
  url.pathname = url.pathname.replace(/\/(apply\/?)?$/, "");
  if (url.hostname.endsWith(".myworkdayjobs.com")) {
    url.pathname = url.pathname.replace(/^\/en-US\//i, "/");
  }
  return url.href;
}

export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export const repositories = {
  speedy: "speedyapply/2027-SWE-College-Jobs",
  graduates: "SimplifyJobs/New-Grad-Positions",
  interns: "SimplifyJobs/Summer2027-Internships",
  vansh: "vanshb03/Summer2027-Internships",
} as const;
