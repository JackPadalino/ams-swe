// Preview.jsx: the live preview of a student's page, in a fake browser window.
//
// Exports:
//   Preview (default)  props: html, openUrl, title, delay. Ref: render()

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import Button from "../Button/Button";
import "./Preview.css";

// Live preview of the student's page in a fake browser window.
// openUrl: where "Open in new tab" goes (a page showing the same work full-size).
// Ref method: render() redraws right away and resolves with the page's
// Document once it has loaded (used when checking work).
const Preview = forwardRef(function Preview({ html, openUrl, title = "my-page.html", delay = 300 }, ref) {
  const frameRef = useRef(null);
  const latestHtml = useRef(html);
  latestHtml.current = html;

  // Shows the latest HTML now, and resolves with the page's Document once it
  // (and its pictures) have loaded. Used when checking work.
  function render() {
    return new Promise((resolve) => {
      const frame = frameRef.current;
      frame.onload = () => {
        frame.onload = null;
        // Give images a moment to finish loading so sizes are right.
        setTimeout(() => resolve(frame.contentDocument), 120);
      };
      frame.srcdoc = latestHtml.current;
    });
  }

  useEffect(() => {
    const timer = setTimeout(render, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, delay]);

  useImperativeHandle(ref, () => ({ render }));

  return (
    <div className="preview">
      <div className="preview-bar">
        <span className="preview-lights"><i /><i /><i /></span>
        <span className="preview-address">{title}</span>
        {openUrl && (
          <Button size="small" to={openUrl} target="_blank" rel="noopener">
            Open in new tab ↗
          </Button>
        )}
      </div>
      <iframe ref={frameRef} title="Preview of your page" className="preview-frame" />
    </div>
  );
});

export default Preview;
