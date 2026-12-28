"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { abandonTakeover, openTakeover } from "./sign-in-takeover";

/** Parts the sign-in cover once the dashboard has arrived. */
export function SignInArrival() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname === "/dashboard") {
      void openTakeover();
      return;
    }
    // Never leave the screen covered if the dashboard doesn't turn up.
    const timer = window.setTimeout(abandonTakeover, 10000);
    return () => window.clearTimeout(timer);
  }, [pathname]);
  return null;
}
