// LessonContent.jsx: renders lesson, study guide and quiz text written in Markdown.
//
// Exports:
//   LessonContent (default)  props: markdown, images, imageText

import { useMemo } from "react";
import { Marked } from "marked";
import { useTheme } from "../../context/ThemeContext";
import { squareCornersUrl } from "../../lib/squareCorners";
import "./LessonContent.css";

// Escapes text for use inside an HTML attribute.
const escapeAttr = (text = "") => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Renders a lesson's Markdown. Lesson files are written by the teacher and
// bundled with the app, so their HTML is trusted.
//
// images: { "diagram.svg": url } for pictures in the lesson's folder.
// imageText: { "diagram.svg": svg code }, so the 90s theme can square off
// the pictures' rounded corners.
// ![What it shows](diagram.svg "A caption") becomes a figure with a caption.
// A quote that starts with 🔎 ("> 🔎 **Look it up:** …") becomes a Look it up box.
export default function LessonContent({ markdown, images = {}, imageText = {} }) {
  const { theme } = useTheme();
  const html = useMemo(() => {
    const marked = new Marked({
      renderer: {
        image({ href, title, text }) {
          const src = theme === "geocities" && imageText[href] ? squareCornersUrl(imageText[href]) : images[href] ?? href;
          const caption = title ? `<figcaption>${escapeAttr(title)}</figcaption>` : "";
          return `<figure class="lesson-figure"><img src="${escapeAttr(src)}" alt="${escapeAttr(text)}">${caption}</figure>`;
        },
        blockquote({ tokens }) {
          const body = this.parser.parse(tokens);
          const lookup = /^\s*<p>\s*🔎/.test(body);
          return `<blockquote${lookup ? ' class="lesson-lookup"' : ""}>${body}</blockquote>`;
        },
      },
    });
    return marked.parse(markdown);
  }, [markdown, images, imageText, theme]);

  return <div className="lesson-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
