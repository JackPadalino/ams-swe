// CommentList.jsx: the teacher's comments on a student's lesson, and the box to write one.
//
// Exports:
//   CommentList (default)  props: comments, onAdd, onEdit, onDelete, myUid, emptyText

import { useState } from "react";
import Button from "../Button/Button";
import "./CommentList.css";

// A Firestore timestamp as "Dec 4, 3:12 PM" (or "just now" before it's saved).
function when(timestamp) {
  const date = timestamp?.toDate?.();
  return date ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "just now";
}

// One comment. With onSave/onDelete (the teacher's own comment) it gets
// Edit and Delete buttons, and Edit swaps the text for a box.
function Comment({ comment, onSave, onDelete }) {
  const [draft, setDraft] = useState(null); // the text being edited, or null
  const [busy, setBusy] = useState(false);

  // Saves the edited comment.
  async function save(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    setBusy(true);
    try {
      await onSave(draft.trim());
      setDraft(null);
    } finally {
      setBusy(false);
    }
  }

  // Deletes the comment after asking.
  async function remove() {
    if (!window.confirm("Delete this comment? The student won't see it anymore. This can't be undone.")) return;
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="comment">
      <div className="comment-meta">
        <span>
          <strong>{comment.authorName}</strong> · {when(comment.createdAt)}
          {comment.editedAt && " · edited"}
        </span>
        {onSave && draft === null && (
          <span className="comment-actions">
            <Button variant="ghost" size="small" onClick={() => setDraft(comment.text)} disabled={busy}>Edit</Button>
            <Button variant="ghost" size="small" onClick={remove} disabled={busy}>Delete</Button>
          </span>
        )}
      </div>
      {draft === null ? (
        <p>{comment.text}</p>
      ) : (
        <form className="comment-form" onSubmit={save}>
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} autoFocus aria-label="Edit comment" />
          <span className="comment-form-buttons">
            <Button type="submit" variant="primary" size="small" disabled={busy || !draft.trim()}>{busy ? "Saving…" : "Save"}</Button>
            <Button size="small" onClick={() => setDraft(null)} disabled={busy}>Cancel</Button>
          </span>
        </form>
      )}
    </div>
  );
}

// The teacher's comments on a student's lesson, shown below the work.
// onAdd(text): pass it to let this person write a comment (the teacher).
// onEdit(id, text) / onDelete(id): let them change or remove comments they
// wrote themselves (authorId === myUid).
export default function CommentList({ comments, onAdd, onEdit, onDelete, myUid, emptyText }) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  // Posts a new comment and clears the box.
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
      {comments.map((c) => {
        const mine = myUid && c.authorId === myUid;
        return (
          <Comment
            key={c.id}
            comment={c}
            onSave={mine && onEdit ? (newText) => onEdit(c.id, newText) : null}
            onDelete={mine && onDelete ? () => onDelete(c.id) : null}
          />
        );
      })}
      {onAdd && (
        <form className="comment-form" onSubmit={send}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Leave a comment for this student…" rows={3} />
          <Button type="submit" variant="primary" disabled={sending || !text.trim()}>{sending ? "Sending…" : "Send comment"}</Button>
        </form>
      )}
    </div>
  );
}
