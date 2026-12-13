// ConfirmModal.jsx: an "are you sure?" dialog over the page.
//
// Exports:
//   ConfirmModal (default)  props: title, message, confirmLabel, onConfirm, onCancel, tone ("dark")

import { useEffect, useRef } from "react";
import Button from "../Button/Button";
import "./ConfirmModal.css";

// Asks "are you sure?" over the page. Escape or clicking outside cancels.
//   message       the question
//   confirmLabel  the button that does it (focused first is Cancel, the safe choice)
//   tone          "dark" inside the sandbox's code editor
export default function ConfirmModal({ title, message, confirmLabel = "OK", onConfirm, onCancel, tone }) {
  const cancelRef = useRef(null);

  useEffect(() => {
    cancelRef.current?.focus();
    // Escape cancels.
    const onKey = (e) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className={`modal-backdrop ${tone ?? ""}`} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-message">
        <h2 id="modal-title">{title}</h2>
        <p id="modal-message">{message}</p>
        <div className="modal-actions">
          <Button ref={cancelRef} onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
