import {
  Hash,
  LogOut,
  Menu,
  PanelRight,
  Search,
  Volume2,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logoutUserAsync } from "../../features/authSlice";

function ChatHeader({
  channelName = "general",
  channelType = "text",
  onOpenChannels,
  onToggleMembers,
  onOpenSearch,
}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const selectedServer = useSelector((state) => state.servers.selectedServer);
  const memberCount = useSelector((state) => state.servers.members.length);

  const handleLogout = async () => {
    try {
      await dispatch(logoutUserAsync()).unwrap();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="chat-header">
      <button
        type="button"
        className="mobile-menu icon-button"
        title="Open channels"
        onClick={onOpenChannels}
      >
        <Menu size={20} />
      </button>
      <div className="channel-heading">
        {channelType === "voice" ? <Volume2 size={20} /> : <Hash size={20} />}
        <div>
          <h1>{channelName}</h1>
          <p>
            {selectedServer
              ? `${selectedServer.name} · ${memberCount} ${memberCount === 1 ? "member" : "members"}`
              : "No server selected"}
          </p>
        </div>
      </div>
      <div className="chat-tools">
        <button
          type="button"
          className="header-search"
          onClick={onOpenSearch}
          title="Search (Ctrl+K)"
        >
          <Search size={16} />
          <span>Search</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button
          type="button"
          className="icon-button member-toggle"
          title="Toggle members"
          onClick={onToggleMembers}
        >
          <PanelRight size={18} />
        </button>
        <button
          type="button"
          className="icon-button"
          title="Log out"
          aria-label="Log out"
          onClick={handleLogout}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default ChatHeader;
