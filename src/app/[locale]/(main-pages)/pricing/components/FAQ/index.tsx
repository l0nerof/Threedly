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
      className="grid items-start gap-8 border-t pt-14 sm:pt-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14"
    >
      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground font-mono text-sm">
          {t("faqEyebrow")}
        </p>
        <h2 id="faq-title" className="text-2xl text-balance sm:text-3xl">
          {t("faqTitle")}
        </h2>
        <p className="text-muted-foreground text-pretty">{t("faqSubtitle")}</p>
        <p className="text-muted-foreground border-t pt-4 text-sm text-pretty">
          {t("faqNote")}
        </p>
      </div>

      <Accordion type="single" collapsible className="-mt-4">
        {faqKeys.map((faqKey) => (
          <AccordionItem key={faqKey} value={faqKey} data-land>
            <AccordionTrigger className="text-base">
              {t(`faq.${faqKey}.question`)}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground max-w-prose text-pretty">
              {t(`faq.${faqKey}.answer`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export default FAQ;
