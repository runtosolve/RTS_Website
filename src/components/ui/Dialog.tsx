import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { classNames } from "@/lib/classNames";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/bodyScrollLock";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  description?: string;
  leading?: ReactNode;
  children: ReactNode;
  className?: string;
  accentBarClassName?: string;
  glowClassName?: string;
  id?: string;
  align?: "start" | "center";
};

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  description,
  leading,
  children,
  className,
  accentBarClassName = "from-brand-500 via-accent-400 to-accent-500",
  glowClassName = "bg-accent-500/15",
  id,
  align = "start",
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    lockBodyScroll();
    const focusFrame = window.requestAnimationFrame(() => {
      closeRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
      } else if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      unlockBodyScroll();
      document.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 bg-brand-950/55 backdrop-blur-sm dark:bg-black/65"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.div
            ref={dialogRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            tabIndex={-1}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className={classNames(
              "relative z-10 flex max-h-[min(92vh,920px)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-line bg-card shadow-card supports-[height:100dvh]:max-h-[min(92dvh,920px)] sm:max-h-[min(80vh,720px)] sm:rounded-3xl sm:supports-[height:100dvh]:max-h-[min(80dvh,720px)]",
              className
            )}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className={classNames(
                "absolute inset-x-0 top-0 h-1 bg-gradient-to-r",
                accentBarClassName
              )}
            />
            <div
              aria-hidden="true"
              className={classNames(
                "pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full blur-3xl",
                glowClassName
              )}
            />

            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-accent-500/40 hover:bg-accent-500/10 hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 sm:right-4 sm:top-4 sm:h-9 sm:w-9"
              aria-label="Close dialog"
            >
              <X size={18} aria-hidden="true" focusable="false" />
            </button>

            <div
              className={classNames(
                "relative overflow-y-auto overscroll-contain p-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-8 sm:p-8",
                align === "center" && "text-center"
              )}
            >
              {leading && (
                <div className={classNames(align === "center" && "flex justify-center")}>
                  {leading}
                </div>
              )}
              <h2
                id={titleId}
                className={classNames(
                  "font-display text-2xl font-bold text-balance text-heading",
                  leading ? "mt-4" : undefined,
                  align === "center" ? "px-10" : "pr-10"
                )}
              >
                {title}
              </h2>
              {subtitle && (
                <p
                  className={classNames(
                    "mt-2 text-sm font-medium text-brand-800 dark:text-brand-200",
                    align === "center" && "mx-auto max-w-prose"
                  )}
                >
                  {subtitle}
                </p>
              )}
              {description && (
                <p id={descriptionId} className="sr-only">
                  {description}
                </p>
              )}
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
