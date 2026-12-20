import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  Mail,
  Phone,
  UserRound,
  X,
  ZoomIn,
} from "lucide-react";
import { toast } from "react-hot-toast";
import Cropper from "react-easy-crop";
import AuthButton from "../../components/auth/AuthButton";
import AuthInput from "../../components/auth/AuthInput";
import ProfileAvatar from "../../components/layout/ProfileAvatar";
import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../services/api";
import { createCroppedAvatar } from "../../utils/cropAvatar";
import {
  allowedAvatarTypes,
  getAvatarValidationError,
} from "../../utils/avatar";

const EditProfile = () => {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [cropSourceUrl, setCropSourceUrl] = useState(null);
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isCropping, setIsCropping] = useState(false);
  const [avatarPreviewOpen, setAvatarPreviewOpen] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const avatarButtonRef = useRef(null);
  const closePreviewButtonRef = useRef(null);

  useEffect(
    () => () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    },
    [avatarPreview]
  );

  useEffect(
    () => () => {
      if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl);
    },
    [cropSourceUrl]
  );

  useEffect(() => {
    if (!avatarPreviewOpen) return undefined;

    const avatarButton = avatarButtonRef.current;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setAvatarPreviewOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    closePreviewButtonRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      avatarButton?.focus();
    };
  }, [avatarPreviewOpen]);

  useEffect(() => {
    if (!cropDialogOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isCropping) {
        setCropDialogOpen(false);
        setCropSourceUrl(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cropDialogOpen, isCropping]);

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = getAvatarValidationError(file);
    if (validationError) {
      toast.error(validationError);
      event.target.value = "";
      return;
    }

    setCropSourceUrl(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setCropDialogOpen(true);
    setError("");
    event.target.value = "";
  };

  const handleCropComplete = useCallback((_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  const handleCropCancel = () => {
    setCropDialogOpen(false);
    setCropSourceUrl(null);
    setCroppedAreaPixels(null);
  };

  const handleCropSave = async () => {
    if (!cropSourceUrl || !croppedAreaPixels) return;

    setIsCropping(true);
    try {
      const croppedBlob = await createCroppedAvatar(
        cropSourceUrl,
        croppedAreaPixels
      );
      const croppedFile = new File([croppedBlob], "profile-picture.jpg", {
        type: "image/jpeg",
      });
      const validationError = getAvatarValidationError(croppedFile);

      if (validationError) {
        toast.error(validationError);
        return;
      }

      setAvatar(croppedFile);
      setAvatarPreview(URL.createObjectURL(croppedFile));
      setCropDialogOpen(false);
      setCropSourceUrl(null);
      setCroppedAreaPixels(null);
      setError("");
    } catch (cropError) {
      toast.error(cropError.message || "Unable to crop the selected image.");
    } finally {
      setIsCropping(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError("Full name is required.");
      return;
    }

    const profileData = new FormData();
    profileData.append("fullName", trimmedName);
    profileData.append("phone", phone.trim());
    if (avatar) profileData.append("avatar", avatar);

    setSaving(true);
    setError("");
    try {
      await updateProfile(profileData);
      setAvatar(null);
      setAvatarPreview(null);
      toast.success("Profile updated.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  const previewUser = avatarPreview
    ? { ...user, avatar: { url: avatarPreview } }
    : user;
  const avatarImageUrl =
    avatarPreview ||
    (typeof user?.avatar === "string" ? user.avatar : user?.avatar?.url);

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-secondary px-4 py-10 sm:py-14">
      <section className="mx-auto w-full max-w-xl">
        <header className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white shadow-lg">
            <UserRound size={30} />
          </div>
          <h1 className="text-3xl font-bold text-text-main">Edit your profile</h1>
          <p className="mt-2 text-text-muted">
            Keep your account details and profile picture up to date.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="card-premium rounded-2xl p-6 sm:p-8"
        >
          <div className="mb-7">
            <h2 className="text-2xl font-semibold text-text-main">
              Personal information
            </h2>
            <p className="mt-2 text-sm text-text-muted">
              Update the details shown on your account.
            </p>
          </div>

          <div className="mb-7 flex flex-col items-center gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row">
            {avatarImageUrl ? (
              <button
                ref={avatarButtonRef}
                type="button"
                onClick={() => setAvatarPreviewOpen(true)}
                aria-label="View full profile picture"
                className="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <ProfileAvatar
                  user={previewUser}
                  className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-primary-light bg-primary text-lg font-bold uppercase text-white"
                />
              </button>
            ) : (
              <ProfileAvatar
                user={previewUser}
                className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-primary-light bg-primary text-lg font-bold uppercase text-white"
              />
            )}
            <div className="text-center sm:text-left">
              <label
                htmlFor="profile-avatar"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-text-main transition-colors hover:border-primary hover:text-primary"
              >
                <Camera size={17} />
                Change profile picture
              </label>
              <input
                id="profile-avatar"
                type="file"
                accept={allowedAvatarTypes.join(",")}
                onChange={handleAvatarChange}
                className="sr-only"
              />
              <p className="mt-2 text-xs text-text-muted">
                Optional · JPEG, PNG, or WEBP · Maximum 2MB
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <AuthInput
              label="Full name"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              icon={UserRound}
              autoComplete="name"
            />

            <AuthInput
              label="Phone number"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              icon={Phone}
              autoComplete="tel"
              required={false}
            />

            <div className="w-full space-y-2">
              <label
                htmlFor="profile-email"
                className="block text-sm font-semibold text-[#111827]"
              >
                Email
              </label>
              <div className="flex cursor-not-allowed items-center gap-3 rounded-xl border border-border bg-bg-alt px-4 opacity-70">
                <Mail size={19} className="shrink-0 text-[#6b7280]" />
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  className="w-full bg-transparent py-3.5 text-sm text-[#111827] outline-none"
                />
              </div>
              <p className="text-xs text-text-muted">
                Email changes are not available here.
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-5 text-sm text-danger">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
            <Link
              to="/"
              className="btn btn-outline justify-center sm:min-w-32"
            >
              Cancel
            </Link>
            <AuthButton
              type="submit"
              loading={saving}
              disabled={saving}
              className="sm:ml-auto sm:w-auto sm:min-w-44"
            >
              Save changes
              {!saving && <ArrowRight size={18} className="ml-2" />}
            </AuthButton>
          </div>
        </form>
      </section>
      {avatarPreviewOpen && avatarImageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-picture-preview-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setAvatarPreviewOpen(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div className="relative flex max-h-[90vh] max-w-5xl flex-col items-center">
            <h2
              id="profile-picture-preview-title"
              className="sr-only"
            >
              Profile picture
            </h2>
            <button
              ref={closePreviewButtonRef}
              type="button"
              onClick={() => setAvatarPreviewOpen(false)}
              aria-label="Close profile picture preview"
              className="absolute -right-2 -top-2 z-10 rounded-full bg-white p-2 text-text-main shadow-lg transition-colors hover:bg-bg-alt focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X size={20} />
            </button>
            <img
              src={avatarImageUrl}
              alt={`${user?.fullName || "User"} full-size profile picture`}
              className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
      {cropDialogOpen && cropSourceUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-profile-picture-title"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isCropping) {
              handleCropCancel();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <section className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <h2
              id="crop-profile-picture-title"
              className="text-xl font-semibold text-text-main"
            >
              Adjust profile picture
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Drag the photo to choose what appears in your profile picture.
            </p>

            <div className="relative mt-5 h-72 overflow-hidden rounded-xl bg-black sm:h-80">
              <Cropper
                image={cropSourceUrl}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
              />
            </div>

            <label
              htmlFor="profile-picture-zoom"
              className="mt-5 flex items-center gap-2 text-sm font-medium text-text-main"
            >
              <ZoomIn size={18} />
              Zoom
            </label>
            <input
              id="profile-picture-zoom"
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              aria-label="Zoom profile picture"
              className="mt-2 w-full accent-primary"
            />

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCropCancel}
                disabled={isCropping}
                className="btn btn-outline justify-center sm:min-w-28"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCropSave}
                disabled={!croppedAreaPixels || isCropping}
                className="btn btn-primary justify-center disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-36"
              >
                {isCropping ? "Applying..." : "Apply crop"}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default EditProfile;
