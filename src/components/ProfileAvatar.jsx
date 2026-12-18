import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import appwriteService from "../appwrite/config";

function ProfileAvatar({
  profile,
  imageUrl,
  sizeClass = "h-24 w-24",
  textSizeClass = "text-3xl",
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSource =
    imageUrl !== undefined
      ? imageUrl
      : profile?.profileImage
        ? String(appwriteService.getFileView(profile.profileImage))
        : "";
  const name = profile?.displayName?.trim() || profile?.username || "Logpost member";
  const initial = name[0]?.toUpperCase() || "L";

  useEffect(() => {
    setImageFailed(false);
  }, [imageSource]);

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 font-semibold text-white ${sizeClass} ${textSizeClass}`}
      aria-label={`${name}'s profile photo`}
    >
      {imageSource && !imageFailed ? (
        <img
          src={imageSource}
          alt={`${name}'s profile`}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      ) : (
        initial
      )}
    </span>
  );
}

ProfileAvatar.propTypes = {
  profile: PropTypes.shape({
    displayName: PropTypes.string,
    username: PropTypes.string,
    profileImage: PropTypes.string,
  }),
  imageUrl: PropTypes.string,
  sizeClass: PropTypes.string,
  textSizeClass: PropTypes.string,
};

export default ProfileAvatar;
