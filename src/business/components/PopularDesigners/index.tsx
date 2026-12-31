import DesignerCard from "@/src/business/components/DesignerCard";
import DotField from "@/src/business/components/DotField";
import MotionButton from "@/src/business/components/MotionButton";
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
    <section aria-labelledby="designers-title" className="py-0!">
      <DotField className="bg-studio border-y">
        <div className="container flex flex-col gap-5 py-14 sm:py-20">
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
        </div>
        <MotionButton className="absolute top-3 right-3" />
      </DotField>
    </section>
  );
}

export default PopularDesigners;
