"use client";

import { ProfileAvatar } from "@/src/business/components/ProfileAvatar";
import {
  PROFILE_UPDATED_EVENT,
  type ProfileUpdatedDetail,
} from "@/src/business/constants/profileEvents";
import { designersQueryKeys } from "@/src/business/queries/designers";
import { createClient } from "@/src/business/utils/supabase/client";
import { Button } from "@/src/shared/components/Button";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/shared/components/Card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/shared/components/DropdownMenu";
import { Input } from "@/src/shared/components/Input";
import { Label } from "@/src/shared/components/Label";
import { Separator } from "@/src/shared/components/Separator";
import { Skeleton } from "@/src/shared/components/Skeleton";
import { Textarea } from "@/src/shared/components/Textarea";
import { useQueryClient } from "@tanstack/react-query";
import { PencilIcon } from "lucide-react";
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
  const t = useTranslations("Profile");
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
      const result = await onSubmitAction(formData);

      if (!result.ok) {
        toast.error(t("settings.profile.saveError"));
        return;
      }

      // As the action saves it.
      const nextUsername = username.trim().toLowerCase();
      setSavedUsername(nextUsername);
      setSavedBio(bio);
      announceProfileUpdate({ username: nextUsername });
      toast.success(t("settings.profile.saveSuccess"));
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
      const result = await onUploadAvatarAction(formData);

      if (!result.ok) {
        toast.error(t("settings.profile.saveError"));
        return;
      }

      const nextAvatarPath = result.avatarPath ?? null;
      setAvatarPath(nextAvatarPath);
      announceProfileUpdate({ avatarPath: nextAvatarPath });
      toast.success(t("settings.profile.saveSuccess"));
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
      const result = await onRemoveAvatarAction();

      if (!result.ok) {
        toast.error(t("settings.profile.saveError"));
        return;
      }

      setAvatarPath(null);
      announceProfileUpdate({ avatarPath: null });
      toast.success(t("settings.profile.saveSuccess"));
      refreshPublicDesignerSurfaces();
    } finally {
      setIsRemovingAvatar(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="contents">
      <CardHeader className="flex flex-col gap-4 p-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <CardTitle>{t("settings.profile.title")}</CardTitle>
          <CardDescription className="leading-6">
            {t("settings.profile.description")}
          </CardDescription>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="group rounded-blob relative cursor-pointer"
              aria-label={t("settings.profile.avatarMenuAriaLabel")}
            >
              <ProfileAvatar
                avatarPath={avatarPath}
                username={savedUsername}
                className="size-20"
              />
              <span className="rounded-blob absolute inset-0 bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
              <span className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                <PencilIcon className="size-4 text-white" />
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              disabled={
                isUploadingAvatar || isRemovingAvatar || isLoadingProfile
              }
              onSelect={() => {
                avatarInputRef.current?.click();
              }}
            >
              {t("settings.profile.avatarMenu.upload")}
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={
                !avatarPath ||
                isUploadingAvatar ||
                isRemovingAvatar ||
                isLoadingProfile
              }
              onSelect={() => {
                void handleRemoveAvatar();
              }}
            >
              {t("settings.profile.avatarMenu.remove")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Input
          ref={avatarInputRef}
          id="avatar"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAvatarUpload}
        />
      </CardHeader>

      <Separator />

      <CardContent className="flex flex-col gap-4 p-0">
        {isLoadingProfile ? (
          <>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-10 w-full" />
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">{t("settings.profile.username")}</Label>
              <Input
                id="username"
                name="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder={t("settings.profile.username")}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="bio">{t("settings.profile.bio")}</Label>
              <Textarea
                id="bio"
                name="bio"
                rows={4}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder={t("settings.profile.bioPlaceholder")}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t("settings.profile.email")}</Label>
              <Input id="email" value={email} readOnly />
            </div>
          </>
        )}
      </CardContent>

      <Separator />

      <CardFooter className="justify-end p-0">
        {isLoadingProfile ? (
          <Skeleton className="h-9 w-28 rounded-md" />
        ) : (
          <Button
            type="submit"
            className="w-full sm:w-auto"
            disabled={
              !hasChanges ||
              isSubmitting ||
              isLoadingProfile ||
              isUploadingAvatar ||
              isRemovingAvatar
            }
          >
            {t("settings.profile.save")}
          </Button>
        )}
      </CardFooter>
    </form>
  );
}

export default ProfileSettingsForm;
