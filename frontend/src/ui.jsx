import React, { createContext, useCallback, useContext, useState } from "react";

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const notify = useCallback((message, kind = "ok") => {
    setToast({ message, kind, id: Date.now() });
    setTimeout(
      () => setToast((t) => (t && Date.now() - t.id >= 4500 ? null : t)),
      4600,
    );
  }, []);
  return (
    <ToastCtx.Provider value={notify}>
      {children}
      {toast && (
        <div className={"toast " + toast.kind} role="status" aria-live="polite">
          {toast.message}
          <button
            className="link"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
          >
            Dismiss
          </button>
        </div>
      )}
    </ToastCtx.Provider>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <label className={"field" + (error ? " has-error" : "")}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && (
        <span className="error-text" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function HrFields({ value, onChange, errors = {}, prefix = "" }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  return (
    <div className="grid-2">
      <Field label="First name" error={errors[prefix + "firstName"]}>
        <input
          value={value.firstName}
          onChange={set("firstName")}
          maxLength={100}
          autoComplete="off"
        />
      </Field>
      <Field label="Last name" error={errors[prefix + "lastName"]}>
        <input
          value={value.lastName}
          onChange={set("lastName")}
          maxLength={100}
          autoComplete="off"
        />
      </Field>
      <Field label="Email" error={errors[prefix + "email"]}>
        <input
          type="email"
          value={value.email}
          onChange={set("email")}
          maxLength={150}
          autoComplete="off"
        />
      </Field>
      <Field
        label="Contact number"
        error={errors[prefix + "contactNumber"]}
        hint="10 digits"
      >
        <input
          inputMode="numeric"
          value={value.contactNumber}
          onChange={set("contactNumber")}
          maxLength={10}
          autoComplete="off"
        />
      </Field>
    </div>
  );
}

export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
  busy,
}) {
  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-title"
      >
        <h2 id="dlg-title">{title}</h2>
        <div className="dialog-body">{children}</div>
        <div className="row end gap">
          <button className="btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button
            className="btn danger"
            onClick={onConfirm}
            disabled={busy}
            autoFocus
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

const TILE_COLORS = [
  "#2f4bd8",
  "#0f766e",
  "#7c3aed",
  "#b45309",
  "#be123c",
  "#0e7490",
  "#4d7c0f",
];
export function Monogram({ name }) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  return (
    <span
      className="monogram"
      style={{ background: TILE_COLORS[hash % TILE_COLORS.length] }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
