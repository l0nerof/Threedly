"use client";

import { useMotion } from "@/src/business/hooks/useMotion";
import { Button } from "@/src/shared/components/Button";
import { cn } from "@/src/shared/utils/cn";
import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";

type MotionButtonProps = {
  className?: string;
};

/** Stops what moves by itself, on this page and on the others. */
function MotionButton({ className }: MotionButtonProps) {
  const t = useTranslations("Motion");
  const { isPlaying, toggle } = useMotion();
  const label = t(isPlaying ? "pause" : "play");

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label={label}
      title={label}
      onClick={toggle}
      className={cn("motion-reduce:hidden", className)}
    >
      {isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
    </Button>
  );
}

export default MotionButton;
