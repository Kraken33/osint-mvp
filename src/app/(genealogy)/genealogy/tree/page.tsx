import { Suspense } from "react";
import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { GenealogyTreeWorkspaceView } from "@/components/GenealogyTreeWorkspaceView";

export const metadata: Metadata = {
  title: "Конструктор генеалогического дерева",
  description:
    "Соберите родословную до 4 поколений, выполните живой поиск по открытым архивам и скачайте дерево в GEDCOM.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function GenealogyTreePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2
            className="h-7 w-7 animate-spin text-[#172B4D]"
            aria-hidden="true"
          />
        </div>
      }
    >
      <GenealogyTreeWorkspaceView />
    </Suspense>
  );
}
