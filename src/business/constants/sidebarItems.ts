import { LibraryIcon, SettingsIcon, UploadIcon, UserIcon } from "lucide-react";

export const sidebarItems = [
  { icon: UserIcon, href: "/profile", key: "overview", tone: "bg-tone-red" },
  {
    icon: LibraryIcon,
    href: "/profile/library",
    key: "library",
    tone: "bg-tone-blue",
  },
  {
    icon: UploadIcon,
    href: "/profile/uploads",
    key: "uploads",
    tone: "bg-tone-yellow",
  },
  {
    icon: SettingsIcon,
    href: "/profile/settings",
    key: "settings",
    tone: "bg-tone-green",
  },
] as const;
