import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { CitizenshipCheckView } from "@/components/CitizenshipCheckView";

export const metadata: Metadata = {
  title: "Проверка права на ВНЖ и гражданство — Roots Radar",
  description:
    "Введите данные одного или нескольких предков без построения дерева — проверим исторические границы 1918–1945 гг., открытые архивы и программы гражданства ЕС.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function CheckPage() {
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
      <CitizenshipCheckView />
    </Suspense>
  );
}
