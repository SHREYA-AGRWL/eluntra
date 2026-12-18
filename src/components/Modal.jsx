import { useEffect, useId, useRef } from "react";

export default function Modal({ open, onClose, titleId, children, className = "modal-card", labelledBy, closeOnBackdrop = true }) {
  const dialogRef = useRef(null);
  const previousFocus = useRef(null);
  const generatedId = useId();
  const headingId = titleId || labelledBy || generatedId;
  useEffect(() => {
    if (!open) return undefined;
    previousFocus.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const focusable = () => dialog?.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])') || [];
    focusable()[0]?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") { event.preventDefault(); onClose?.(); }
      if (event.key === "Tab") {
        const items = [...focusable()]; if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = previousOverflow; previousFocus.current?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return <div className="modal-backdrop" onMouseDown={(event) => { if (closeOnBackdrop && event.target === event.currentTarget) onClose?.(); }}>
    <div ref={dialogRef} className={className} role="dialog" aria-modal="true" aria-labelledby={headingId} tabIndex={-1}>{children}</div>
  </div>;
}
