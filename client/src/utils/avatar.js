export const allowedAvatarTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxAvatarSize = 2 * 1024 * 1024;

export const getAvatarValidationError = (file) => {
  if (!allowedAvatarTypes.includes(file.type)) {
    return "Please select a JPEG, PNG, or WEBP image";
  }

  if (file.size > maxAvatarSize) {
    return "Image size must not exceed 2MB";
  }

  return "";
};
