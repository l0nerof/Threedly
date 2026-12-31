import { UnexpectedArt } from "@/src/business/components/ClayArt";
import { ListMessage } from "@/src/business/components/ListPage/ListMessage";
import { Link } from "@/src/i18n/routing";
import { Button } from "@/src/shared/components/Button";
import { useTranslations } from "next-intl";
import ProfileHeader from "../ProfileHeader";

type ProfileErrorProps = {
  title: string;
  message: string;
  retry: { href: string; label: string };
};

/** A page of the cabinet whose data did not come: nothing is made up. */
function ProfileError({ title, message, retry }: ProfileErrorProps) {
  const t = useTranslations("Errors");

  return (
    <section className="flex flex-col gap-7">
      <ProfileHeader title={title} />
      <ListMessage
        role="alert"
        art={<UnexpectedArt />}
        title={t("unexpected.title")}
        description={message}
      >
        <Button asChild size="lg">
          <Link href={retry.href} prefetch={false}>
            {retry.label}
          </Link>
        </Button>
      </ListMessage>
    </section>
  );
}

export default ProfileError;
