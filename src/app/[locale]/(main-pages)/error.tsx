"use client";

import { UnexpectedErrorPage } from "@/src/business/components/ErrorPage";
import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void;
};

export default function MainPagesError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <UnexpectedErrorPage onRetry={retry} />;
}
