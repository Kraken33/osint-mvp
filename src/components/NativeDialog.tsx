"use client";

import { useEffect, useRef } from "react";

interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function NativeDialog({
  open,
  onClose,
  ariaLabelledBy,
  children,
  maxWidthClass = "max-w-lg",
}: NativeDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      // Reset returnValue so stale values never leak across openings
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Safari fallback for light-dismiss (`closedby="any"`) when closedBy is unsupported
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e) && dialog.open) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={ariaLabelledBy}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`mb-0 mt-auto max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl rounded-b-none border border-b-0 border-slate-700/80 bg-slate-950 p-0 text-slate-100 shadow-2xl shadow-emerald-950/40 sm:m-auto sm:max-h-[85dvh] sm:w-[calc(100%-2rem)] ${maxWidthClass} flex-col sm:rounded-2xl sm:border-b`}
    >
      {children}
    </dialog>
  );
}
