// Splitter.jsx: a bar between two panes that resizes them (drag, arrow keys, or double-click to reset).
//
// Exports:
//   Splitter (default)  see the comment above it for props

import "./Splitter.css";

// Keeps n between min and max.
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// A bar to drag between two panes to resize them. Sits between the two panes
// in the page, and measures from where the first starts to where the second ends.
//   direction  "columns" (panes side by side) | "rows" (one above the other)
//   value      the first pane's share, 0–100
//   onChange   called with the new share while dragging (or with arrow keys)
//   onReset    double-click puts it back
export default function Splitter({ direction = "columns", value, onChange, onReset, min = 15, max = 85, label }) {
  const horizontal = direction === "columns";

  // Starts a drag: measures the two panes, then follows the pointer until it's let go.
  function startDrag(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const bar = e.currentTarget;
    const start = bar.previousElementSibling.getBoundingClientRect();
    const end = bar.nextElementSibling.getBoundingClientRect();
    const from = horizontal ? start.left : start.top;
    const size = (horizontal ? end.right : end.bottom) - from;
    bar.setPointerCapture(e.pointerId);
    // The preview is an iframe, which would swallow the mouse while dragging over it.
    document.body.classList.add("is-resizing", horizontal ? "resizing-columns" : "resizing-rows");

    // Turns the pointer's position into the first pane's share.
    function move(ev) {
      const at = (horizontal ? ev.clientX : ev.clientY) - from;
      onChange(Math.round(clamp((at / size) * 100, min, max) * 10) / 10);
    }
    // Ends the drag and cleans up.
    function stop() {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", stop);
      bar.removeEventListener("pointercancel", stop);
      document.body.classList.remove("is-resizing", "resizing-columns", "resizing-rows");
    }
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  }

  // Arrow keys move the bar 2% at a time.
  function onKeyDown(e) {
    const back = horizontal ? "ArrowLeft" : "ArrowUp";
    const forward = horizontal ? "ArrowRight" : "ArrowDown";
    if (e.key !== back && e.key !== forward) return;
    e.preventDefault();
    onChange(clamp(value + (e.key === forward ? 2 : -2), min, max));
  }

  return (
    <div
      className={`splitter splitter-${direction}`}
      role="separator"
      aria-orientation={horizontal ? "vertical" : "horizontal"}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title="Drag to resize · double-click to reset"
      onPointerDown={startDrag}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
    />
  );
}
