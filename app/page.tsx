"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/scout/header";
import { ListingsFeed } from "@/components/scout/listings-feed";
import { WorkspaceProvider } from "@/components/scout/workspace";
import { Board } from "@/components/scout/board";

function App() {
  const view = useSearchParams().get("view") || "discover";
  return (
    <WorkspaceProvider>
      <Header view={view} />
      <main>
        {view === "saved" || view === "tracker" ? (
          <Board key={view} saved={view === "saved"} />
        ) : (
          <ListingsFeed />
        )}
      </main>
    </WorkspaceProvider>
  );
}

export default function Home() {
  return (
    <Suspense>
      <App />
    </Suspense>
  );
}
