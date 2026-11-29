
"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import SiteHeaderClient from "./site-header-client";

export default function SiteHeader() {
  const { data: session, status } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Keep server and initial browser rendering identical.
  if (!mounted || status === "loading") {
    return (
      <div
        className="h-[76px] border-b border-charcoal/10 bg-ivory"
        aria-hidden="true"
      />
    );
  }

  return (
    <SiteHeaderClient
      isAuthenticated={status === "authenticated"}
      email={session?.user?.email ?? null}
    />
  );
}
