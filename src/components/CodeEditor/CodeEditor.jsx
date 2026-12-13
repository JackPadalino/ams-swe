// CodeEditor.jsx: the code editor (CodeMirror 6) used in lessons, quizzes, the sandbox and teacher views.
//
// No autocomplete and no auto-closing tags, so students type every tag
// themselves. Pasting from outside the app can be blocked.
//
// Exports:
//   CodeEditor (default)  see the comment above it for props
// Variables:
//   highlightStyle, editorTheme                   the Modern look (dark)
//   ninetiesHighlightStyle, ninetiesTheme         the Retro look (dark, like a DOS-era editor)
//   looks                                         { themeId: those extensions }
//   setErrorLine, errorLineField                  highlight the line with an HTML mistake

import { useEffect, useRef } from "react";
import { Compartment, EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, drawSelection, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentLess, indentMore } from "@codemirror/commands";
import { HighlightStyle, bracketMatching, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { tags as t } from "@lezer/highlight";
import { useTheme } from "../../context/ThemeContext";
import { isFromApp } from "../../lib/appClipboard";
import "./CodeEditor.css";

// Like AMS Python's editor: no autocomplete and no auto-closing tags, so
// students type every tag themselves.

// Blocks pasting or dropping text from outside the app. Text copied inside
// the app (lessons, hints, the student's own code) is still allowed.
function outsidePasteBlocker(onBlocked) {
  // Lets the editor handle text copied inside the app; blocks anything else.
  const guard = (text, event) => {
    if (isFromApp(text)) return false; // let the editor handle it normally
    event.preventDefault();
    onBlocked();
    return true;
  };
  return EditorView.domEventHandlers({
    paste: (event) => guard(event.clipboardData?.getData("text/plain"), event),
    drop: (event) => guard(event.dataTransfer?.getData("text/plain"), event),
  });
}

// Tab key with nothing selected: insert one indent (two spaces), not a tab character.
function insertIndent(view) {
  view.dispatch(view.state.update(view.state.replaceSelection(view.state.facet(indentUnit)), { scrollIntoView: true, userEvent: "input" }));
  return true;
}

// Highlights the line with an HTML mistake. Cleared as soon as the student types.
const setErrorLine = StateEffect.define();
const errorLineDecoration = Decoration.line({ class: "cm-error-line" });
const errorLineField = StateField.define({
  create: () => Decoration.none,
  update(decorations, tr) {
    if (tr.docChanged) decorations = Decoration.none;
    for (const effect of tr.effects) {
      if (!effect.is(setErrorLine)) continue;
      const line = effect.value;
      decorations = line && line <= tr.state.doc.lines ? Decoration.set([errorLineDecoration.range(tr.state.doc.line(line).from)]) : Decoration.none;
    }
    return decorations;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const highlightStyle = HighlightStyle.define([
  { tag: [t.tagName, t.angleBracket], color: "#ff8fc6" },
  { tag: t.attributeName, color: "#ffd23f" },
  { tag: [t.attributeValue, t.string], color: "#8ef0c2" },
  { tag: t.comment, color: "#8c86a8", fontStyle: "italic" },
  { tag: [t.propertyName], color: "#9fc0ff" },
  { tag: [t.number, t.color, t.unit], color: "#ffb38a" },
  { tag: t.documentMeta, color: "#8c86a8" },
  { tag: t.invalid, color: "#ff6b5f" },
]);

const editorTheme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "14px", backgroundColor: "#221c3d", color: "#f3efff" },
    ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "1.6", fontVariantLigatures: "none" },
    ".cm-content": { padding: "12px 0", caretColor: "#ffd23f" },
    ".cm-gutters": { backgroundColor: "#221c3d", color: "#6c6688", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 14px" },
    ".cm-activeLine": { backgroundColor: "rgba(255,255,255,0.05)" },
    ".cm-error-line": { backgroundColor: "rgba(229,53,43,0.35)" },
    ".cm-activeLineGutter": { backgroundColor: "rgba(255,255,255,0.05)", color: "#cfc9e6" },
    ".cm-cursor": { borderLeftColor: "#ffd23f", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "rgba(91,61,245,0.55)" },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "rgba(255,210,63,0.25)", outline: "none" },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true },
);

// The Retro theme's editor: dark, like a DOS-era editor. A black page,
// Courier New, and the old 16-color palette: cyan tags, yellow attributes,
// bright green values, gray comments.
const ninetiesHighlightStyle = HighlightStyle.define([
  { tag: [t.tagName, t.angleBracket], color: "#55ffff", fontWeight: "bold" },
  { tag: t.attributeName, color: "#ffff55" },
  { tag: [t.attributeValue, t.string], color: "#55ff55" },
  { tag: t.comment, color: "#808080", fontStyle: "italic" },
  { tag: [t.propertyName], color: "#ff55ff" },
  { tag: [t.number, t.color, t.unit], color: "#ff5555" },
  { tag: t.documentMeta, color: "#808080" },
  { tag: t.invalid, color: "#ff5555", textDecoration: "underline wavy" },
]);

const ninetiesTheme = EditorView.theme(
  {
    "&": { height: "100%", fontSize: "14px", backgroundColor: "#000000", color: "#c0c0c0" },
    ".cm-scroller": { fontFamily: '"Courier New", Courier, monospace', lineHeight: "1.5", fontVariantLigatures: "none" },
    ".cm-content": { padding: "8px 0", caretColor: "#ffff55" },
    ".cm-gutters": { backgroundColor: "#202020", color: "#808080", borderRight: "2px solid #404040" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 8px 0 10px" },
    ".cm-activeLine": { backgroundColor: "#101040" },
    ".cm-error-line": { backgroundColor: "rgba(255,0,0,0.35)" },
    ".cm-activeLineGutter": { backgroundColor: "#303030", color: "#ffffff" },
    ".cm-cursor": { borderLeftColor: "#ffff55", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#0000aa" },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "#555500", outline: "1px solid #ffff55" },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true },
);

// The editor's colors for each app theme (see context/ThemeContext.jsx).
const looks = {
  modern: [editorTheme, syntaxHighlighting(highlightStyle)],
  geocities: [ninetiesTheme, syntaxHighlighting(ninetiesHighlightStyle)],
};

// docKey: change it to load a different file (resets undo history).
// blockPaste: stop pasting from outside the app (on for students).
// readOnly: show code that can't be edited (the teacher viewing a student's work).
// error: { line } of an HTML mistake to highlight, or null. Each new error
// object highlights again, even on the same line.
// onCursor({ line, column }): where the cursor is, for a status bar.
export default function CodeEditor({ docKey, value, onChange, blockPaste = false, onPasteBlocked, error = null, readOnly = false, onCursor }) {
  const hostRef = useRef(null);
  const viewRef = useRef(null);
  // Keep the latest callbacks without rebuilding the editor.
  const callbacks = useRef({});
  callbacks.current = { onChange, onPasteBlocked, onCursor };
  // The app theme's colors can change without rebuilding the editor (which
  // would lose undo history and the cursor).
  const { theme } = useTheme();
  const look = useRef(new Compartment());
  const themeNow = useRef(theme);
  themeNow.current = theme;

  useEffect(() => {
    const state = EditorState.create({
      doc: value ?? "",
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        history(),
        drawSelection(),
        highlightActiveLine(),
        bracketMatching(),
        indentOnInput(),
        // .css files (in the sandbox) get CSS colors; everything else is HTML.
        docKey?.endsWith(".css") ? css() : html({ autoCloseTags: false }),
        look.current.of(looks[themeNow.current] ?? looks.modern),
        indentUnit.of("  "),
        EditorState.tabSize.of(2),
        // Tab types two spaces (what lessons teach), or indents the selected lines.
        Prec.highest(keymap.of([{ key: "Tab", run: (view) => (view.state.selection.ranges.some((r) => !r.empty) ? indentMore(view) : insertIndent(view)), shift: indentLess }])),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        blockPaste ? outsidePasteBlocker(() => callbacks.current.onPasteBlocked?.()) : [],
        errorLineField,
        readOnly ? [EditorState.readOnly.of(true), EditorView.editable.of(false)] : [],
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ spellcheck: "false", autocorrect: "off", autocapitalize: "off" }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) callbacks.current.onChange?.(update.state.doc.toString());
          if (update.docChanged || update.selectionSet) {
            const head = update.state.selection.main.head;
            const line = update.state.doc.lineAt(head);
            callbacks.current.onCursor?.({ line: line.number, column: head - line.from + 1 });
          }
        }),
      ],
    });
    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => view.destroy();
    // Rebuilt only when a different file is opened; typing flows out through onChange.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docKey, blockPaste, readOnly]);

  useEffect(() => {
    viewRef.current?.dispatch({ effects: look.current.reconfigure(looks[theme] ?? looks.modern) });
  }, [theme]);

  useEffect(() => {
    const view = viewRef.current;
    const line = error?.line ?? null;
    if (!view) return;
    view.dispatch({ effects: setErrorLine.of(line) });
    if (line && line <= view.state.doc.lines) {
      view.dispatch({ effects: EditorView.scrollIntoView(view.state.doc.line(line).from, { y: "center" }) });
    }
  }, [error]);

  return <div className="code-editor" ref={hostRef} />;
}
