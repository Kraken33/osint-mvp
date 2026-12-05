"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ROUTES } from "@/lib/routes";

function LegacyTreeRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const scanId = searchParams.get("scanId");
    if (scanId) {
      router.replace(ROUTES.report(scanId));
      return;
    }

    if (searchParams.get("demo") === "1") {
      router.replace(ROUTES.demo);
      return;
    }

    const forward = new URLSearchParams();
    for (const key of [
      "pass_paid",
      "pass_error",
      "pass_cancelled",
      "surname",
      "firstName",
      "middleName",
      "place",
      "year",
    ]) {
      const val = searchParams.get(key);
      if (val) forward.set(key, val);
    }

    if (
      searchParams.get("quick") === "1" &&
      (forward.has("surname") ||
        forward.has("firstName") ||
        forward.has("place"))
    ) {
      forward.set("autostart", "1");
    }

    const qs = forward.toString();
    router.replace(qs ? `${ROUTES.check}?${qs}` : ROUTES.check);
  }, [router, searchParams]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
      <Loader2
        className="h-7 w-7 animate-spin text-[#172B4D]"
        aria-hidden="true"
      />
    </div>
  );
}

export default function LegacyTreeRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F4]">
          <Loader2
            className="h-7 w-7 animate-spin text-[#172B4D]"
            aria-hidden="true"
          />
        </div>
      }
    >
      <LegacyTreeRedirectContent />
    </Suspense>
  );
}
