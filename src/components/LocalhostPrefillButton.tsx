"use client";

import { useSyncExternalStore } from "react";
import { FlaskConical } from "lucide-react";

const noopSubscribe = () => () => {};

function getIsLocalhostClient(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".local")
  );
}

function getIsLocalhostServer(): boolean {
  return false;
}

export function useIsLocalhost(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    getIsLocalhostClient,
    getIsLocalhostServer
  );
}

interface LocalhostPrefillButtonProps {
  onPrefill: () => void;
  label?: string;
  className?: string;
}

export function LocalhostPrefillButton({
  onPrefill,
  label = "Предзаполнить",
  className = "",
}: LocalhostPrefillButtonProps) {
  const isLocalhost = useIsLocalhost();
  if (!isLocalhost) return null;

  return (
    <button
      type="button"
      onClick={onPrefill}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-dashed border-amber-500/80 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 transition hover:border-amber-600 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-700 ${className}`}
    >
      <FlaskConical className="h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
