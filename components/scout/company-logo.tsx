"use client";

import { useState } from "react";
import type { Job } from "@/lib/jobs";

const client = process.env.NEXT_PUBLIC_BRANDFETCH_CLIENT_ID;
export function CompanyLogo({ job }: { job: Job }) {
  const [attempt, retry] = useState(0);
  const domain = encodeURIComponent(job.logoUrl);
  const urls = domain
    ? [
        ...(client ? [`https://cdn.brandfetch.io/domain/${domain}?c=${encodeURIComponent(client)}`] : []),
        `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
      ]
    : [];
  return (
    <span className="company-logo" aria-hidden>
      {urls[attempt] ? (
        <img
          src={urls[attempt]}
          alt=""
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={({ currentTarget }) => {
            // Missing favicons can still decode as a 16px generic globe.
            if (currentTarget.naturalWidth <= 16) retry(attempt + 1);
          }}
          onError={() => retry(attempt + 1)}
        />
      ) : (
        <span>
          {job.company
            .split(/\s+/)
            .slice(0, 2)
            .map((s) => s[0])
            .join("")
            .toUpperCase()}
        </span>
      )}
    </span>
  );
}
