"use client";

import { useEffect } from "react";
import { initAnalyticsLazy } from "@/lib/analytics/track";

export function AnalyticsProvider() {
  useEffect(() => {
    initAnalyticsLazy();
  }, []);

  return null;
}
