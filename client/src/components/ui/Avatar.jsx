import { useEffect, useState } from "react";

function Avatar({
  initials,
  src,
  alt,
  size = "md",
  online,
  large = false,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolvedSize = large ? "lg" : size;
  const cleanSrc =
    typeof src === "string" && src.trim().length > 0 ? src.trim() : "";
  const showImage = Boolean(cleanSrc) && failedSrc !== cleanSrc;

  useEffect(() => {
    if (!cleanSrc) setFailedSrc(null);
  }, [cleanSrc]);

  return (
    <span className={`avatar avatar-${resolvedSize}`}>
      <span className="avatar-media">
        {showImage ? (
          <img
            src={cleanSrc}
            alt={alt || initials || "Avatar"}
            onError={() => setFailedSrc(cleanSrc)}
          />
        ) : (
          <span className="avatar-initials">{initials || "?"}</span>
        )}
      </span>
      {online !== undefined && (
        <i className={`presence ${online ? "is-online" : "is-offline"}`} />
      )}
    </span>
  );
}

export default Avatar;
