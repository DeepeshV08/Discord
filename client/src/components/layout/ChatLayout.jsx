import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchChannels } from "../../features/channelSlice";
import { fetchServerMembers } from "../../features/serverSlice";
import CreateModal from "../creation/CreateModal";
import JoinServerModal from "../creation/JoinServerModal";
import MemberSidebar from "../member/MemberSidebar";
import ProfileCard from "../profile/ProfileCard";
import SearchModal from "../search/SearchModal";
import SettingsModal from "../settings/SettingsModal";
import ChannelSidebar from "./ChannelSidebar";
import ChatArea from "./ChatArea";
import ServerRail from "./ServerRail";

function ChatLayout() {
  const dispatch = useDispatch();
  const selectedServer = useSelector((state) => state.servers.selectedServer);
  const currentUser = useSelector((state) => state.auth.user);

  const [showCreateServer, setShowCreateServer] = useState(false);
  const [showJoinServer, setShowJoinServer] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [profileUser, setProfileUser] = useState(null);
  const [channelsOpen, setChannelsOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(true);
  const [mobileMembersOpen, setMobileMembersOpen] = useState(false);

  useEffect(() => {
    const serverId = selectedServer?._id || selectedServer?.id;
    if (serverId) {
      dispatch(fetchChannels(serverId));
      dispatch(fetchServerMembers(serverId));
    }
  }, [dispatch, selectedServer]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      } else if (e.key === "Escape") {
        setChannelsOpen(false);
        setMobileMembersOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleToggleMembers = () => {
    if (window.innerWidth <= 1120) {
      setMobileMembersOpen((prev) => !prev);
    } else {
      setMembersOpen((prev) => !prev);
    }
  };

  return (
    <div className="app-shell">
      <ServerRail
        onCreateServer={() => setShowCreateServer(true)}
        onJoinServer={() => setShowJoinServer(true)}
        onOpenProfile={() => setProfileUser(currentUser)}
      />

      <div className="desktop-channel">
        <ChannelSidebar
          onOpenProfile={() => setProfileUser(currentUser)}
          onOpenSettings={() => setShowSettings(true)}
        />
      </div>

      <div
        className={`drawer-layer ${channelsOpen || mobileMembersOpen ? "is-open" : ""}`}
        onClick={() => {
          setChannelsOpen(false);
          setMobileMembersOpen(false);
        }}
      />

      <div className={`channel-drawer ${channelsOpen ? "is-open" : ""}`}>
        <ServerRail
          onCreateServer={() => {
            setChannelsOpen(false);
            setShowCreateServer(true);
          }}
          onJoinServer={() => {
            setChannelsOpen(false);
            setShowJoinServer(true);
          }}
          onOpenProfile={() => {
            setChannelsOpen(false);
            setProfileUser(currentUser);
          }}
        />
        <ChannelSidebar
          onOpenProfile={() => {
            setChannelsOpen(false);
            setProfileUser(currentUser);
          }}
          onOpenSettings={() => {
            setChannelsOpen(false);
            setShowSettings(true);
          }}
          onSelectChannelDone={() => setChannelsOpen(false)}
          onClose={() => setChannelsOpen(false)}
        />
      </div>

      <ChatArea
        onOpenChannels={() => setChannelsOpen(true)}
        onToggleMembers={handleToggleMembers}
        onOpenSearch={() => setShowSearch(true)}
        onCreateServer={() => setShowCreateServer(true)}
        onJoinServer={() => setShowJoinServer(true)}
      />

      {membersOpen && (
        <div className="desktop-members">
          <MemberSidebar onSelectMember={(member) => setProfileUser(member)} />
        </div>
      )}

      <div className={`member-drawer ${mobileMembersOpen ? "is-open" : ""}`}>
        <MemberSidebar
          onSelectMember={(member) => {
            setMobileMembersOpen(false);
            setProfileUser(member);
          }}
          onClose={() => setMobileMembersOpen(false)}
        />
      </div>

      {showCreateServer && (
        <CreateModal kind="server" close={() => setShowCreateServer(false)} />
      )}
      {showJoinServer && (
        <JoinServerModal close={() => setShowJoinServer(false)} />
      )}
      {showSearch && (
        <SearchModal
          close={() => setShowSearch(false)}
          onSelectMember={(member) => setProfileUser(member)}
        />
      )}
      {showSettings && <SettingsModal close={() => setShowSettings(false)} />}
      {profileUser && (
        <ProfileCard user={profileUser} close={() => setProfileUser(null)} />
      )}
    </div>
  );
}

export default ChatLayout;
