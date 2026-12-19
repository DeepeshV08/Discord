import { Compass, Home, Plus } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { selectServer } from "../../features/serverSlice";
import Avatar from "../ui/Avatar";

function ServerIcon({ server, isActive, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = server.name || "Server";
  const label = name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const hasIcon = Boolean(server.icon && server.icon.trim()) && !imgFailed;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rail-button server-icon ${isActive ? "active" : ""}`}
      data-tooltip={name}
      aria-label={name}
    >
      {hasIcon ? (
        <img
          src={server.icon}
          alt={name}
          className="server-rail-img"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

function ServerRail({ onCreateServer, onJoinServer, onOpenProfile }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { servers, selectedServer } = useSelector((state) => state.servers);
  const currentUser = useSelector((state) => state.auth.user);

  const displayName =
    currentUser?.fullname || currentUser?.username || "You";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <aside className="server-rail">
      <button
        type="button"
        className="brand-mark"
        data-tooltip="Vynq home"
        aria-label="Vynq home"
        onClick={() => navigate("/welcome")}
      >
        <span>V</span>
      </button>
      <div className="rail-divider" />
      <button
        type="button"
        className="rail-button home-button"
        data-tooltip="Overview"
        aria-label="Overview"
        onClick={() => navigate("/welcome")}
      >
        <Home size={18} />
      </button>
      <div className="rail-divider rail-divider-small" />

      <div className="rail-servers-list">
        {servers.map((server) => {
          const id = server._id || server.id;
          const isActive =
            (selectedServer?._id || selectedServer?.id) === id;
          return (
            <ServerIcon
              key={id}
              server={server}
              isActive={isActive}
              onClick={() => dispatch(selectServer(id))}
            />
          );
        })}
      </div>

      <button
        type="button"
        onClick={onCreateServer}
        className="rail-button add-server"
        data-tooltip="Create server"
        aria-label="Create server"
      >
        <Plus size={18} />
      </button>
      <button
        type="button"
        onClick={onJoinServer}
        className="rail-button explore"
        data-tooltip="Join with invite"
        aria-label="Join with invite"
      >
        <Compass size={18} />
      </button>
      <div className="rail-spacer" />
      <button
        type="button"
        className="rail-button rail-user"
        data-tooltip={displayName}
        aria-label="Your profile"
        onClick={onOpenProfile}
      >
        <Avatar
          src={currentUser?.profile_pic}
          initials={initials}
          alt={displayName}
          size="md"
          online
        />
      </button>
    </aside>
  );
}

export default ServerRail;
