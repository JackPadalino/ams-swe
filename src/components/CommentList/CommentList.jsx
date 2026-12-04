import { useState } from "react";
import Button from "../Button/Button";
import "./CommentList.css";

function when(timestamp) {
  const date = timestamp?.toDate?.();
  return date ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "just now";
}

// The teacher's comments on a student's lesson, shown below the work.
// onAdd(text): pass it to let this person write a comment (the teacher).
export default function CommentList({ comments, onAdd, emptyText }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await onAdd(text.trim());
      setText("");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="comment-list">
      {comments.length === 0 && emptyText && <p className="muted comment-empty">{emptyText}</p>}
      {comments.map((c) => (
        <div key={c.id} className="comment">
          <div className="comment-meta"><strong>{c.authorName}</strong> · {when(c.createdAt)}</div>
          <p>{c.text}</p>
        </div>
      ))}
      {onAdd && (
        <form className="comment-form" onSubmit={send}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Leave a comment for this student…" rows={3} />
          <Button type="submit" variant="primary" disabled={sending || !text.trim()}>{sending ? "Sending…" : "Send comment"}</Button>
        </form>
      )}
    </div>
  );
}
