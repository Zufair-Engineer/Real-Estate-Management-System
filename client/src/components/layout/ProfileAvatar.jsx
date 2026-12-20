import { useState } from "react";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("");

const InitialsAvatar = ({ fullName, className }) => (
  <div
    className={className}
    role="img"
    aria-label={`${fullName || "User"} profile picture`}
  >
    {getInitials(fullName) || "U"}
  </div>
);

const AvatarImage = ({ src, fullName, className }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return <InitialsAvatar fullName={fullName} className={className} />;
  }

  return (
    <img
      src={src}
      alt={`${fullName || "User"} profile picture`}
      className={`${className} object-cover`}
      onError={() => setHasError(true)}
    />
  );
};

const ProfileAvatar = ({ user, className }) => {
  const avatarUrl =
    typeof user?.avatar === "string" ? user.avatar : user?.avatar?.url;

  return avatarUrl ? (
    <AvatarImage
      key={avatarUrl}
      src={avatarUrl}
      fullName={user?.fullName}
      className={className}
    />
  ) : (
    <InitialsAvatar fullName={user?.fullName} className={className} />
  );
};

export default ProfileAvatar;
