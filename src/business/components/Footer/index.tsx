import { Link } from "@/src/i18n/routing";
import { getTranslations } from "next-intl/server";
import Logo from "../Logo";

const linkStyle =
  "hover:bg-muted focus-visible:ring-ring/50 inline-flex h-11 items-center rounded-full px-3.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-[3px]";

async function Footer() {
  const t = await getTranslations("Footer");
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full pt-4 pb-6">
      <div className="container">
        <div className="bg-surface inset-shadow-puff flex flex-col items-start gap-x-6 gap-y-2 rounded-3xl border p-5 shadow-sm md:flex-row md:items-center md:rounded-full md:py-3 md:pr-3 md:pl-6">
          <Link
            href="/"
            className="group/logo focus-visible:ring-ring/50 flex h-11 items-center rounded-full pr-2 outline-none focus-visible:ring-[3px]"
          >
            <Logo className="text-lg" />
          </Link>
          <p className="text-muted-foreground text-sm">
            {t("copyright", { year: currentYear })}
          </p>
          <ul className="-ml-3.5 flex flex-wrap gap-0.5 md:ml-auto">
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
