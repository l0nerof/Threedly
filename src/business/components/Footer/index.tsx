import { Link } from "@/src/i18n/routing";
import { getTranslations } from "next-intl/server";
import Logo from "../Logo";

const linkStyle =
  "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex h-11 items-center rounded-lg px-2.5 transition-colors duration-150 outline-none focus-visible:ring-3";

async function Footer() {
  const t = await getTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-surface w-full border-t">
      <div className="container">
        <div className="flex flex-wrap items-center gap-x-6 py-2 text-sm">
          <Link
            href="/"
            className="group/logo focus-visible:ring-ring/50 flex h-11 items-center rounded-lg outline-none focus-visible:ring-[3px]"
          >
            <Logo className="text-base" />
          </Link>
          <p className="text-muted-foreground font-mono text-xs">
            {t("copyright", { year: currentYear })}
          </p>
          <ul className="-mx-2.5 flex flex-wrap md:ml-auto">
            <li>
              <Link href="/terms" className={linkStyle}>
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkStyle}>
                {t("privacy")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
