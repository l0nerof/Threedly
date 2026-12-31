import { Button } from "@/src/shared/components/Button";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/src/shared/components/Field";
import { Input } from "@/src/shared/components/Input";
import { cn } from "@/src/shared/utils/cn";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ComponentProps, useState } from "react";

/** A password that its button can show and hide again. */
function PasswordInput({ className, ...props }: ComponentProps<typeof Input>) {
  const t = useTranslations("Auth.password");
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        type={isShown ? "text" : "password"}
        className={cn("pr-13", className)}
        {...props}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t(isShown ? "hide" : "show")}
        // The field keeps the focus, and a phone its keyboard.
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setIsShown(!isShown)}
        className="text-muted-foreground absolute top-1/2 right-0.5 -translate-y-1/2 active:-translate-y-1/2"
      >
        <Icon aria-hidden className="size-5" />
      </Button>
    </div>
  );
}

type AuthFieldProps = Omit<ComponentProps<typeof Input>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string | null;
};

/** A field with its label and a hint, which gives its place to an error. */
function AuthField({ id, label, hint, error, type, ...props }: AuthFieldProps) {
  const noteId = `${id}-note`;
  const inputProps = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? noteId : undefined,
    className: "h-12 md:text-base",
    ...props,
  };

  return (
    <Field>
      <FieldLabel htmlFor={id} className="text-base">
        {label}
      </FieldLabel>
      <FieldContent>
        {type === "password" ? (
          <PasswordInput {...inputProps} />
        ) : (
          <Input type={type} {...inputProps} />
        )}
        {error ? (
          <FieldError id={noteId}>{error}</FieldError>
        ) : (
          hint && (
            <p id={noteId} className="text-muted-foreground text-sm">
              {hint}
            </p>
          )
        )}
      </FieldContent>
    </Field>
  );
}

export default AuthField;
