"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";
import { parseSteps } from "@/lib/structured-text";

export function StepList({ value }: { value: string | null | undefined }) {
  const steps = parseSteps(value);
  if (!steps.length) return null;
  return (
    <ol className="step-list">
      {steps.map((step, i) => (
        <li key={i}>
          <span className="step-no">{i + 1}</span>
          <div className="step-body">
            {step.label ? <b className="step-label">{step.label}</b> : null}
            {step.text ? <span>{step.text}</span> : null}
            {step.items.length ? (
              <ul>
                {step.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Shows saved text as a readable list and switches to the original textarea
 * for editing. `textarea` receives the form-registered textarea element.
 */
export function StructuredField({
  label,
  value,
  textarea,
  disabled,
}: {
  label: string;
  value: string;
  textarea: () => ReactNode;
  disabled?: boolean;
}) {
  // Start in edit mode for empty fields so typing never swaps the textarea out.
  const [editing, setEditing] = useState(() => value.trim().length === 0);
  const wrapper = useRef<HTMLDivElement>(null);
  const showList = !editing && value.trim().length > 0;
  // Focus only after the user taps Edit, never on mount (empty fields start in edit mode).
  const focusNext = useRef(false);
  useEffect(() => {
    if (editing && focusNext.current)
      wrapper.current?.querySelector("textarea")?.focus();
    focusNext.current = false;
  }, [editing]);
  if (!showList) {
    return (
      <div
        className="full structured-field"
        ref={wrapper}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setEditing(false);
        }}
      >
        <label>
          {label}
          {textarea()}
        </label>
      </div>
    );
  }
  return (
    <div className="full structured-field" ref={wrapper}>
      <div className="structured-head">
        <span>{label}</span>
        <button
          type="button"
          className="structured-edit"
          disabled={disabled}
          onClick={() => {
            focusNext.current = true;
            setEditing(true);
          }}
        >
          <Pencil size={13} /> Edit
        </button>
      </div>
      <StepList value={value} />
    </div>
  );
}
