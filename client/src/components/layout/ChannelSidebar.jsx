import {
  Bell,
  Check,
  Copy,
  FileText,
  Headphones,
  Hash,
  LogOut as LeaveIcon,
  Mic,
  MicOff,
  Settings,
  Smile,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectChannel } from "../../features/channelSlice";
import {
  deleteServerAsync,
  leaveServerAsync,
} from "../../features/serverSlice";
import { createInvite } from "../../services/server.service";
import ChannelCategory from "../channel/ChannelCategory";
import CreateModal from "../creation/CreateModal";
import NitroButton from "../payment/NitroButton";
import Avatar from "../ui/Avatar";

const iconMap = {
  general: Hash,
  announcements: Bell,
  development: Sparkles,
  resources: FileText,
  random: Smile,
};

function ChannelSidebar({
  onOpenProfile,
  onOpenSettings,
  onSelectChannelDone,
  onClose,
}) {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.auth.user);
  const selectedServer = useSelector((state) => state.servers.selectedServer);
  const { channels, selectedChannel } = useSelector((state) => state.channels);

  const [createType, setCreateType] = useState(null);
  const [inviteStatus, setInviteStatus] = useState("");
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);

  const textChannels = channels.filter(
    (channel) => (channel.type || "text") === "text",
  );
  const voiceChannels = channels.filter((channel) => channel.type === "voice");
  const selectedChannelId = selectedChannel?._id || selectedChannel?.id;
  const serverId = selectedServer?._id || selectedServer?.id;
  const isServerOwner =
    selectedServer &&
    currentUser &&
    String(selectedServer.owner?._id || selectedServer.owner) ===
      String(currentUser._id || currentUser.id);

  const displayName =
    currentUser?.fullname || currentUser?.username || "Member";
  const handle = currentUser?.username || "member";
  const initials = displayName.slice(0, 2).toUpperCase();

  const copyInviteCode = async () => {
    if (!serverId) return;
    try {
      const { inviteCode } = await createInvite(serverId);
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteCode);
        setInviteStatus(`Invite copied: ${inviteCode}`);
      } else {
        setInviteStatus(`Invite code: ${inviteCode}`);
      }
      setTimeout(() => setInviteStatus(""), 3200);
    } catch {
      setInviteStatus("Unable to fetch invite");
      setTimeout(() => setInviteStatus(""), 2500);
    }
  };

  const handleLeaveOrDeleteServer = async () => {
    if (!serverId) return;
    if (isServerOwner) {
      await dispatch(deleteServerAsync(serverId));
    } else {
      await dispatch(leaveServerAsync(serverId));
    }
  };

  return (
    <aside className="channel-sidebar">
      <header className="server-header">
        <div className="server-title-block">
          <strong>{selectedServer?.name || "Vynq"}</strong>
          <span>{selectedServer?.description || "Workspace"}</span>
        </div>
        <div className="server-header-actions">
          <button
            type="button"
            className="icon-button"
            title={inviteStatus || "Copy invite code"}
            onClick={copyInviteCode}
            disabled={!serverId}
          >
            {inviteStatus.startsWith("Invite copied") ? (
              <Check size={15} />
            ) : (
              <Copy size={15} />
            )}
          </button>
          {onClose && (
            <button
              type="button"
              className="icon-button close-mobile"
              title="Close menu"
              onClick={onClose}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      {inviteStatus && <div className="invite-banner">{inviteStatus}</div>}

      <div className="channel-scroll">
        <ChannelCategory
          title="TEXT CHANNELS"
          onAdd={() => serverId && setCreateType("text")}
        >
          {textChannels.map((channel) => {
            const name = channel.name.replace(/^#/, "");
            const Icon = iconMap[name] || Hash;
            const id = channel._id || channel.id;
            return (
              <button
                type="button"
                onClick={() => {
                  dispatch(selectChannel(id));
                  onSelectChannelDone?.();
                }}
                className={`channel-item ${selectedChannelId === id ? "selected" : ""}`}
                key={id}
              >
                <Icon size={15} />
                <span>{name}</span>
              </button>
            );
          })}
        </ChannelCategory>

        <ChannelCategory
          title="VOICE CHANNELS"
          onAdd={() => serverId && setCreateType("voice")}
        >
          {voiceChannels.map((channel) => {
            const id = channel._id || channel.id;
            return (
              <button
                type="button"
                onClick={() => {
                  dispatch(selectChannel(id));
                  onSelectChannelDone?.();
                }}
                className={`channel-item ${selectedChannelId === id ? "selected" : ""}`}
                key={id}
              >
                <Volume2 size={15} />
                <span>{channel.name}</span>
                <Users size={12} className="channel-meta" />
              </button>
            );
          })}
        </ChannelCategory>

        <div className="quick-links">
          <span className="category-label">SERVER & PLAN</span>
          <NitroButton />
          {serverId && (
            <button
              type="button"
              className="channel-item danger-item"
              onClick={handleLeaveOrDeleteServer}
            >
              {isServerOwner ? <Trash2 size={15} /> : <LeaveIcon size={15} />}
              <span>{isServerOwner ? "Delete server" : "Leave server"}</span>
            </button>
          )}
        </div>
      </div>

      <footer className="profile-bar">
        <button
          type="button"
          className="profile-summary"
          onClick={onOpenProfile}
          title="View profile"
        >
          <Avatar
            src={currentUser?.profile_pic}
            initials={initials}
            alt={displayName}
            size="sm"
            online
          />
          <span>
            <strong>{displayName}</strong>
            <small>@{handle}</small>
          </span>
        </button>
        <div className="profile-actions">
          <button
            type="button"
            title={muted ? "Unmute" : "Mute"}
            className={muted ? "is-active-action" : ""}
            onClick={() => setMuted((prev) => !prev)}
          >
            {muted ? <MicOff size={15} /> : <Mic size={15} />}
          </button>
          <button
            type="button"
            title={deafened ? "Undeafen" : "Deafen"}
            className={deafened ? "is-active-action" : ""}
            onClick={() => setDeafened((prev) => !prev)}
          >
            {deafened ? <VolumeX size={15} /> : <Headphones size={15} />}
          </button>
          <button type="button" title="Settings" onClick={onOpenSettings}>
            <Settings size={15} />
          </button>
        </div>
      </footer>

      {createType && serverId && (
        <CreateModal
          kind={createType}
          serverId={serverId}
          close={() => setCreateType(null)}
        />
      )}
    </aside>
  );
}

export default ChannelSidebar;
