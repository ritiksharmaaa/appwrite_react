import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import appwriteService from "../appwrite/config";
import authService from "../appwrite/auth";
import { getDefaultProfileData } from "../utils/profile";
import { BackButton, Container, Input, Button } from "../components";
import ProfileAvatar from "../components/ProfileAvatar";
import { updateUserName } from "../store/authSlice";

const PROFILE_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PROFILE_IMAGE_MAX_SIZE = 5 * 1024 * 1024;

function EditProfile() {
  const userData = useSelector((state) => state.auth.userData);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isOnboarding = searchParams.get("onboarding") === "1";
  const [profile, setProfile] = useState(null);
  const [formError, setFormError] = useState("");
  const [profileLoadError, setProfileLoadError] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [isSkipping, setIsSkipping] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [removeProfileImage, setRemoveProfileImage] = useState(false);
  const [profileImageError, setProfileImageError] = useState("");
  const [localImagePreview, setLocalImagePreview] = useState("");
  const imageInputRef = useRef(null);
  const usernameAvailabilityCache = useRef(new Map());
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: getDefaultProfileData(userData),
    mode: "onBlur",
    reValidateMode: "onBlur",
  });
  const usernameValue = watch("username") || getDefaultProfileData(userData).username;

  useEffect(() => {
    let active = true;
    setProfileLoading(true);
    setProfileLoadError(false);
    setProfile(null);
    if (userData?.$id) {
      appwriteService
        .getProfileById(userData.$id)
        .then((existingProfile) => {
          if (active && existingProfile) {
            setProfile(existingProfile);
            reset(existingProfile);
          }
          if (active) {
            setProfileImageFile(null);
            setRemoveProfileImage(false);
            setProfileImageError("");
          }
        })
        .catch(() => {
          if (active) setProfileLoadError(true);
        })
        .finally(() => {
          if (active) setProfileLoading(false);
        });
    } else {
      setProfileLoading(false);
    }
    return () => {
      active = false;
    };
  }, [userData?.$id, reset, loadAttempt]);

  useEffect(() => {
    if (!profileImageFile) {
      setLocalImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(profileImageFile);
    setLocalImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [profileImageFile]);

  const changeProfileImage = (event) => {
    const file = event.target.files?.[0];
    setProfileImageError("");
    if (!file) return;

    if (!PROFILE_IMAGE_TYPES.includes(file.type)) {
      setProfileImageFile(null);
      event.target.value = "";
      setProfileImageError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size === 0 || file.size > PROFILE_IMAGE_MAX_SIZE) {
      setProfileImageFile(null);
      event.target.value = "";
      setProfileImageError(
        "Profile photos must not be empty and must be 5 MB or smaller.",
      );
      return;
    }

    setProfileImageFile(file);
    setRemoveProfileImage(false);
  };

  const toggleRemoveProfileImage = (event) => {
    setRemoveProfileImage(event.target.checked);
    setProfileImageError("");
    if (event.target.checked) {
      setProfileImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const clearSelectedProfileImage = () => {
    setProfileImageFile(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const save = async (data) => {
    setFormError("");
    let uploadedFileId = null;
    let profileSaved = false;
    let accountNameUpdated = false;
    let accountNameRollbackFailed = false;
    try {
      const username = data.username.trim().toLowerCase();
      if (username !== profile?.username?.toLowerCase()) {
        const available = await appwriteService.isProfileUsernameAvailable(
          username,
          userData.$id,
        );
        if (!available) {
          setError("username", {
            type: "validate",
            message: "That profile handle is already taken. Try another.",
          });
          setFocus("username");
          return;
        }
      }

      if (profileImageFile) {
        const uploadedFile = await appwriteService.uploadFile(
          profileImageFile,
          userData.$id,
        );
        uploadedFileId = uploadedFile.$id;
      }

      const displayName = data.displayName.trim();
      const updatedUser = await authService.updateName(displayName);
      accountNameUpdated = true;
      dispatch(updateUserName(updatedUser.name));

      const savedProfile = await appwriteService.saveProfile(userData.$id, {
        ...data,
        username,
        displayName,
        profileImage: removeProfileImage
          ? ""
          : uploadedFileId || profile?.profileImage || "",
      });
      profileSaved = true;
      setProfile(savedProfile);
      if (
        profile?.profileImage &&
        profile.profileImage !== savedProfile.profileImage
      ) {
        await appwriteService.deleteFile(profile.profileImage);
      }
      navigate(`/profile/${savedProfile.username}`);
    } catch (error) {
      if (uploadedFileId && !profileSaved) {
        await appwriteService.deleteFile(uploadedFileId);
      }
      let saveError =
        error?.message || "Your profile could not be saved. Please try again.";
      if (accountNameUpdated && !profileSaved) {
        try {
          const restoredUser = await authService.updateName(userData.name);
          dispatch(updateUserName(restoredUser.name));
        } catch (rollbackError) {
          accountNameRollbackFailed = true;
          saveError = `Your profile could not be saved, and the account name could not be restored. ${rollbackError?.message || ""}`.trim();
        }
      }
      if (appwriteService.isUniqueConstraintError(error)) {
        setError("username", {
          type: "validate",
          message: "That profile handle was just claimed. Choose another.",
        });
        setFocus("username");
        if (accountNameRollbackFailed) {
          setFormError(saveError);
        }
      } else {
        setFormError(saveError);
      }
    }
  };

  const validateUsernameAvailability = async (value) => {
    const username = value.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{2,35}$/.test(username)) return true;
    if (username === profile?.username?.toLowerCase()) return true;

    const cached = usernameAvailabilityCache.current.get(username);
    if (cached && Date.now() - cached.checkedAt < 30_000) {
      return (
        cached.available ||
        "That profile handle is already taken. Try another."
      );
    }

    try {
      const available = await appwriteService.isProfileUsernameAvailable(
        username,
        userData.$id,
      );
      usernameAvailabilityCache.current.set(username, {
        available,
        checkedAt: Date.now(),
      });
      return (
        available || "That profile handle is already taken. Try another."
      );
    } catch {
      return "Could not check this profile handle. Please try again.";
    }
  };

  const skipOnboarding = async () => {
    setFormError("");
    setIsSkipping(true);
    try {
      await appwriteService.getOrCreateProfile(userData);
      navigate("/", { replace: true });
    } catch (error) {
      setFormError(
        error?.message || "We couldn’t save your default profile. Please try again.",
      );
    } finally {
      setIsSkipping(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-[60vh] bg-slate-50 py-16">
        <Container>
          <div className="mb-4">
            <BackButton />
          </div>
          <p role="status" className="mx-auto max-w-4xl text-sm text-slate-600">
            Loading your profile…
          </p>
        </Container>
      </div>
    );
  }

  if (profileLoadError) {
    return (
      <div className="min-h-[60vh] bg-slate-50 py-16">
        <Container>
          <div className="mb-4">
            <BackButton />
          </div>
          <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center">
            <h1 className="text-2xl font-semibold text-slate-950">
              Profile could not be loaded
            </h1>
            <p role="alert" className="mt-3 text-sm text-slate-600">
              We couldn’t load your profile. Please try again.
            </p>
            <button
              type="button"
              onClick={() => setLoadAttempt((current) => current + 1)}
              className="mt-6 rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Try again
            </button>
          </section>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <Container>
        <section className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center gap-3">
            <BackButton />
            <div className="text-sm text-slate-500">
              <Link to="/journal" className="hover:text-indigo-700">
                Journal
              </Link>
              <span className="mx-2" aria-hidden="true">/</span>
              <span className="text-slate-900">Your profile</span>
            </div>
          </div>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                Public author page
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                {isOnboarding
                  ? "Complete your profile"
                  : profile
                    ? "Edit your profile"
                    : "Set up your profile"}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                {isOnboarding
                  ? "Your profile is ready with your account details. Add more information now, or skip and finish later."
                  : profile
                  ? "Update your introduction and the links readers use to find your work."
                  : "Add a short introduction and the links readers can use to find your work."}
              </p>
            </div>
            {profile && (
              <Link
                to={`/profile/${profile.username}`}
                className="text-sm font-semibold text-indigo-700 hover:text-indigo-900"
              >
                View public profile →
              </Link>
            )}
          </div>

          <form
            onSubmit={handleSubmit(save)}
            className="space-y-7 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          >
            {formError && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {formError}
              </p>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Input
                  label="Profile handle"
                  placeholder="your-name"
                  maxLength={36}
                  {...register("username", {
                    required: "A profile handle is required.",
                    pattern: {
                      value: /^[a-z0-9][a-z0-9-]{2,35}$/,
                      message:
                        "Use 3–36 lowercase letters, numbers, or hyphens.",
                    },
                    validate: validateUsernameAvailability,
                  })}
                />
                <p className="mt-2 text-xs text-slate-500">
                  Public URL: /profile/{usernameValue}
                </p>
                {errors.username && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.username.message}
                  </p>
                )}
              </div>
              <div>
                <Input
                  label="Display name"
                  placeholder="Your name"
                  maxLength={128}
                  {...register("displayName", {
                    required: "A display name is required.",
                  })}
                />
                {errors.displayName && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.displayName.message}
                  </p>
                )}
              </div>
            </div>

            <section aria-labelledby="profile-photo-heading">
              <h2
                id="profile-photo-heading"
                className="text-sm font-medium text-slate-800"
              >
                Profile photo
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <ProfileAvatar
                  profile={profile}
                  imageUrl={
                    profileImageFile
                      ? localImagePreview
                      : removeProfileImage
                        ? ""
                        : undefined
                  }
                  sizeClass="h-20 w-20"
                  textSizeClass="text-2xl"
                />
                <div className="space-y-2">
                  <input
                    ref={imageInputRef}
                    id="profile-image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-describedby="profile-image-help"
                    onChange={changeProfileImage}
                    className="block max-w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p id="profile-image-help" className="text-xs text-slate-500">
                    JPEG, PNG, or WebP; maximum 5 MB.
                  </p>
                  {profile?.profileImage && (
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={removeProfileImage}
                        onChange={toggleRemoveProfileImage}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      Remove current profile photo
                    </label>
                  )}
                  {profileImageFile && (
                    <button
                      type="button"
                      onClick={clearSelectedProfileImage}
                      className="block text-sm font-medium text-blue-700 hover:text-blue-900"
                    >
                      Clear selected photo
                    </button>
                  )}
                  {profileImageError && (
                    <p role="alert" className="text-sm text-red-600">
                      {profileImageError}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <div>
              <label
                htmlFor="bio"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                About
              </label>
              <textarea
                id="bio"
                rows={4}
                maxLength={1000}
                placeholder="Tell readers what you write about."
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                {...register("bio")}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Location"
                placeholder="City, country"
                maxLength={128}
                {...register("location")}
              />
              <Input
                label="Available for"
                placeholder="Writing, consulting, collaboration"
                maxLength={300}
                {...register("availableFor")}
              />
              <Input
                label="Website"
                type="url"
                placeholder="https://example.com"
                maxLength={255}
                {...register("website")}
              />
              <Input
                label="GitHub profile"
                type="url"
                placeholder="https://github.com/username"
                maxLength={255}
                {...register("github")}
              />
              <Input
                label="LinkedIn profile"
                type="url"
                placeholder="https://linkedin.com/in/username"
                maxLength={255}
                {...register("linkedin")}
              />
              <Input
                label="X profile"
                type="url"
                placeholder="https://x.com/username"
                maxLength={255}
                {...register("x")}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-6">
              {isOnboarding ? (
                <Button
                  type="button"
                  onClick={skipOnboarding}
                  disabled={isSubmitting || isSkipping}
                  bgColor="bg-white hover:bg-slate-50"
                  textColor="text-slate-700"
                  className="border border-slate-300"
                >
                  {isSkipping ? "Skipping…" : "Skip for now"}
                </Button>
              ) : (
                <Link
                  to={profile ? `/profile/${profile.username}` : "/"}
                  className="rounded-md px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </Link>
              )}
              <Button type="submit" disabled={isSubmitting || isSkipping}>
                {isSubmitting
                  ? isOnboarding
                    ? "Continuing…"
                    : "Saving…"
                  : isOnboarding
                    ? "Continue"
                    : "Save profile"}
              </Button>
            </div>
          </form>
        </section>
      </Container>
    </div>
  );
}

export default EditProfile;
