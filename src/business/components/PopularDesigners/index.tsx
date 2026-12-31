import DesignerCard from "@/src/business/components/DesignerCard";
import SectionHeading from "@/src/business/components/SectionHeading";
import { DESIGNERS_GRID_CLASS } from "@/src/business/constants/designersConfig";
import { fetchPopularDesigners } from "@/src/business/queries/popularDesigners";
import { loadOrNull } from "@/src/business/utils/loadOrNull";
import { getTranslations } from "next-intl/server";

/** Without designers who have published models there is no such section. */
async function PopularDesigners() {
  const [t, designers] = await Promise.all([
    getTranslations("PopularDesigners"),
    loadOrNull("popular designers", fetchPopularDesigners()),
  ]);

  if (!designers?.length) {
    return null;
  }

  return (
    <section aria-labelledby="designers-title" className="flex flex-col gap-5">
      <SectionHeading
        id="designers-title"
        title={t("title")}
        link={{ href: "/designers", label: t("viewAll") }}
      />
      <ul className={DESIGNERS_GRID_CLASS}>
        {designers.map((designer) => (
          <li key={designer.id} data-land className="min-w-0">
            <DesignerCard designer={designer} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default PopularDesigners;
