import { ChevronRight, Hash, MessageSquare, Search, X } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectChannel } from "../../features/channelSlice";
import Avatar from "../ui/Avatar";

function SearchModal({ close, onSelectMember }) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const channels = useSelector((state) => state.channels.channels);
  const members = useSelector((state) => state.servers.members);
  const messages = useSelector((state) => state.messages.messages);

  const q = query.trim().toLowerCase();

  const matchingChannels = channels
    .filter((c) => !q || c.name?.toLowerCase().includes(q))
    .slice(0, 5);

  const matchingMembers = members
    .map((m) => {
      const u = m.user || m;
      return {
        ...u,
        id: u._id || u.id || m._id,
        name: u.fullname || u.username || "Member",
        role: m.roles?.[0]?.name || "Member",
        initials: (u.username || u.fullname || "M").slice(0, 2).toUpperCase(),
      };
    })
    .filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.username?.toLowerCase().includes(q),
    )
    .slice(0, 4);

  const matchingMessages = q
    ? messages
        .filter((msg) => msg.content?.toLowerCase().includes(q))
        .slice(0, 4)
    : [];

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="search-modal" onClick={(event) => event.stopPropagation()}>
        <div className="search-modal-head">
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels, members, or messages..."
          />
          <button type="button" onClick={close} title="Close">
            <X size={18} />
          </button>
        </div>

        <div className="search-results">
          {matchingChannels.length > 0 && (
            <>
              <p>CHANNELS</p>
              {matchingChannels.map((channel) => {
                const id = channel._id || channel.id;
                return (
                  <button
                    type="button"
                    key={id}
                    onClick={() => {
                      dispatch(selectChannel(id));
                      close();
                    }}
                  >
                    <Hash size={16} />
                    <span>
                      <strong>{channel.name.replace(/^#/, "")}</strong>
                      <small>{channel.type || "text"} channel</small>
                    </span>
                    <ChevronRight size={15} />
                  </button>
                );
              })}
            </>
          )}

          {matchingMembers.length > 0 && (
            <>
              <p>MEMBERS</p>
              {matchingMembers.map((member) => (
                <button
                  type="button"
                  key={member.id || member.name}
                  onClick={() => {
                    close();
                    onSelectMember?.(member);
                  }}
                >
                  <Avatar
                    src={member.profile_pic}
                    initials={member.initials}
                    alt={member.name}
                    size="sm"
                  />
                  <span>
                    <strong>{member.name}</strong>
                    <small>{member.role}</small>
                  </span>
                  <ChevronRight size={15} />
                </button>
              ))}
            </>
          )}

          {matchingMessages.length > 0 && (
            <>
              <p>MESSAGES IN CHANNEL</p>
              {matchingMessages.map((msg) => (
                <button type="button" key={msg._id || msg.id} onClick={close}>
                  <MessageSquare size={15} />
                  <span>
                    <strong>
                      {msg.author_id?.fullname ||
                        msg.author_id?.username ||
                        "Member"}
                    </strong>
                    <small>{msg.content}</small>
                  </span>
                </button>
              ))}
            </>
          )}

          {matchingChannels.length === 0 &&
            matchingMembers.length === 0 &&
            matchingMessages.length === 0 && (
              <div className="search-empty">No matching results found.</div>
            )}
        </div>
      </div>
    </div>
  );
}

export default SearchModal;
