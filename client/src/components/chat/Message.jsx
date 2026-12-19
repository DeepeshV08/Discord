import {
  Check,
  Download,
  FileText,
  Pencil,
  Reply,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import {
  deleteMessageAsync,
  editMessageAsync,
} from "../../features/messageSlice";
import Avatar from "../ui/Avatar";

function Message({
  message,
  channelId,
  isOwner,
  compact = false,
  onReply,
  onPreviewImage,
}) {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.text || "");
  const [busy, setBusy] = useState(false);

  const saveEdit = async (e) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || clean === message.text) {
      setIsEditing(false);
      return;
    }
    setBusy(true);
    try {
      await dispatch(
        editMessageAsync({ channelId, messageId: message.id, content: clean }),
      ).unwrap();
      setIsEditing(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await dispatch(
        deleteMessageAsync({ channelId, messageId: message.id }),
      ).unwrap();
    } finally {
      setBusy(false);
    }
  };

  const attachments = Array.isArray(message.attachments)
    ? message.attachments
    : [];

  return (
    <article className={`message-row ${compact ? "is-compact" : ""}`}>
      {compact ? (
        <time className="compact-time">{message.time}</time>
      ) : (
        <Avatar
          src={message.avatarUrl}
          initials={message.initials}
          alt={message.author}
          size="md"
        />
      )}

      <div className="message-body">
        {!compact && (
          <div className="message-meta">
            <strong>{message.author}</strong>
            {message.roleBadge && (
              <span className="role-chip">{message.roleBadge}</span>
            )}
            <time>{message.time}</time>
          </div>
        )}

        {isEditing ? (
          <form className="message-edit-form" onSubmit={saveEdit}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={busy}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setDraft(message.text || "");
                  setIsEditing(false);
                }
              }}
            />
            <button type="submit" disabled={busy} title="Save">
              <Check size={14} />
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(message.text || "");
                setIsEditing(false);
              }}
              title="Cancel"
            >
              <X size={14} />
            </button>
          </form>
        ) : (
          message.text && <p>{message.text}</p>
        )}

        {attachments.length > 0 && (
          <div className="message-attachments">
            {attachments.map((att, idx) => {
              const key = att._id || att.url || idx;
              if (att.type === "image") {
                return (
                  <button
                    key={key}
                    type="button"
                    className="attachment-image-link"
                    onClick={() => onPreviewImage?.(att.url)}
                    title="Preview image"
                  >
                    <img
                      src={att.url}
                      alt={att.name || "Attachment"}
                      className="attachment-image"
                    />
                  </button>
                );
              }
              if (att.type === "video") {
                return (
                  <video
                    key={key}
                    src={att.url}
                    controls
                    className="attachment-video"
                  />
                );
              }
              return (
                <a
                  key={key}
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  className="project-card"
                >
                  <div className="project-thumb">
                    <FileText size={16} />
                    <span>FILE</span>
                  </div>
                  <div>
                    <strong>{att.name || "Attachment"}</strong>
                    <span>Open file</span>
                  </div>
                  <Download size={15} />
                </a>
              );
            })}
          </div>
        )}
      </div>

      <div className="message-actions">
        {onReply && (
          <button
            type="button"
            title="Reply"
            onClick={() => onReply(message.author)}
          >
            <Reply size={14} />
          </button>
        )}
        {isOwner && !isEditing && (
          <button
            type="button"
            title="Edit message"
            onClick={() => {
              setDraft(message.text || "");
              setIsEditing(true);
            }}
          >
            <Pencil size={13} />
          </button>
        )}
        {isOwner && (
          <button
            type="button"
            title="Delete message"
            disabled={busy}
            onClick={handleDelete}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
    </article>
  );
}

export default Message;
