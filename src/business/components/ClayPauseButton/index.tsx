import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";

type ClayPauseButtonProps = {
  className?: string;
  isPlaying: boolean;
  onToggle: () => void;
};

/** Stops clay that never stops by itself. Under reduced motion it stands. */
function ClayPauseButton({
  className,
  isPlaying,
  onToggle,
}: ClayPauseButtonProps) {
  const t = useTranslations("ClayMotion");
  const Icon = isPlaying ? Pause : Play;

  return (
    <Button
      type="button"
      size="icon"
      variant="outline"
      aria-label={t("label")}
      aria-pressed={isPlaying}
      title={t(isPlaying ? "pause" : "play")}
      onClick={onToggle}
      className={cn("motion-reduce:hidden", className)}
    >
      <Icon aria-hidden />
    </Button>
  );
}

export default ClayPauseButton;
