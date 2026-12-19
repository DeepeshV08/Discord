import { Camera, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  extractApiError,
  logoutUserAsync,
  updateProfileAsync,
  updateProfilePicAsync,
} from "../../features/authSlice";
import { changePassword } from "../../services/user.service";
import Avatar from "../ui/Avatar";

function SettingsModal({ close }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const [tab, setTab] = useState("My Account");
  const [username, setUsername] = useState(user?.username || "");
  const [fullname, setFullname] = useState(user?.fullname || "");
  const [previewSrc, setPreviewSrc] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [theme, setTheme] = useState(
    () => localStorage.getItem("vynq-theme") || "dark",
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const fileRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewSrc) URL.revokeObjectURL(previewSrc);
    };
  }, [previewSrc]);

  const displayName = user?.fullname || user?.username || "Member";
  const initials = displayName.slice(0, 2).toUpperCase();

  const applyTheme = (nextTheme) => {
    setTheme(nextTheme);
    localStorage.setItem("vynq-theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSaving(true);
    try {
      await dispatch(
        updateProfileAsync({
          username: username.trim(),
          fullname: fullname.trim(),
        }),
      ).unwrap();
      setFeedback({ type: "success", text: "Profile updated." });
    } catch (error) {
      setFeedback({
        type: "error",
        text: typeof error === "string" ? error : "Unable to save profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback({ type: "", text: "" });
    const objectUrl = URL.createObjectURL(file);
    setPreviewSrc(objectUrl);

    const formData = new FormData();
    formData.append("image", file);
    setSaving(true);
    try {
      await dispatch(updateProfilePicAsync(formData)).unwrap();
      setPreviewSrc("");
      setFeedback({ type: "success", text: "Profile picture updated." });
    } catch (error) {
      setPreviewSrc("");
      setFeedback({
        type: "error",
        text: typeof error === "string" ? error : "Unable to upload image.",
      });
    } finally {
      setSaving(false);
      e.target.value = "";
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSaving(true);
    try {
      await changePassword({ password: currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setFeedback({ type: "success", text: "Password changed successfully." });
    } catch (error) {
      setFeedback({
        type: "error",
        text: extractApiError(error, "Unable to change password."),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUserAsync()).unwrap();
    } finally {
      close();
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <div
        className="settings-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="settings-side">
          <div className="settings-brand">
            <span className="settings-logo">V</span>
            <span>Vynq</span>
          </div>
          {["My Account", "Appearance", "Security"].map((item) => (
            <button
              type="button"
              className={tab === item ? "active" : ""}
              key={item}
              onClick={() => {
                setTab(item);
                setFeedback({ type: "", text: "" });
              }}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="settings-main">
          <div className="settings-title">
            <div>
              <span>SETTINGS</span>
              <h2>{tab}</h2>
            </div>
            <button type="button" onClick={close} title="Close">
              <X size={18} />
            </button>
          </div>

          {feedback.text && (
            <div className={`settings-feedback is-${feedback.type}`}>
              {feedback.text}
            </div>
          )}

          {tab === "My Account" && (
            <>
              <form className="account-panel" onSubmit={handleSaveProfile}>
                <div className="account-identity">
                  <button
                    type="button"
                    className="avatar-upload-trigger"
                    onClick={() => fileRef.current?.click()}
                    disabled={saving}
                    title="Change profile photo"
                  >
                    <Avatar
                      src={previewSrc || user?.profile_pic}
                      initials={initials}
                      alt={displayName}
                      size="xl"
                      online
                    />
                    <span className="avatar-upload-badge">
                      <Camera size={12} />
                    </span>
                  </button>
                  <div>
                    <strong>{displayName}</strong>
                    <span>{user?.email || `@${user?.username || "member"}`}</span>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={saving}
                    onClick={() => fileRef.current?.click()}
                  >
                    Change photo
                  </button>
                </div>

                <div className="field-grid">
                  <label>
                    USERNAME
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      minLength={3}
                      maxLength={20}
                      required
                    />
                  </label>
                  <label>
                    DISPLAY NAME
                    <input
                      value={fullname}
                      onChange={(e) => setFullname(e.target.value)}
                      required
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="save-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>

              <div className="danger-zone">
                <div>
                  <strong>Sign out</strong>
                  <span>End your current session on this browser.</span>
                </div>
                <button type="button" onClick={handleLogout}>
                  Log out
                </button>
              </div>
            </>
          )}

          {tab === "Appearance" && (
            <div className="account-panel">
              <div className="theme-choices">
                <button
                  type="button"
                  className={`theme-option ${theme === "dark" ? "active" : ""}`}
                  onClick={() => applyTheme("dark")}
                >
                  <span className="theme-swatch swatch-dark" />
                  <strong>Monochrome Dark</strong>
                  <span>Deep charcoal & white text</span>
                </button>
                <button
                  type="button"
                  className={`theme-option ${theme === "light" ? "active" : ""}`}
                  onClick={() => applyTheme("light")}
                >
                  <span className="theme-swatch swatch-light" />
                  <strong>Monochrome Light</strong>
                  <span>Crisp white & ink black text</span>
                </button>
              </div>
            </div>
          )}

          {tab === "Security" && (
            <form className="account-panel" onSubmit={handleChangePassword}>
              <div className="field-grid">
                <label>
                  CURRENT PASSWORD
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </label>
                <label>
                  NEW PASSWORD
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </label>
              </div>
              <button type="submit" className="save-button" disabled={saving}>
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
