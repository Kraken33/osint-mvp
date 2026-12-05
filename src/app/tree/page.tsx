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

    const intent = searchParams.get("intent");
    const mode = searchParams.get("mode");
    const isDemo = searchParams.get("demo") === "1";
    const isQuick = searchParams.get("quick") === "1" || mode === "quick";

    // Forward Scan Pass return flags cleanly
    const passParams = new URLSearchParams();
    for (const key of ["pass_paid", "pass_error", "pass_cancelled"]) {
      const val = searchParams.get(key);
      if (val) passParams.set(key, val);
    }
    const passSuffix = passParams.toString() ? `?${passParams.toString()}` : "";

    if (intent === "genealogy" || mode === "tree") {
      if (isDemo) {
        router.replace(ROUTES.genealogy.demo);
      } else {
        router.replace(`${ROUTES.genealogy.tree}${passSuffix}`);
      }
      return;
    }

    if (isQuick) {
      const forward = new URLSearchParams();
      for (const key of [
        "surname",
        "firstName",
        "middleName",
        "place",
        "year",
        "relation",
      ]) {
        const val = searchParams.get(key);
        if (val) forward.set(key, val);
      }
      if (searchParams.get("quick") === "1" && forward.toString()) {
        forward.set("autostart", "1");
      }
      const qs = forward.toString();
      router.replace(
        qs ? `${ROUTES.citizenship.check}?${qs}` : ROUTES.citizenship.check
      );
      return;
    }

    if (isDemo) {
      router.replace(ROUTES.citizenship.demo);
      return;
    }

    router.replace(`${ROUTES.citizenship.check}${passSuffix}`);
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
