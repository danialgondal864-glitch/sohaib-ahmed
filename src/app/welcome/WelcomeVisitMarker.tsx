"use client";

import { useEffect, useRef, useState } from "react";
import { markOnboardingViewed } from "@/app/welcome/actions";

export default function WelcomeVisitMarker() {
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) {
      return;
    }

    started.current = true;
    void markOnboardingViewed().catch(() => setFailed(true));
  }, []);

  if (!failed) {
    return null;
  }

  return (
    <p className="error" role="alert">
      We couldn&apos;t record this welcome visit. Use Continue to dashboard to finish.
    </p>
  );
}
