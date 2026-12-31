"use client";

import DotField from "@/src/business/components/DotField";
import MotionButton from "@/src/business/components/MotionButton";
import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import Username from "@/src/business/components/Username";
import { AVATAR_FILE_TYPES } from "@/src/business/constants/profileConfig";
import {
  PROFILE_UPDATED_EVENT,
  type ProfileUpdatedDetail,
} from "@/src/business/constants/profileEvents";
import { designersQueryKeys } from "@/src/business/queries/designers";
import { settleAction } from "@/src/business/utils/settleAction";
import { createClient } from "@/src/business/utils/supabase/client";
import { Button } from "@/src/shared/components/Button";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/src/shared/components/Field";
import { Input } from "@/src/shared/components/Input";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { Textarea } from "@/src/shared/components/Textarea";
import { cn } from "@/src/shared/utils/cn";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import type {
  AvatarActionResult,
  UpdateProfileActionResult,
} from "../../actions";

type ProfileSettingsFormProps = {
  onSubmitAction: (formData: FormData) => Promise<UpdateProfileActionResult>;
  onUploadAvatarAction: (formData: FormData) => Promise<AvatarActionResult>;
  onRemoveAvatarAction: () => Promise<AvatarActionResult>;
};

function announceProfileUpdate(detail: ProfileUpdatedDetail) {
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT, { detail }));
}

function ProfileSettingsForm({
  onSubmitAction,
  onUploadAvatarAction,
  onRemoveAvatarAction,
}: ProfileSettingsFormProps) {
  const t = useTranslations("Profile.settings.profile");
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [avatarPath, setAvatarPath] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [savedUsername, setSavedUsername] = useState("");
  const [savedBio, setSavedBio] = useState("");
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const uploadButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadProfile = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!isCancelled) {
          setIsLoadingProfile(false);
        }
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("username, bio, avatar_path")
        .eq("id", user.id)
        .maybeSingle();

      if (isCancelled) {
        return;
      }

      setEmail(user.email ?? "");
      setAvatarPath(profile?.avatar_path ?? null);
      setUsername(profile?.username ?? "");
      setBio(profile?.bio ?? "");
      setSavedUsername(profile?.username ?? "");
      setSavedBio(profile?.bio ?? "");
      setIsLoadingProfile(false);
    };

    void loadProfile();

    return () => {
      isCancelled = true;
    };
  }, []);

  const hasChanges = useMemo(() => {
    const normalizedInitialUsername = savedUsername.trim().toLowerCase();
    const normalizedCurrentUsername = username.trim().toLowerCase();
    const normalizedInitialBio = savedBio.trim();
    const normalizedCurrentBio = bio.trim();

    return (
      normalizedCurrentUsername !== normalizedInitialUsername ||
      normalizedCurrentBio !== normalizedInitialBio
    );
  }, [bio, savedBio, savedUsername, username]);

  const refreshPublicDesignerSurfaces = () => {
    void queryClient.invalidateQueries({
      queryKey: designersQueryKeys.root,
    });
    router.refresh();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasChanges || isSubmitting || isLoadingProfile) {
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const result = await settleAction(onSubmitAction(formData));

      if (!result.ok) {
        toast.error(t("saveError"));
        return;
      }

      setSavedUsername(nextUsername);
      setSavedBio(bio);
      announceProfileUpdate({ username: nextUsername });
      toast.success(t("saveSuccess"));
      refreshPublicDesignerSurfaces();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || isUploadingAvatar || isRemovingAvatar || isLoadingProfile) {
      event.target.value = "";
      return;
    }

    setIsUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.set("avatar", file);
      const result = await settleAction(onUploadAvatarAction(formData));

      if (!result.ok) {
        toast.error(t("saveError"));
        return;
      }

      const nextAvatarPath = result.avatarPath ?? null;
      setAvatarPath(nextAvatarPath);
      announceProfileUpdate({ avatarPath: nextAvatarPath });
      toast.success(t("saveSuccess"));
      refreshPublicDesignerSurfaces();
    } finally {
      setIsUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    if (
      !avatarPath ||
      isRemovingAvatar ||
      isUploadingAvatar ||
      isLoadingProfile
    ) {
      return;
    }

    setIsRemovingAvatar(true);

    try {
      const result = await settleAction(onRemoveAvatarAction());

      if (!result.ok) {
        toast.error(t("saveError"));
        return;
      }

      flushSync(() => {
        setAvatarPath(null);
        setIsRemovingAvatar(false);
      });
      // The pressed button is gone, and the focus would go with it.
      uploadButtonRef.current?.focus();
      announceProfileUpdate({ avatarPath: null });
      toast.success(t("saveSuccess"));
      refreshPublicDesignerSurfaces();
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  // As it will be saved.
  const nextUsername = username.trim().toLowerCase();
  const isAvatarBusy = isUploadingAvatar || isRemovingAvatar;
  const AvatarIcon = isUploadingAvatar ? LoaderCircle : Camera;

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface overflow-hidden rounded-2xl border xl:grid xl:grid-cols-[22rem_minmax(0,1fr)]"
    >
      <DotField className="bg-studio flex flex-col gap-6 border-b p-5 sm:p-6 xl:border-r xl:border-b-0">
        <MotionButton className="absolute top-3 right-3" />
        <section
          aria-labelledby="preview-title"
          className="flex min-w-0 flex-col gap-5"
        >
          <h2 id="preview-title" className="pr-10 text-sm tracking-normal">
            {t("preview")}
          </h2>
          <div className="flex items-center gap-4">
            <ProfileAvatar
              alt={t("avatar.alt")}
              avatarPath={avatarPath}
              username={nextUsername}
              className="bg-surface size-20 rounded-xl sm:size-24"
              sizes="96px"
            />
            {isLoadingProfile ? (
              <Skeleton className="h-7 w-36" />
            ) : (
              <p className="min-w-0 text-xl leading-tight font-semibold tracking-tight wrap-anywhere sm:text-2xl">
                <Username username={nextUsername} />
              </p>
            )}
          </div>
          {bio.trim() && (
            <p className="text-muted-foreground max-w-prose text-pretty wrap-anywhere whitespace-pre-line">
              {bio.trim()}
            </p>
          )}
        </section>
        <div className="mt-auto flex flex-col items-start gap-1">
          <Button
            ref={uploadButtonRef}
            type="button"
            variant="outline"
            disabled={isAvatarBusy || isLoadingProfile}
            aria-busy={isUploadingAvatar}
            onClick={() => avatarInputRef.current?.click()}
          >
            <AvatarIcon
              aria-hidden
              className={cn(isUploadingAvatar && "motion-safe:animate-spin")}
            />
            {t(avatarPath ? "avatar.change" : "avatar.upload")}
          </Button>
          {avatarPath && (
            <Button
              type="button"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              disabled={isAvatarBusy}
              aria-busy={isRemovingAvatar}
              onClick={handleRemoveAvatar}
            >
              {t("avatar.remove")}
            </Button>
          )}
          <p className="text-muted-foreground mt-1 text-sm">
            {t("avatar.hint")}
          </p>
        </div>
        <Input
          ref={avatarInputRef}
          id="avatar"
          type="file"
          accept={AVATAR_FILE_TYPES.join(",")}
          className="hidden"
          onChange={handleAvatarUpload}
        />
      </DotField>

      <div className="flex min-w-0 flex-col gap-6 p-5 sm:p-6">
        {isLoadingProfile ? (
          <>
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-40 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-12 w-44 rounded-lg" />
          </>
        ) : (
          <>
            <Field>
              <FieldLabel htmlFor="username">{t("username")}</FieldLabel>
              <Input
                id="username"
                name="username"
                value={username}
                aria-describedby="username-hint"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                onChange={(event) => setUsername(event.target.value)}
              />
              <FieldDescription id="username-hint">
                {t("usernameHint")}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="bio">{t("bio")}</FieldLabel>
              <Textarea
                id="bio"
                name="bio"
                rows={4}
                value={bio}
                placeholder={t("bioPlaceholder")}
                className="min-h-32"
                onChange={(event) => setBio(event.target.value)}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="email">{t("email")}</FieldLabel>
              <Input
                id="email"
                value={email}
                readOnly
                aria-describedby="email-hint"
                className="bg-muted"
              />
              <FieldDescription id="email-hint">
                {t("emailHint")}
              </FieldDescription>
            </Field>

            <Button
              type="submit"
              size="lg"
              className="mt-1 w-full sm:w-fit"
              aria-busy={isSubmitting}
              disabled={!hasChanges || isSubmitting || isAvatarBusy}
            >
              {t("save")}
            </Button>
          </>
        )}
      </div>
    </form>
  );
}

export default ProfileSettingsForm;
