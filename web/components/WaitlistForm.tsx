/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { startTransition, useActionState } from "react";
import type { Locale } from "@/lib/locales";
import type { WaitlistMessages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";

/** Address of the waitlist of all products. */
const WAITLIST_URL = "https://plotno.by/api/waitlist";

/** Result of a submission. */
type Result = "done" | "invalid" | "tooMany" | "failed";

/** Adds an email to the waitlist of the product. */
async function join(email: string, locale: Locale): Promise<Result> {
  try {
    const { ok, status } = await fetch(WAITLIST_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ product: "kolas", email, locale }),
    });
    if (ok) {
      return "done";
    }
    if (status === 422) {
      return "invalid";
    }
    return status === 429 ? "tooMany" : "failed";
  } catch {
    return "failed";
  }
}

/** Form that adds a visitor to the waitlist. */
export function WaitlistForm({
  locale,
  texts,
}: {
  locale: Locale;
  texts: WaitlistMessages;
}) {
  const [result, submit, isPending] = useActionState<Result | null, FormData>(
    (_previous, data) => join(String(data.get("email")), locale),
    null,
  );
  if (result === "done") {
    return (
      <p role="status" className="text-xl">
        {texts.done}
      </p>
    );
  }
  return (
    <form
      className="flex w-full max-w-xl flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
    >
      <label htmlFor="email">{texts.title}</label>
      <div className="flex flex-wrap gap-3">
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={texts.email}
          className={`min-w-0 flex-1 basis-56 ${FIELD}`}
        />
        <button type="submit" disabled={isPending} className={PRIMARY_BUTTON}>
          {texts.submit}
        </button>
      </div>
      {result && (
        <p role="alert" className="text-danger">
          {texts[result]}
        </p>
      )}
    </form>
  );
}
