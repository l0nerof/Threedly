import { faqKeys } from "@/src/business/constants/pricing";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/shared/components/Accordion";
import { useTranslations } from "next-intl";

function FAQ() {
  const t = useTranslations("Pricing");

  return (
    <section
      aria-labelledby="faq-title"
      className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14"
    >
      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground font-semibold">{t("faqEyebrow")}</p>
        <h2 id="faq-title" className="text-3xl text-balance sm:text-5xl">
          {t("faqTitle")}
        </h2>
        <p className="text-muted-foreground text-pretty sm:text-lg">
          {t("faqSubtitle")}
        </p>
        <p className="bg-muted mt-2 rounded-3xl px-6 py-5 text-pretty">
          {t("faqNote")}
        </p>
      </div>

      <Accordion type="single" collapsible className="flex flex-col gap-3">
        {faqKeys.map((faqKey) => (
          <AccordionItem
            key={faqKey}
            value={faqKey}
            data-land
            className="bg-card inset-shadow-puff rounded-3xl border shadow-xs last:border-b"
          >
            <AccordionTrigger className="items-center rounded-3xl px-6 py-4.5 text-base font-bold hover:no-underline sm:text-lg [&>svg]:size-5 [&>svg]:translate-y-0">
              {t(`faq.${faqKey}.question`)}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground max-w-prose px-6 pb-5 text-base text-pretty">
              {t(`faq.${faqKey}.answer`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export default FAQ;
