import { Link } from "@/src/i18n/routing";
import type { ReactNode } from "react";

type AuthPageProps = {
  title: string;
  description: string;
  /** The way to the page people look for when this one is not theirs. */
  link: { href: string; label: string };
  children: ReactNode;
};

function AuthPage({ title, description, link, children }: AuthPageProps) {
  return (
    <div className="motion-safe:animate-in motion-safe:slide-in-from-bottom-2 flex w-full max-w-sm flex-col gap-7 duration-300 ease-out">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl text-balance">{title}</h1>
        <p className="text-muted-foreground text-pretty">
          {description}{" "}
          <Link
            href={link.href}
            className="text-primary focus-visible:ring-ring/50 rounded-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-3"
          >
            {link.label}
          </Link>
        </p>
      </header>
      {children}
    </div>
  );
}

export default AuthPage;
