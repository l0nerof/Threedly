"use client";

import { UnexpectedErrorPage } from "@/src/business/components/ErrorPage";
import { useEffect } from "react";

type Props = {
  error: unknown;
  retry: () => void;
};

/** Outside the main pages' layout, which has the header and `main`. */
export default function LocaleError({ error, retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main>
      <UnexpectedErrorPage onRetry={retry} />
    </main>
  );
}
