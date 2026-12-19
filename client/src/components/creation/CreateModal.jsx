import { ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { createChannelAsync } from "../../features/channelSlice";
import { createServerAsync } from "../../features/serverSlice";

function CreateModal({ kind, serverId, close }) {
  const dispatch = useDispatch();
  const isServer = kind === "server";
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState(kind === "voice" ? "voice" : "text");
  const [iconFile, setIconFile] = useState(null);
  const [iconPreview, setIconPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!iconFile) {
      setIconPreview("");
      return;
    }
    const url = URL.createObjectURL(iconFile);
    setIconPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [iconFile]);

  const submit = async (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError(`${isServer ? "Server" : "Channel"} name is required`);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      if (isServer) {
        if (iconFile) {
          const formData = new FormData();
          formData.append("name", cleanName);
          if (description.trim()) {
            formData.append("description", description.trim());
          }
          formData.append("icon", iconFile);
          await dispatch(createServerAsync(formData)).unwrap();
        } else {
          await dispatch(
            createServerAsync({
              name: cleanName,
              description: description.trim(),
            }),
          ).unwrap();
        }
      } else {
        await dispatch(
          createChannelAsync({ serverId, name: cleanName, type }),
        ).unwrap();
      }
      close();
    } catch (requestError) {
      setError(
        typeof requestError === "string"
          ? requestError
          : `Unable to create ${isServer ? "server" : "channel"}`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={close}>
      <form
        className="creation-modal"
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="creation-modal-head">
          <div>
            <span className="creation-kicker">WORKSPACE</span>
            <h2>{isServer ? "Create a server" : "Create a channel"}</h2>
          </div>
          <button
            type="button"
            className="modal-close"
            title="Close"
            onClick={close}
          >
            <X size={18} />
          </button>
        </div>

        {isServer && (
          <label className="server-icon-picker">
            <span className="server-icon-preview">
              {iconPreview ? (
                <img src={iconPreview} alt="Server icon preview" />
              ) : (
                <ImagePlus size={20} />
              )}
            </span>
            <span className="server-icon-meta">
              <strong>{iconFile ? iconFile.name : "Upload server icon"}</strong>
              <small>Optional · PNG or JPG</small>
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={(e) => setIconFile(e.target.files?.[0] || null)}
            />
          </label>
        )}

        <label>
          {isServer ? "Server name" : "Channel name"}
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={isServer ? "e.g. Engineering" : "e.g. general"}
          />
        </label>

        {isServer ? (
          <label>
            Description <span className="optional">Optional</span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this space for?"
              rows="3"
            />
          </label>
        ) : (
          <label>
            Channel type
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="text">Text</option>
              <option value="voice">Voice</option>
            </select>
          </label>
        )}

        {error && <p className="creation-error">{error}</p>}

        <div className="creation-actions">
          <button type="button" className="cancel-button" onClick={close}>
            Cancel
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={submitting}
          >
            {submitting
              ? "Creating..."
              : `Create ${isServer ? "server" : "channel"}`}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateModal;
