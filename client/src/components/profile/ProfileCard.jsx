import { X } from "lucide-react";
import Avatar from "../ui/Avatar";

function ProfileCard({ user, close }) {
  const displayName = user?.fullname || user?.name || user?.username || "Member";
  const username = user?.username || "member";
  const initials = displayName.slice(0, 2).toUpperCase();
  const roles =
    Array.isArray(user?.roles) && user.roles.length > 0
      ? user.roles.map((r) => r.name || r)
      : [user?.role || "Member"];

  const joined = user?.createdAt || user?.joinedAt;
  const joinedLabel = joined
    ? new Date(joined).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : "Vynq Member";

  return (
    <div className="modal-backdrop" onClick={close}>
      <div className="profile-card" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="profile-close"
          onClick={close}
          title="Close"
        >
          <X size={16} />
        </button>
        <div className="profile-cover" />
        <div className="profile-content">
          <Avatar
            src={user?.profile_pic}
            initials={initials}
            alt={displayName}
            size="xl"
            online
          />
          <div className="profile-name">
            <h2>{displayName}</h2>
            <span>@{username}</span>
          </div>
          <div className="profile-status">
            <span className="status-dot" /> Active member
          </div>
          <div className="profile-divider" />
          {user?.email && (
            <>
              <label>EMAIL</label>
              <p>{user.email}</p>
            </>
          )}
          <label>ROLES</label>
          <div className="role-list">
            {roles.map((role) => (
              <span key={role}>
                <i />
                {role}
              </span>
            ))}
          </div>
          <div className="profile-divider" />
          <small className="joined-date">Member since {joinedLabel}</small>
        </div>
      </div>
    </div>
  );
}

export default ProfileCard;
