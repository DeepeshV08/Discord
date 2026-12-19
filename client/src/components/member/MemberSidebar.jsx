import { X } from "lucide-react";
import { useSelector } from "react-redux";
import Avatar from "../ui/Avatar";

function MemberSidebar({ onSelectMember, onClose }) {
  const currentUser = useSelector((state) => state.auth.user);
  const currentUserId = currentUser?._id || currentUser?.id;

  const members = useSelector((state) => state.servers.members).map(
    (member) => {
      const userObj = member.user || member;
      const userId = userObj._id || userObj.id || member._id;
      const name =
        userObj.fullname || userObj.username || member.fullname || "Member";
      const isMe =
        Boolean(currentUserId) && String(userId) === String(currentUserId);
      return {
        ...userObj,
        id: userId,
        name,
        profile_pic:
          userObj.profile_pic || (isMe ? currentUser?.profile_pic : ""),
        role: member.roles?.[0]?.name || "Member",
        roles: member.roles || [],
        joinedAt: member.createdAt,
        initials: (userObj.username || name || "M").slice(0, 2).toUpperCase(),
        online: isMe,
      };
    },
  );

  const online = members.filter((member) => member.online);
  const offline = members.filter((member) => !member.online);

  return (
    <aside className="member-sidebar">
      <div className="member-header">
        <span>Members — {members.length}</span>
        {onClose && (
          <button
            type="button"
            className="icon-button close-mobile"
            onClick={onClose}
            title="Close members"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <div className="member-scroll">
        {online.length > 0 && (
          <MemberGroup
            title={`ONLINE — ${online.length}`}
            list={online}
            onSelect={onSelectMember}
          />
        )}
        <MemberGroup
          title={`MEMBERS — ${offline.length}`}
          list={offline}
          onSelect={onSelectMember}
        />
      </div>
    </aside>
  );
}

function MemberGroup({ title, list, onSelect }) {
  return (
    <section className="member-group">
      <h3>{title}</h3>
      {list.map((member) => (
        <button
          type="button"
          className="member-item"
          key={member.id || member.username || member.name}
          onClick={() => onSelect?.(member)}
        >
          <Avatar
            src={member.profile_pic}
            initials={member.initials}
            alt={member.name}
            size="sm"
            online={member.online}
          />
          <span>
            <strong>{member.name}</strong>
            <small>{member.role}</small>
          </span>
        </button>
      ))}
    </section>
  );
}

export default MemberSidebar;
