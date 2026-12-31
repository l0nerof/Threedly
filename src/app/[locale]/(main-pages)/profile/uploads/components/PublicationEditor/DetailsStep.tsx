import {
  PUBLICATION_DESCRIPTION_MAX_LENGTH,
  PUBLICATION_TITLE_MAX_LENGTH,
  publicationEditorLanguages,
} from "@/src/business/constants/modelPublicationEditor";
import { modelUploadMinimumPlanOptions } from "@/src/business/constants/modelUploadForm";
import type { PublicationEditorHandle } from "@/src/business/hooks/usePublicationEditor";
import type { PublicationSteps } from "@/src/business/hooks/usePublicationSteps";
import type { CategoryGroupOption } from "@/src/business/types/category";
import type { UploadCategoryOption } from "@/src/business/types/upload";
import { publicationSource } from "@/src/business/utils/modelPublicationEditor";
import { buildUploadCategoryOptions } from "@/src/business/utils/modelUploadForm";
import { titleFromFileName } from "@/src/business/utils/titleFromFileName";
import { Button } from "@/src/shared/components/Button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/src/shared/components/Combobox";
import { Field, FieldError, FieldLabel } from "@/src/shared/components/Field";
import { Input } from "@/src/shared/components/Input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/src/shared/components/Tabs";
import { Textarea } from "@/src/shared/components/Textarea";
import { cn } from "@/src/shared/utils/cn";
import { FileBox } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useId, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import StepPanel from "./StepPanel";

const LOCKED = "bg-muted inset-shadow-none";

type FieldProps = { editor: PublicationEditorHandle; id: string };

/** Text that another version may replace can still be copied. */
const textLock = ({ editable, needsReview }: PublicationEditorHandle) => ({
  readOnly: needsReview,
  disabled: !editable && !needsReview,
});

type CountedLabelProps = {
  children: ReactNode;
  htmlFor: string;
  length: number;
  max: number;
  /** Beside the name of the field. */
  note?: string;
};

function CountedLabel({
  children,
  htmlFor,
  length,
  max,
  note,
}: CountedLabelProps) {
  return (
    <div className="text-muted-foreground flex items-baseline gap-2 text-sm">
      <FieldLabel htmlFor={htmlFor} className="text-foreground text-base">
        {children}
      </FieldLabel>
      {note && <span>{note}</span>}
      <span aria-hidden className="ml-auto tabular-nums">
        {length}/{max}
      </span>
    </div>
  );
}

function TitleField({
  editor,
  id,
  language: { lang, title: name, titleExample },
}: FieldProps & { language: (typeof publicationEditorLanguages)[number] }) {
  const t = useTranslations("Profile.uploads.editor");
  const labels = useTranslations("Profile.uploads.form");
  const [isFocused, setIsFocused] = useState(false);
  const errorId = `${id}-error`;
  const source = publicationSource(editor.files, editor.saved);
  const suggestion = source && titleFromFileName(source.name);

  return (
    <Controller
      name={name}
      control={editor.form.control}
      render={({ field, fieldState }) => {
        // One letter is a title begun: it is wrong once it is left at that.
        const isWrong =
          fieldState.invalid || (!isFocused && field.value.trim().length === 1);

        return (
          <Field data-invalid={isWrong}>
            <CountedLabel
              htmlFor={id}
              length={field.value.length}
              max={PUBLICATION_TITLE_MAX_LENGTH}
            >
              {labels(name)}
            </CountedLabel>
            <Input
              {...field}
              id={id}
              lang={lang}
              autoComplete="off"
              aria-invalid={isWrong}
              aria-describedby={isWrong ? errorId : undefined}
              maxLength={PUBLICATION_TITLE_MAX_LENGTH}
              {...textLock(editor)}
              placeholder={titleExample}
              className={cn("h-12 md:text-base", editor.needsReview && LOCKED)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => {
                setIsFocused(false);
                field.onBlur();
              }}
            />
            {isWrong && <FieldError id={errorId}>{t("titleRule")}</FieldError>}
            {!field.value && suggestion && editor.editable && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  field.onChange(suggestion);
                  editor.form.setFocus(name);
                }}
                className="text-muted-foreground -mx-2 h-auto min-h-8 w-fit! max-w-full rounded-2xl px-2 py-1 text-left whitespace-normal pointer-coarse:min-h-11"
              >
                <FileBox aria-hidden />
                {t("titleFromFile", { title: suggestion })}
              </Button>
            )}
          </Field>
        );
      }}
    />
  );
}

function DescriptionField({ editor, id }: FieldProps) {
  const t = useTranslations("Profile.uploads.editor");
  const labels = useTranslations("Profile.uploads.form");
  const locale = useLocale();

  return (
    <Tabs defaultValue={locale} className="gap-4">
      <TabsList
        aria-label={t("descriptionLanguage")}
        className="pointer-coarse:h-13!"
      >
        {publicationEditorLanguages.map(({ key, name }) => (
          <TabsTrigger key={key} value={key} className="h-full">
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {publicationEditorLanguages.map(
        ({ key, lang, description: name, descriptionExample }) => (
          <TabsContent
            key={key}
            value={key}
            // Both stay on the page: a closed one keeps its text and its error.
            forceMount
            tabIndex={-1}
            className="data-[state=inactive]:hidden"
          >
            <Controller
              name={name}
              control={editor.form.control}
              render={({ field, fieldState }) => {
                const value = field.value ?? "";
                const fieldId = `${id}-${name}`;

                return (
                  <Field data-invalid={fieldState.invalid}>
                    <CountedLabel
                      htmlFor={fieldId}
                      length={value.length}
                      max={PUBLICATION_DESCRIPTION_MAX_LENGTH}
                      note={t("optional")}
                    >
                      {labels(name)}
                    </CountedLabel>
                    <Textarea
                      {...field}
                      id={fieldId}
                      lang={lang}
                      aria-invalid={fieldState.invalid}
                      aria-describedby={
                        fieldState.invalid ? `${fieldId}-error` : undefined
                      }
                      value={value}
                      rows={4}
                      maxLength={PUBLICATION_DESCRIPTION_MAX_LENGTH}
                      {...textLock(editor)}
                      placeholder={descriptionExample}
                      className={cn(
                        "min-h-32 md:text-base",
                        editor.needsReview && LOCKED,
                      )}
                    />
                    {fieldState.invalid && (
                      <FieldError id={`${fieldId}-error`}>
                        {t("descriptionRule")}
                      </FieldError>
                    )}
                  </Field>
                );
              }}
            />
          </TabsContent>
        ),
      )}
    </Tabs>
  );
}

function CategoryField({
  categoryGroups,
  editor,
  id,
}: FieldProps & { categoryGroups: CategoryGroupOption[] | null }) {
  const t = useTranslations("Profile.uploads.editor");
  const labels = useTranslations("Profile.uploads.form");
  const [query, setQuery] = useState("");
  const categories = useMemo(
    () => buildUploadCategoryOptions(categoryGroups ?? []),
    [categoryGroups],
  );
  const filteredCategories = useMemo(() => {
    const words = query.trim().toLocaleLowerCase();
    return categories.filter((category) =>
      category.searchLabel.toLocaleLowerCase().includes(words),
    );
  }, [categories, query]);
  const isDisabled = !editor.editable || categories.length === 0;

  return (
    <Controller
      name="categoryId"
      control={editor.form.control}
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={id} className="text-base">
            {labels("category")}
          </FieldLabel>
          <Combobox<UploadCategoryOption>
            name={field.name}
            items={categories}
            filteredItems={filteredCategories}
            onInputValueChange={setQuery}
            value={
              categories.find((category) => category.id === field.value) ?? null
            }
            onValueChange={(category) => field.onChange(category?.id ?? null)}
            itemToStringLabel={(category) => category.label}
            itemToStringValue={(category) => category.id}
            isItemEqualToValue={(item, value) => item.id === value.id}
            filter={null}
            disabled={isDisabled}
            autoHighlight
          >
            <ComboboxInput
              id={id}
              ref={field.ref}
              onBlur={field.onBlur}
              placeholder={t("categorySearchPlaceholder")}
              triggerLabel={t("categoryTrigger")}
              clearLabel={t("clearCategory")}
              showClear
              disabled={isDisabled}
              className="h-12 w-full [&_input]:md:text-base"
            />
            <ComboboxContent>
              <ComboboxEmpty>{labels("categoryEmpty")}</ComboboxEmpty>
              <ComboboxList>
                {(category: UploadCategoryOption) => (
                  <ComboboxItem
                    key={category.id}
                    value={category}
                    aria-label={category.label}
                    aria-description={category.groupLabel}
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate">{category.label}</span>
                      <span className="text-muted-foreground truncate text-xs">
                        {category.groupLabel}
                      </span>
                    </span>
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          {!categoryGroups && (
            <p role="alert" className="text-destructive text-sm">
              {t("categoriesUnavailable")}
            </p>
          )}
        </Field>
      )}
    />
  );
}

function AccessField({ editor, id }: FieldProps) {
  const t = useTranslations("Profile.uploads.editor.access");
  const labels = useTranslations("Profile.uploads.form.plans");

  return (
    <Controller
      name="minimumPlan"
      control={editor.form.control}
      render={({ field }) => (
        <fieldset disabled={!editor.editable}>
          <legend className="mb-3 font-medium">{t("title")}</legend>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {modelUploadMinimumPlanOptions.map((plan) => (
              <label
                key={plan}
                className="bg-surface inset-shadow-puff ease-spring has-focus-visible:ring-ring/50 has-checked:bg-foreground has-checked:text-background has-checked:inset-shadow-pressed flex cursor-pointer flex-col gap-1 rounded-3xl border px-4 py-3.5 shadow-xs transition-[scale,background-color,color] duration-400 has-checked:shadow-none has-focus-visible:ring-[3px] has-disabled:cursor-not-allowed has-disabled:opacity-60 motion-safe:active:scale-98 motion-reduce:transition-none"
              >
                <input
                  type="radio"
                  name={id}
                  value={plan}
                  checked={field.value === plan}
                  onChange={() => field.onChange(plan)}
                  onBlur={field.onBlur}
                  className="sr-only"
                />
                <span className="text-xl leading-tight font-extrabold">
                  {labels(plan)}
                </span>
                <span className="text-sm opacity-80">{t(plan)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    />
  );
}

type DetailsStepProps = {
  categoryGroups: CategoryGroupOption[] | null;
  editor: PublicationEditorHandle;
  steps: PublicationSteps;
};

function DetailsStep({ categoryGroups, editor, steps }: DetailsStepProps) {
  const t = useTranslations("Profile.uploads.editor");
  const id = useId();

  return (
    <StepPanel
      step="details"
      steps={steps}
      title={t("steps.details")}
      intro={t("detailsIntro")}
    >
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
        {publicationEditorLanguages.map((language) => (
          <TitleField
            key={language.key}
            editor={editor}
            id={steps.fieldId(language.title)}
            language={language}
          />
        ))}
      </div>
      <DescriptionField editor={editor} id={id} />
      <CategoryField
        categoryGroups={categoryGroups}
        editor={editor}
        id={steps.fieldId("category")}
      />
      <AccessField editor={editor} id={`${id}-access`} />
    </StepPanel>
  );
}

export default DetailsStep;
