import {
  Compass,
  Hash,
  Paperclip,
  Plus,
  Send,
  Smile,
  Volume2,
  X,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearMessageError,
  clearMessages,
  fetchMessages,
  sendMessage,
} from "../../features/messageSlice";
import ChatHeader from "../chat/ChatHeader";
import Message from "../chat/Message";
import useChannelSocket from "../../hooks/useChannelSocket";
import useChannelEvent from "../../hooks/useChannelEvent";
import useMessageSocket from "../../hooks/useMessageSocket";

const QUICK_EMOJIS = ["👍", "❤️", "🔥", "🎉", "😂", "👀", "🚀", "✨"];

const formatDayLabel = (iso) => {
  if (!iso) return "Today";
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function ChatArea({
  onOpenChannels,
  onToggleMembers,
  onOpenSearch,
  onCreateServer,
  onJoinServer,
}) {
  const dispatch = useDispatch();
  const [content, setContent] = useState("");
  const [files, setFiles] = useState([]);
  const [sending, setSending] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState("");

  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const currentUser = useSelector((state) => state.auth.user);
  const { servers, selectedServer, loading: serversLoading } = useSelector(
    (state) => state.servers,
  );
  const selectedChannel = useSelector(
    (state) => state.channels.selectedChannel,
  );
  const {
    messages,
    loading: messagesLoading,
    error: messageError,
  } = useSelector((state) => state.messages);

  const channelId = selectedChannel?._id || selectedChannel?.id;
  const serverOwnerId =
    selectedServer?.owner?._id || selectedServer?.owner || null;
  const currentUserId = currentUser?._id || currentUser?.id;

  useChannelSocket(channelId);
  useChannelEvent();
  useMessageSocket();

  const channelName = selectedChannel?.name?.replace(/^#/, "") || "general";
  const channelType = selectedChannel?.type || "text";

  useEffect(() => {
    if (channelId) {
      dispatch(fetchMessages(channelId));
    } else {
      dispatch(clearMessages());
    }
  }, [dispatch, channelId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, channelId]);

  const handleFilePick = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      setFiles((prev) => [...prev, ...picked].slice(0, 5));
    }
    e.target.value = "";
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submitMessage = async (e) => {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!channelId || (!cleanContent && files.length === 0) || sending) return;

    const formData = new FormData();
    if (cleanContent) formData.append("content", cleanContent);
    files.forEach((file) => formData.append("attachments", file));

    setSending(true);
    dispatch(clearMessageError());
    try {
      await dispatch(sendMessage({ channelId, formData })).unwrap();
      setContent("");
      setFiles([]);
      setShowEmojis(false);
    } catch {
      // Error is stored in Redux message slice
    } finally {
      setSending(false);
    }
  };

  const handleReply = (authorName) => {
    setContent((prev) => `@${authorName} ${prev}`);
    textInputRef.current?.focus();
  };

  const viewMessages = messages.map((message) => {
    const author = message.author_id || message.author_details || {};
    const authorId = author._id || author.id || message.author_id;
    const isSelf =
      Boolean(currentUserId) &&
      Boolean(authorId) &&
      String(authorId) === String(currentUserId);

    const name =
      author.fullname ||
      author.username ||
      (isSelf ? currentUser?.fullname || currentUser?.username : "") ||
      message.author ||
      "Member";

    const avatarUrl =
      author.profile_pic || (isSelf ? currentUser?.profile_pic : "") || "";

    return {
      ...message,
      id: message._id || message.id,
      authorId,
      author: name,
      avatarUrl,
      initials: name.slice(0, 2).toUpperCase(),
      roleBadge:
        serverOwnerId && authorId && String(serverOwnerId) === String(authorId)
          ? "OWNER"
          : null,
      createdAt: message.createdAt,
      time: message.createdAt
        ? new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })
        : "",
      text: message.content || message.text || "",
      attachments: message.attachments || [],
    };
  });

  if (!serversLoading && servers.length === 0) {
    return (
      <main className="chat-area">
        <ChatHeader
          channelName="welcome"
          onOpenChannels={onOpenChannels}
          onToggleMembers={onToggleMembers}
          onOpenSearch={onOpenSearch}
        />
        <div className="empty-workspace">
          <div className="empty-workspace-card">
            <span className="intro-kicker">WORKSPACE</span>
            <h2>Start your first server</h2>
            <p>
              Create a dedicated workspace for your team or join an existing
              community using an invite code.
            </p>
            <div className="empty-workspace-actions">
              <button
                type="button"
                className="primary-button"
                onClick={onCreateServer}
              >
                <Plus size={16} /> Create a server
              </button>
              <button
                type="button"
                className="cancel-button outline-button"
                onClick={onJoinServer}
              >
                <Compass size={16} /> Join with invite
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="chat-area">
      <ChatHeader
        channelName={channelName}
        channelType={channelType}
        onOpenChannels={onOpenChannels}
        onToggleMembers={onToggleMembers}
        onOpenSearch={onOpenSearch}
      />
      <div className="message-scroll">
        <div className="channel-intro">
          <div className="intro-icon">
            {channelType === "voice" ? (
              <Volume2 size={24} />
            ) : (
              <Hash size={24} />
            )}
          </div>
          <span className="intro-kicker">
            {channelType === "voice" ? "VOICE CHANNEL" : "CHANNEL START"}
          </span>
          <h2>
            Welcome to <em>#{channelName}</em>
          </h2>
          <p>
            This is the start of the #{channelName} channel in{" "}
            {selectedServer?.name || "this server"}.
          </p>
        </div>

        {messagesLoading && (
          <div className="messages-status">Loading messages...</div>
        )}

        {!messagesLoading && viewMessages.length === 0 && channelId && (
          <div className="messages-status">
            No messages yet. Say hello to start the conversation.
          </div>
        )}

        {viewMessages.map((message, index) => {
          const prev = viewMessages[index - 1];
          const dayKey = message.createdAt
            ? new Date(message.createdAt).toDateString()
            : "Today";
          const prevDayKey = prev?.createdAt
            ? new Date(prev.createdAt).toDateString()
            : prev
              ? "Today"
              : null;
          const showDateDivider = !prev || dayKey !== prevDayKey;

          const sameAuthor =
            prev &&
            prev.authorId &&
            message.authorId &&
            String(prev.authorId) === String(message.authorId);
          const withinFiveMin =
            prev?.createdAt &&
            message.createdAt &&
            new Date(message.createdAt) - new Date(prev.createdAt) < 5 * 60 * 1000;
          const isCompact = !showDateDivider && sameAuthor && withinFiveMin;

          return (
            <Fragment key={message.id}>
              {showDateDivider && (
                <div className="conversation-date">
                  <span>{formatDayLabel(message.createdAt)}</span>
                </div>
              )}
              <Message
                message={message}
                channelId={channelId}
                compact={Boolean(isCompact)}
                isOwner={
                  Boolean(currentUserId) &&
                  String(message.authorId) === String(currentUserId)
                }
                onReply={handleReply}
                onPreviewImage={setLightboxUrl}
              />
            </Fragment>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="composer-wrap">
        {messageError && (
          <div className="composer-error">
            <span>{messageError}</span>
            <button
              type="button"
              onClick={() => dispatch(clearMessageError())}
              aria-label="Dismiss error"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {files.length > 0 && (
          <div className="attachment-preview-bar">
            {files.map((file, index) => (
              <span className="attachment-chip" key={`${file.name}-${index}`}>
                <Paperclip size={12} />
                <span>{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  aria-label="Remove attachment"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {showEmojis && (
          <div className="emoji-popover">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  setContent((prev) => `${prev}${emoji}`);
                  textInputRef.current?.focus();
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <form className="composer" onSubmit={submitMessage} noValidate>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={handleFilePick}
          />
          <button
            type="button"
            title="Attach files"
            disabled={!channelId || sending}
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={17} />
          </button>

          <input
            ref={textInputRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              channelId
                ? `Message #${channelName}`
                : "Select a channel to start messaging"
            }
            aria-label={`Message #${channelName}`}
            disabled={!channelId || sending}
          />

          <button
            type="button"
            title="Add emoji"
            disabled={!channelId || sending}
            onClick={() => setShowEmojis((prev) => !prev)}
          >
            <Smile size={17} />
          </button>
          <button
            type="submit"
            className="send-button"
            title="Send message"
            disabled={
              !channelId || sending || (!content.trim() && files.length === 0)
            }
          >
            <Send size={15} />
          </button>
        </form>
      </div>

      {lightboxUrl && (
        <div className="modal-backdrop lightbox-backdrop" onClick={() => setLightboxUrl("")}>
          <div className="lightbox-frame" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setLightboxUrl("")}
              title="Close preview"
            >
              <X size={18} />
            </button>
            <img src={lightboxUrl} alt="Full preview" />
          </div>
        </div>
      )}
    </main>
  );
}

export default ChatArea;
