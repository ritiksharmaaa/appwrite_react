export const getDefaultProfileData = (userData = {}) => {
  const suffix =
    String(userData.$id || "writer")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(-6) || "writer";
  const base = (userData.name || "writer")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 35 - suffix.length)
    .replace(/-+$/g, "");

  return {
    username: `${base || "writer"}-${suffix}`,
    displayName: userData.name || "",
    bio: "",
    location: "",
    availableFor: "",
    website: "",
    github: "",
    linkedin: "",
    x: "",
  };
};
