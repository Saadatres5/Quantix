"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

const formEndpoint = "https://formspree.io/f/mdegjjnr";

type FormspreeResponse = {
  errors?: Array<{ message?: string }>;
};

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setError("");
    setSubmitted(false);

    try {
      const response = await fetch(formEndpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null) as FormspreeResponse | null;
        const providerError = result?.errors?.map(({ message }) => message).filter(Boolean).join(" ");
        setError(providerError || `Your message could not be sent (HTTP ${response.status}). Please try again later.`);
        return;
      }

      form.reset();
      setSubmitted(true);
    } catch {
      setError("We couldn't reach the form service. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form" action={formEndpoint} method="POST" onSubmit={submitForm}>
      <label>
        Your name
        <input name="name" type="text" autoComplete="name" maxLength={100} required disabled={submitting} />
      </label>
      <label>
        Your email
        <input name="_replyto" type="email" autoComplete="email" maxLength={254} required disabled={submitting} />
      </label>
      <label>
        Subject
        <input name="_subject" type="text" maxLength={150} required disabled={submitting} />
      </label>
      <label>
        Message
        <textarea name="message" rows={7} maxLength={5000} required disabled={submitting} />
      </label>

      <button className="button button-dark convert-button" type="submit" disabled={submitting}>
        {submitting ? "Sending..." : "Send message"}
        <span aria-hidden="true">↗</span>
      </button>

      {submitted && (
        <p className="contact-success" role="status">
          Thanks for getting in touch. Your message was sent.
        </p>
      )}
      {error && <p className="conversion-error" role="alert">{error}</p>}
      <p className="contact-privacy-note">
        Your message is processed by Formspree so it can be delivered. Don’t include passwords, payment details,
        or sensitive document contents. See our <Link href="/tools/privacy/">privacy notice</Link>.
      </p>
    </form>
  );
}
