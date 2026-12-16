import { repositories, isWebUrl, jobId, type Job } from "./jobs";

export const sources = [
  { repo: repositories.speedy, file: "NEW_GRAD_USA.md", type: "newgrad" },
  { repo: repositories.speedy, file: "README.md", type: "internship" },
  { repo: repositories.graduates, file: "README.md", type: "newgrad" },
  { repo: repositories.interns, file: "README.md", type: "internship" },
  { repo: repositories.vansh, file: "README.md", type: "internship" },
] as const;

type Source = (typeof sources)[number];

const FAANG_PLUS = new Set([
  "google",
  "alphabet",
  "meta",
  "facebook",
  "amazon",
  "apple",
  "netflix",
  "microsoft",
  "nvidia",
  "tesla",
  "uber",
  "airbnb",
  "stripe",
  "coinbase",
  "robinhood",
  "databricks",
  "snowflake",
  "palantir",
  "salesforce",
  "adobe",
  "oracle",
  "linkedin",
  "twitter",
  "x",
  "snap",
  "snapchat",
  "spotify",
  "lyft",
  "doordash",
  "instacart",
  "pinterest",
  "reddit",
  "dropbox",
  "twitch",
  "tiktok",
  "bytedance",
  "openai",
  "anthropic",
  "deepmind",
  "waymo",
  "cruise",
  "github",
  "slack",
  "figma",
  "notion",
  "datadog",
  "crowdstrike",
  "cloudflare",
  "mongodb",
  "elastic",
  "hashicorp",
  "confluent",
  "roblox",
  "epic games",
  "riot games",
  "valve",
  "bloomberg",
  "citadel",
  "citadel securities",
  "two sigma",
  "jane street",
  "de shaw",
  "d.e. shaw",
  "hrt",
  "hudson river trading",
  "jump trading",
  "optiver",
  "sig",
  "susquehanna",
  "virtu",
  "capital one",
  "jpmorgan",
  "jp morgan",
  "goldman sachs",
  "morgan stanley",
  "paypal",
  "square",
  "block",
  "plaid",
  "visa",
  "mastercard",
  "american express",
  "amex",
  "intuit",
  "servicenow",
  "workday",
  "splunk",
  "vmware",
  "broadcom",
  "qualcomm",
  "amd",
  "intel",
  "ibm",
  "cisco",
  "samsung",
  "sony",
  "dell",
  "hp",
  "hewlett packard",
  "sap",
  "zoom",
  "docusign",
  "okta",
  "palo alto networks",
  "fortinet",
  "zscaler",
  "anduril",
  "scale ai",
  "cohere",
  "together ai",
  "perplexity",
  "vercel",
]);

const DOMAIN_OVERRIDES: Record<string, string> = {
  "empire state realty trust": "esrtreit.com",
  "woven by toyota": "woven.toyota",
  "w r berkley": "berkley.com",
  "keysight technologies": "keysight.com",
  "general dynamics mission systems": "gdmissionsystems.com",
  "dmc engineering": "dmcinfo.com",
  scotiabank: "scotiabank.com",
  snap: "snap.com",
  "akamai technologies": "akamai.com",
  "underwriters laboratories": "ul.com",
  "bnsf railway": "bnsf.com",
  "environmental defense fund": "edf.org",
  amazon: "amazon.com",
  box: "box.com",
  etched: "etched.ai",
  harvey: "harvey.ai",
  intuitive: "intuitive.com",
  ironclad: "ironcladapp.com",
  molex: "molex.com",
  parspec: "parspec.io",
  "renesas electronics": "renesas.com",
  rocket: "rocketcompanies.com",
  "smith nephew": "smith-nephew.com",
  "t mobile usa": "t-mobile.com",
  "the clorox": "clorox.com",
  vrad: "vrad.com",
};

const MULTI_PART_TLDS = new Set(["co.uk", "com.au", "com.br", "co.jp"]);

function normalizeCompanyKey(company: string): string {
  return company
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(inc|llc|corp|corporation|company)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function registrableDomain(hostname: string): string {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 2) return host;

  const lastTwo = parts.slice(-2).join(".");
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }

  return lastTwo;
}

function logoDomain(company: string, url: string, website: string) {
  if (website && !website.includes("simplify.jobs")) return registrableDomain(new URL(website).hostname);
  const name = normalizeCompanyKey(company);
  const domain = DOMAIN_OVERRIDES[name];
  if (domain) return domain;
  const host = new URL(url).hostname;
  const root = registrableDomain(host);
  // Recruiting platforms and short links don't identify the company's website.
  if (
    root === "cloud.sap" ||
    /^(myworkdayjobs|myworkdaysite|greenhouse|lever|ashbyhq|oraclecloud|smartrecruiters|icims|applytojob|vansh|workable|adp|avature|paylocity|jobvite|successfactors|bamboohr|ultipro|dayforcehcm|jibeapply|pinpointhq|taleo|rippling|recruitee|eightfold|workday|jobs)\./.test(
      root,
    )
  ) {
    return name.replace(/ /g, "") + ".com";
  }
  return root;
}

function clean(text: string) {
  return text
    .replace(/<summary>.*?<\/summary>/gi, "")
    .replace(/<\/?br\s*\/?>/gi, " · ")
    .replace(/<[^>]*>/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\*\*|↳|[🛂🇺🇸🔒🔥🎓]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function link(cell: string) {
  for (const match of cell.matchAll(/(?:href=["']|\]\()(https?:\/\/[^"'\s>]+)/gi)) {
    const href = match[1].replace(/&amp;/g, "&");
    const value = match[0].startsWith("]") ? href.replace(/\)$/, "") : href;
    if (isWebUrl(value) && new URL(value).hostname !== "simplify.jobs") return value;
  }
  return "";
}

// Normalize both "3d" and "Dec 15" to a calendar day, including year rollover.
export function postingDay(value: string, now: string) {
  const relative = value.match(/^(\d+)(d|mo)$/);
  const reference = Date.parse(now);
  if (relative)
    return new Date(reference - Number(relative[1]) * (relative[2] === "mo" ? 30 : 1) * 86400000)
      .toISOString()
      .slice(0, 10);
  if (!/^[A-Za-z]{3} \d{1,2}$/.test(value)) return "";
  let year = Number(now.slice(0, 4));
  if (Date.parse(value + " " + year + " UTC") > reference + 86400000) year--;
  const time = Date.parse(value + " " + year + " UTC");
  return Number.isFinite(time) ? new Date(time).toISOString().slice(0, 10) : "";
}

function* rows(markdown: string, html: boolean) {
  if (html) {
    // Each category has its own inactive section. Locked rows have no application link.
    for (const [row] of markdown.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
      yield Array.from(row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi), (m) => m[1]);
    }
  } else {
    for (const line of markdown.split("\n")) {
      if (line.startsWith("|"))
        yield line
          .trim()
          .slice(1)
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());
    }
  }
}

export function parseListings(markdown: string, source: Source, now: string): Job[] {
  const jobs: Job[] = [];
  let company = "";
  let website = "";
  for (const cells of rows(markdown, source.repo.startsWith("SimplifyJobs/"))) {
    if (cells.length < 5) continue;
    const name = clean(cells[0]);
    if (name) {
      company = name;
      website = link(cells[0]);
    }
    if (!company || cells.some((c) => c.includes("🔒"))) continue;
    const url = link(cells[cells.length - 2]);
    if (!url) continue;
    const role = clean(cells[1]);
    const datePosted = postingDay(clean(cells[cells.length - 1]), now);
    if (!role || !datePosted) continue;
    jobs.push({
      company,
      role,
      url,
      id: jobId(url),
      source: source.repo,
      type: source.type,
      location: clean(cells[2]),
      salary: cells.length === 6 ? clean(cells[3]) : "",
      datePosted,
      isFaang: FAANG_PLUS.has(company.toLowerCase()) || cells[0].includes("🔥"),
      logoUrl: logoDomain(company, url, website),
    });
  }
  return jobs;
}

export function mergeListings(groups: Job[][]) {
  const jobs = new Map<string, Job>();
  const descriptions = new Set<string>();
  const domains = new Map<string, string>();
  for (const job of groups.flat()) {
    const description = [job.company, job.role, job.location, job.type].join("|").toLowerCase();
    if (jobs.has(job.id) || (job.url.startsWith("https://go.vansh.nyc/") && descriptions.has(description)))
      continue;
    // Reuse employer websites from SpeedyApply for companies with third-party application links.
    const company = normalizeCompanyKey(job.company);
    if (job.source.startsWith("speedyapply/")) domains.set(company, job.logoUrl);
    const logoUrl = domains.get(company) ?? job.logoUrl;
    jobs.set(job.id, logoUrl === job.logoUrl ? job : { ...job, logoUrl });
    descriptions.add(description);
  }
  return [...jobs.values()].sort(
    (a, b) => b.datePosted.localeCompare(a.datePosted) || Number(b.isFaang) - Number(a.isFaang),
  );
}
