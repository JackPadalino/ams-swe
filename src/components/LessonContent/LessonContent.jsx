import { useMemo } from "react";
import { Marked } from "marked";
import "./LessonContent.css";

const escapeAttr = (text = "") => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Renders a lesson's Markdown. Lesson files are written by the teacher and
// bundled with the app, so their HTML is trusted.
//
// images: { "diagram.svg": url } for pictures in the lesson's folder.
// ![What it shows](diagram.svg "A caption") becomes a figure with a caption.
export default function LessonContent({ markdown, images = {} }) {
  const html = useMemo(() => {
    const marked = new Marked({
      renderer: {
        image({ href, title, text }) {
          const src = images[href] ?? href;
          const caption = title ? `<figcaption>${escapeAttr(title)}</figcaption>` : "";
          return `<figure class="lesson-figure"><img src="${escapeAttr(src)}" alt="${escapeAttr(text)}">${caption}</figure>`;
        },
      },
    });
    return marked.parse(markdown);
  }, [markdown, images]);

  return <div className="lesson-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
