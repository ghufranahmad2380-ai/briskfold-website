"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type FieldName = "name" | "email" | "business" | "website" | "message";
type FormValues = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;
type FormStatus = "idle" | "sending" | "error" | "success";

const initialValues: FormValues = { name: "", email: "", business: "", website: "", message: "" };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!emailPattern.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (!values.message.trim()) errors.message = "Tell us what you need.";
  if (values.website.trim()) {
    try {
      if (!["http:", "https:"].includes(new URL(values.website.trim()).protocol)) errors.website = "Enter a website address beginning with http:// or https://.";
    } catch {
      errors.website = "Enter a valid website address beginning with http:// or https://.";
    }
  }
  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [notice, setNotice] = useState("");
  const submitting = useRef(false);
  const fieldRefs = useRef<Partial<Record<FieldName, HTMLInputElement | HTMLTextAreaElement | null>>>({});
  const successRef = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const update = (field: FieldName, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    if (status === "error") {
      setStatus("idle");
      setNotice("");
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current || status === "success") return;

    const fieldErrors = validate(values);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      setStatus("error");
      setNotice("Please check the highlighted fields.");
      const first = (Object.keys(fieldErrors) as FieldName[])[0];
      window.requestAnimationFrame(() => fieldRefs.current[first]?.focus());
      return;
    }

    submitting.current = true;
    setStatus("sending");
    setNotice("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          business: values.business.trim(),
          website: values.website.trim(),
          message: values.message.trim(),
        }),
      });
      const result: { success?: boolean; error?: string } | null = await response.json().catch(() => null);
      if (response.ok && result?.success === true) {
        setStatus("success");
        return;
      }
      setStatus("error");
      setNotice(result?.error || "Your message could not be sent. Please try again.");
    } catch {
      setStatus("error");
      setNotice("Your message could not be sent. Please try again.");
    } finally {
      submitting.current = false;
    }
  };

  if (status === "success") {
    return <p className="contact-success" role="status" tabIndex={-1} ref={successRef}>Your message has been sent.</p>;
  }

  return (
    <form className="contact-form" onSubmit={submit} noValidate aria-busy={status === "sending"}>
      <div className="contact-field">
        <label htmlFor="contact-name">Name <span>Required</span></label>
        <input id="contact-name" name="name" type="text" autoComplete="name" required maxLength={120} value={values.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} ref={(element) => { fieldRefs.current.name = element; }} />
        {errors.name && <p id="contact-name-error" className="contact-field-error">{errors.name}</p>}
      </div>

      <div className="contact-field">
        <label htmlFor="contact-email">Email <span>Required</span></label>
        <input id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} value={values.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} ref={(element) => { fieldRefs.current.email = element; }} />
        {errors.email && <p id="contact-email-error" className="contact-field-error">{errors.email}</p>}
      </div>

      <div className="contact-field">
        <label htmlFor="contact-business">Business or project name <span>Optional</span></label>
        <input id="contact-business" name="business" type="text" autoComplete="organization" maxLength={160} value={values.business} onChange={(event) => update("business", event.target.value)} ref={(element) => { fieldRefs.current.business = element; }} />
      </div>

      <div className="contact-field">
        <label htmlFor="contact-website">Existing website <span>Optional</span></label>
        <input id="contact-website" name="website" type="url" inputMode="url" autoComplete="url" maxLength={2048} value={values.website} onChange={(event) => update("website", event.target.value)} aria-invalid={Boolean(errors.website)} aria-describedby={errors.website ? "contact-website-error" : undefined} ref={(element) => { fieldRefs.current.website = element; }} />
        {errors.website && <p id="contact-website-error" className="contact-field-error">{errors.website}</p>}
      </div>

      <div className="contact-field contact-field-message">
        <label htmlFor="contact-message">What do you need? <span>Required</span></label>
        <textarea id="contact-message" name="message" required maxLength={8000} rows={5} value={values.message} onChange={(event) => update("message", event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} ref={(element) => { fieldRefs.current.message = element; }} />
        {errors.message && <p id="contact-message-error" className="contact-field-error">{errors.message}</p>}
      </div>

      {status === "error" && <p className="contact-form-notice" role="alert">{notice}</p>}
      <button className="contact-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
