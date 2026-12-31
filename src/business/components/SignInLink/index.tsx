import { useReturnPath } from "@/src/business/hooks/useReturnPath";
import { authHref } from "@/src/business/utils/returnPath";
import { Link } from "@/src/i18n/routing";
import type { ComponentProps } from "react";

/**
 * Takes the place of what only members can do: leads to the login and from
 * there back here. For guests only, once the browser knows that they are.
 */
function SignInLink(props: Omit<ComponentProps<typeof Link>, "href">) {
  const next = useReturnPath();

  return (
    <Link {...props} href={authHref("/login", { next })} prefetch={false} />
  );
}

export default SignInLink;
