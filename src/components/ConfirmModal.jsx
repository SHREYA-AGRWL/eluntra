import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./Icons";
import Modal from "./Modal";

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  mode = "confirm",
  inputLabel = "Reason",
  inputPlaceholder = "",
  required = true,
  onCancel,
  onConfirm,
}) {
  const [value, setValue] = useState("");
  const [validationError, setValidationError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setValue("");
    setValidationError("");
    if (mode === "prompt") {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open, mode]);

  if (!open) return null;

  function handleSubmit(event) {
    event.preventDefault();
    if (mode === "prompt") {
      const trimmed = value.trim();
      if (required && !trimmed) {
        setValidationError(`Please enter a ${inputLabel.toLowerCase()}.`);
        return;
      }
      onConfirm?.(trimmed);
      return;
    }
    onConfirm?.();
  }

  return (
    <Modal open={open} onClose={onCancel} titleId="confirm-dialog-title" className="confirm-dialog">
      <form onSubmit={handleSubmit}>
        <div className="confirm-dialog-head">
          <h2 id="confirm-dialog-title">{title}</h2>
          <button
            type="button"
            className="confirm-dialog-close"
            onClick={onCancel}
            aria-label="Close dialog"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        {description && <p className="confirm-dialog-copy">{description}</p>}

        {mode === "prompt" && (
          <label className="confirm-dialog-field">
            <span>{inputLabel}</span>
            <textarea
              ref={inputRef}
              rows={3}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                if (validationError) setValidationError("");
              }}
              placeholder={inputPlaceholder}
              maxLength={500}
            />
            {validationError && (
              <span className="confirm-dialog-error" role="alert">
                {validationError}
              </span>
            )}
          </label>
        )}

        <div className="confirm-dialog-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className={`btn btn-sm ${destructive ? "btn-danger-solid" : "btn-primary"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
