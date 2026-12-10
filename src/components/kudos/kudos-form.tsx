"use client";

import { useMemo, useState } from "react";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { createKudosSchema } from "@/features/kudos/schemas";
import {
  CATEGORY_LABELS,
  KUDOS_CATEGORIES,
  type Employee,
  type Kudos,
  type KudosCategory,
} from "@/features/kudos/types";
import { createKudosRequest } from "@/lib/api-client";

type FieldErrors = {
  fromName?: string;
  toName?: string;
  message?: string;
  category?: string;
};

type KudosFormProps = {
  employees: Employee[];
  defaultFromName: string;
  onSuccess: (kudos: Kudos) => void;
};

export function KudosForm({
  employees,
  defaultFromName,
  onSuccess,
}: KudosFormProps) {
  const [fromNameOverride, setFromNameOverride] = useState<string | null>(null);
  const [toName, setToName] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<KudosCategory | "">("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const fromName = fromNameOverride ?? defaultFromName;

  const recipients = useMemo(
    () => employees.filter((employee) => employee.name !== fromName),
    [employees, fromName],
  );

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const parsed = createKudosSchema.safeParse({
      fromName,
      toName,
      message,
      category: category || undefined,
    });

    if (fromName && toName && fromName === toName) {
      setErrors({ toName: "You cannot send Kudos to yourself" });
      return;
    }

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "fromName" ||
          key === "toName" ||
          key === "message" ||
          key === "category"
        ) {
          nextErrors[key] = issue.message;
        }
      }
      if (!category) {
        nextErrors.category = "Category is required";
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setFormError("");
    setSubmitting(true);

    try {
      const created = await createKudosRequest(parsed.data);
      onSuccess(created);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not send Kudos",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FieldGroup>
        <Field data-invalid={errors.fromName ? true : undefined}>
          <FieldLabel htmlFor="fromName">Sender</FieldLabel>
          <Select
            value={fromName || null}
            onValueChange={(value) => {
              setFromNameOverride(typeof value === "string" ? value : "");
              if (value === toName) {
                setToName("");
              }
            }}
            disabled={submitting}
          >
            <SelectTrigger
              id="fromName"
              className="h-10 w-full rounded-xl"
              aria-invalid={Boolean(errors.fromName)}
            >
              <SelectValue placeholder="Choose who is sending" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.name}>
                    {employee.name}
                    {employee.department ? ` · ${employee.department}` : ""}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError>{errors.fromName}</FieldError>
        </Field>

        <Field data-invalid={errors.toName ? true : undefined}>
          <FieldLabel htmlFor="toName">Recipient</FieldLabel>
          <Select
            value={toName || null}
            onValueChange={(value) =>
              setToName(typeof value === "string" ? value : "")
            }
            disabled={submitting}
          >
            <SelectTrigger
              id="toName"
              className="h-10 w-full rounded-xl"
              aria-invalid={Boolean(errors.toName)}
            >
              <SelectValue placeholder="Choose a colleague" />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {recipients.map((employee) => (
                  <SelectItem key={employee.id} value={employee.name}>
                    {employee.name}
                    {employee.department ? ` · ${employee.department}` : ""}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError>{errors.toName}</FieldError>
        </Field>

        <Field data-invalid={errors.category ? true : undefined}>
          <FieldLabel htmlFor="category">Category</FieldLabel>
          <Select
            value={category || null}
            onValueChange={(value) =>
              setCategory(
                KUDOS_CATEGORIES.includes(value as KudosCategory)
                  ? (value as KudosCategory)
                  : "",
              )
            }
            disabled={submitting}
          >
            <SelectTrigger
              id="category"
              className="h-10 w-full rounded-xl"
              aria-invalid={Boolean(errors.category)}
            >
              <SelectValue placeholder="Pick a reason">
                {category ? CATEGORY_LABELS[category] : "Pick a reason"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                {KUDOS_CATEGORIES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {CATEGORY_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <FieldError>{errors.category}</FieldError>
        </Field>

        <Field data-invalid={errors.message ? true : undefined}>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea
            id="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Say what made their work shine..."
            maxLength={500}
            disabled={submitting}
            aria-invalid={Boolean(errors.message)}
            className="min-h-28 rounded-xl"
          />
          <div className="flex items-center justify-between gap-2">
            <FieldError>{errors.message}</FieldError>
            <span className="ml-auto text-xs text-muted-foreground">
              {message.trim().length}/500
            </span>
          </div>
        </Field>
      </FieldGroup>

      {formError ? (
        <p className="text-sm text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        disabled={submitting}
        className="h-11 rounded-full"
      >
        {submitting ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <SparklesIcon data-icon="inline-start" />
        )}
        {submitting ? "Sending..." : "Send Kudos"}
      </Button>
    </form>
  );
}
